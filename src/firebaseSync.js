// ============================================================================
// KIMBER ELEVATION C — REAL-TIME MULTI-USER FIREBASE RTDB SYNC
// Uses Firebase Realtime Database native REST + SSE (EventSource) streaming:
// - Zero external SDK bloat, instant real-time sync across devices
// - Atomic per-comment & per-redline writes so two users never overwrite each other
// - Accepts either a Firebase Database URL or pasted firebaseConfig JSON
// ============================================================================

// Once you provide your Firebase Realtime Database URL, we can bake it right here
// so every visitor on your GitHub Pages link connects automatically with zero setup!
export const BAKED_FIREBASE_DB_URL = 'https://holmes-homes-kimber-plan-default-rtdb.firebaseio.com';

const DB_STORAGE_KEY = 'kimber_c_fb_db_url';
const AUTHOR_STORAGE_KEY = 'kimber_c_author_name';

export function extractFirebaseDbUrl(input) {
  if (!input || typeof input !== 'string') return '';
  const trimmed = input.trim();
  // Match https://...firebaseio.com or https://...firebasedatabase.app
  const m = trimmed.match(/https:\/\/[a-zA-Z0-9._-]+(?:\.firebaseio\.com|\.firebasedatabase\.app)/);
  if (m) return m[0].replace(/\/+$/, '');
  return '';
}

export function getSavedAuthorName() {
  try { return localStorage.getItem(AUTHOR_STORAGE_KEY) || ''; } catch { return ''; }
}
export function setSavedAuthorName(name) {
  try { localStorage.setItem(AUTHOR_STORAGE_KEY, (name || '').trim()); } catch {}
}

export function resolveSyncConfig() {
  const params = new URLSearchParams(location.search);
  const room = (params.get('room') || 'kimber-c').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40) || 'kimber-c';
  const paramDb = extractFirebaseDbUrl(params.get('db') || '');
  let storedDb = '';
  try { storedDb = extractFirebaseDbUrl(localStorage.getItem(DB_STORAGE_KEY) || ''); } catch {}
  const dbUrl = paramDb || BAKED_FIREBASE_DB_URL || storedDb;
  if (paramDb) {
    try { localStorage.setItem(DB_STORAGE_KEY, paramDb); } catch {}
  }
  return { room, dbUrl };
}

export function saveFirebaseDbUrl(rawInput) {
  const url = extractFirebaseDbUrl(rawInput);
  try {
    if (url) localStorage.setItem(DB_STORAGE_KEY, url);
    else localStorage.removeItem(DB_STORAGE_KEY);
  } catch {}
  return url;
}

export class FirebaseRoomSync {
  constructor(onRemoteState, onStatusChange) {
    this.onRemoteState = onRemoteState;
    this.onStatusChange = onStatusChange;
    this.dbUrl = '';
    this.room = 'kimber-c';
    this.es = null;
    this.pollTimer = null;
    this.connected = false;
    this.clientId = 'u_' + Math.random().toString(36).slice(2, 10);
    this.remoteData = { pins: {}, redlines: {}, design: null };
    this._designWriteTimer = null;
  }

  get basePath() {
    return `${this.dbUrl}/rooms/${encodeURIComponent(this.room)}`;
  }

  isActive() {
    return !!(this.dbUrl && this.connected);
  }

  disconnect() {
    if (this.es) { try { this.es.close(); } catch {} this.es = null; }
    if (this.pollTimer) { clearInterval(this.pollTimer); this.pollTimer = null; }
    this.connected = false;
    this.onStatusChange('offline', 'Local only');
  }

  async connect(dbUrl, room = 'kimber-c') {
    this.disconnect();
    this.dbUrl = extractFirebaseDbUrl(dbUrl);
    this.room = (room || 'kimber-c').replace(/[^a-zA-Z0-9_-]/g, '') || 'kimber-c';
    if (!this.dbUrl) {
      this.onStatusChange('offline', 'Local only');
      return false;
    }

    this.onStatusChange('connecting', 'Connecting to Firebase...');
    try {
      const resp = await fetch(`${this.basePath}.json`, { cache: 'no-store' });
      if (!resp.ok) {
        const msg = resp.status === 401 || resp.status === 403
          ? 'Firebase permission denied — enable Test Mode rules'
          : `Firebase error (HTTP ${resp.status})`;
        this.onStatusChange('error', msg);
        return false;
      }
      const initial = await resp.json();
      this.connected = true;
      this.onStatusChange('live', `Live Sync: ${this.room}`);
      this._applyFullSnapshot(initial || {});
      this._startStream();
      return true;
    } catch (err) {
      this.onStatusChange('error', 'Could not reach Firebase RTDB');
      return false;
    }
  }

  _applyFullSnapshot(snap) {
    this.remoteData = {
      pins: (snap && snap.pins && typeof snap.pins === 'object') ? { ...snap.pins } : {},
      redlines: (snap && snap.redlines && typeof snap.redlines === 'object') ? { ...snap.redlines } : {},
      design: (snap && snap.design && typeof snap.design === 'object') ? snap.design : null,
    };
    this._emitMerged();
  }

  _applyPathUpdate(path, data) {
    if (!path || path === '/') {
      this._applyFullSnapshot(data || {});
      return;
    }
    const parts = path.replace(/^\/+/, '').split('/');
    if (parts[0] === 'pins') {
      if (parts.length === 1) {
        this.remoteData.pins = (data && typeof data === 'object') ? { ...data } : {};
      } else {
        const key = parts[1];
        if (data === null) delete this.remoteData.pins[key];
        else if (parts.length === 2) this.remoteData.pins[key] = data;
        else if (this.remoteData.pins[key]) this.remoteData.pins[key][parts[2]] = data;
      }
    } else if (parts[0] === 'redlines') {
      if (parts.length === 1) {
        this.remoteData.redlines = (data && typeof data === 'object') ? { ...data } : {};
      } else {
        const key = parts[1];
        if (data === null) delete this.remoteData.redlines[key];
        else if (parts.length === 2) this.remoteData.redlines[key] = data;
        else if (this.remoteData.redlines[key]) this.remoteData.redlines[key][parts[2]] = data;
      }
    } else if (parts[0] === 'design') {
      if (parts.length === 1) this.remoteData.design = data;
      else {
        if (!this.remoteData.design) this.remoteData.design = {};
        this.remoteData.design[parts[1]] = data;
      }
    }
    this._emitMerged();
  }

  _emitMerged() {
    const pins = Object.values(this.remoteData.pins || {})
      .filter(p => p && typeof p === 'object' && typeof p.x === 'number')
      .sort((a, b) => (a.createdAt || a.id || 0) - (b.createdAt || b.id || 0));
    const redlines = Object.values(this.remoteData.redlines || {})
      .filter(r => r && typeof r === 'object')
      .sort((a, b) => (a.createdAt || a.id || 0) - (b.createdAt || b.id || 0));
    const design = this.remoteData.design;
    const isOwnDesign = design && design.updatedBy === this.clientId;
    this.onRemoteState({
      pins,
      redlines,
      design: isOwnDesign ? null : design,
      hasRemotePins: pins.length > 0,
      hasRemoteRedlines: redlines.length > 0,
    });
  }

  _startStream() {
    // Firebase RTDB native Server-Sent Events stream!
    try {
      const es = new EventSource(`${this.basePath}.json`);
      this.es = es;
      es.addEventListener('put', (e) => {
        try {
          const msg = JSON.parse(e.data);
          this._applyPathUpdate(msg.path, msg.data);
        } catch {}
      });
      es.addEventListener('patch', (e) => {
        try {
          const msg = JSON.parse(e.data);
          if (msg.data && typeof msg.data === 'object') {
            for (const [k, v] of Object.entries(msg.data)) {
              const fullPath = msg.path === '/' ? `/${k}` : `${msg.path}/${k}`;
              this._applyPathUpdate(fullPath, v);
            }
          }
        } catch {}
      });
      es.onerror = () => {
        // Fallback to gentle 5s polling if SSE stream ever disconnects
        if (!this.pollTimer) {
          this.pollTimer = setInterval(async () => {
            if (!this.connected) return;
            try {
              const r = await fetch(`${this.basePath}.json`, { cache: 'no-store' });
              if (r.ok) this._applyFullSnapshot((await r.json()) || {});
            } catch {}
          }, 5000);
        }
      };
    } catch {
      this.pollTimer = setInterval(async () => {
        if (!this.connected) return;
        try {
          const r = await fetch(`${this.basePath}.json`, { cache: 'no-store' });
          if (r.ok) this._applyFullSnapshot((await r.json()) || {});
        } catch {}
      }, 4000);
    }
  }

  // Atomic per-comment write (never overwrites another user's comments!)
  async upsertPin(pin) {
    if (!this.isActive() || !pin) return;
    const key = pin.uid || `p_${pin.id}`;
    pin.uid = key;
    if (!pin.createdAt) pin.createdAt = Date.now();
    this.remoteData.pins[key] = { ...pin };
    try {
      await fetch(`${this.basePath}/pins/${encodeURIComponent(key)}.json`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(pin),
      });
    } catch {}
  }

  async deletePin(pin) {
    if (!this.isActive() || !pin) return;
    const key = pin.uid || `p_${pin.id}`;
    delete this.remoteData.pins[key];
    try {
      await fetch(`${this.basePath}/pins/${encodeURIComponent(key)}.json`, { method: 'DELETE' });
    } catch {}
  }

  // Atomic per-redline write (never overwrites another user's redlines!)
  async upsertRedline(rl) {
    if (!this.isActive() || !rl) return;
    const key = rl.uid || `r_${rl.id}`;
    rl.uid = key;
    if (!rl.createdAt) rl.createdAt = Date.now();
    this.remoteData.redlines[key] = { ...rl };
    try {
      await fetch(`${this.basePath}/redlines/${encodeURIComponent(key)}.json`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(rl),
      });
    } catch {}
  }

  async deleteRedline(rl) {
    if (!this.isActive() || !rl) return;
    const key = rl.uid || `r_${rl.id}`;
    delete this.remoteData.redlines[key];
    try {
      await fetch(`${this.basePath}/redlines/${encodeURIComponent(key)}.json`, { method: 'DELETE' });
    } catch {}
  }

  async clearAllMarkups() {
    if (!this.isActive()) return;
    this.remoteData.pins = {};
    this.remoteData.redlines = {};
    try {
      await fetch(`${this.basePath}/pins.json`, { method: 'DELETE' });
      await fetch(`${this.basePath}/redlines.json`, { method: 'DELETE' });
    } catch {}
  }

  // Debounced sync of shared house finishes, accent walls, options, and furniture
  pushDesign(designPayload) {
    if (!this.isActive()) return;
    clearTimeout(this._designWriteTimer);
    this._designWriteTimer = setTimeout(async () => {
      try {
        await fetch(`${this.basePath}/design.json`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...designPayload, updatedBy: this.clientId, updatedAt: Date.now() }),
        });
      } catch {}
    }, 350);
  }

  // Push any local-only comments/redlines up when first connecting to a room
  async seedLocalMarkups(pins, redlines) {
    if (!this.isActive()) return;
    for (const p of (pins || [])) {
      const key = p.uid || `p_${p.id}`;
      if (!this.remoteData.pins[key]) await this.upsertPin(p);
    }
    for (const r of (redlines || [])) {
      const key = r.uid || `r_${r.id}`;
      if (!this.remoteData.redlines[key]) await this.upsertRedline(r);
    }
  }

  getShareRoomUrl() {
    const base = `${location.origin}${location.pathname}`;
    const q = new URLSearchParams();
    q.set('room', this.room);
    if (this.dbUrl && this.dbUrl !== BAKED_FIREBASE_DB_URL) q.set('db', this.dbUrl);
    return `${base}?${q.toString()}`;
  }
}
