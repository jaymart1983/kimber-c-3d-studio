import * as THREE from 'three';

// Deterministic PRNG for consistent, crisp architectural PBR textures
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Convert a grayscale height canvas into a tangent-space RGB normal map canvas
function heightToNormalCanvas(heightCanvas, strength = 2.0) {
  const w = heightCanvas.width, h = heightCanvas.height;
  const src = heightCanvas.getContext('2d').getImageData(0, 0, w, h).data;
  const outCanvas = document.createElement('canvas');
  outCanvas.width = w; outCanvas.height = h;
  const ctx = outCanvas.getContext('2d');
  const img = ctx.createImageData(w, h);
  const dst = img.data;

  const sample = (x, y) => {
    const wx = ((x % w) + w) % w;
    const wy = ((y % h) + h) % h;
    return src[(wy * w + wx) * 4] / 255;
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const tl = sample(x - 1, y - 1), t = sample(x, y - 1), tr = sample(x + 1, y - 1);
      const l  = sample(x - 1, y),                           r  = sample(x + 1, y);
      const bl = sample(x - 1, y + 1), b = sample(x, y + 1), br = sample(x + 1, y + 1);
      const dx = (tr + 2 * r + br) - (tl + 2 * l + bl);
      const dy = (bl + 2 * b + br) - (tl + 2 * t + tr);
      let nx = -dx * strength, ny = -dy * strength, nz = 1.0;
      const len = Math.hypot(nx, ny, nz) || 1;
      nx /= len; ny /= len; nz /= len;
      const idx = (y * w + x) * 4;
      dst[idx]     = Math.round((nx * 0.5 + 0.5) * 255);
      dst[idx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      dst[idx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
      dst[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return outCanvas;
}

function makeCanvasTex(canvas, isColor = true, repX = 1, repY = 1) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repX, repY);
  tex.anisotropy = 8;
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// Create a soft radial contact shadow texture for grounding furniture
export function createContactShadowTexture() {
  const s = 128;
  const c = document.createElement('canvas');
  c.width = s; c.height = s;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(s / 2, s / 2, s * 0.12, s / 2, s / 2, s * 0.5);
  g.addColorStop(0, 'rgba(18,16,14,0.34)');
  g.addColorStop(0.55, 'rgba(18,16,14,0.16)');
  g.addColorStop(1, 'rgba(18,16,14,0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Create procedural framed abstract canvas artwork texture (no flat solid rectangle!)
export function createArtworkTexture(accentHex = '#5d737e') {
  const w = 512, h = 384;
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  const rand = mulberry32(9103);

  // Warm linen sky/horizon landscape abstraction
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#eae4da');
  sky.addColorStop(0.52, '#f4efe7');
  sky.addColorStop(0.58, '#d4c9b8');
  sky.addColorStop(1, '#9f9484');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Soft painterly washes using accent color
  const col = new THREE.Color(accentHex);
  const r = Math.round(col.r * 255), g = Math.round(col.g * 255), b = Math.round(col.b * 255);
  for (let i = 0; i < 42; i++) {
    const px = rand() * w, py = h * 0.35 + rand() * h * 0.52;
    const rx = 45 + rand() * 130, ry = 10 + rand() * 34;
    const alpha = 0.06 + rand() * 0.14;
    ctx.fillStyle = i % 3 === 0 ? `rgba(${r},${g},${b},${alpha})`
                  : i % 3 === 1 ? `rgba(218,205,184,${alpha})`
                  : `rgba(88,82,74,${alpha * 0.8})`;
    ctx.beginPath();
    ctx.ellipse(px, py, rx, ry, (rand() - 0.5) * 0.25, 0, Math.PI * 2);
    ctx.fill();
  }
  // Fine canvas weave
  ctx.fillStyle = 'rgba(255,255,255,0.04)';
  for (let y = 0; y < h; y += 3) ctx.fillRect(0, y, w, 1);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// Build reusable PBR texture sets (color map, normal map, roughness map)
export function createPBRTextureLibrary() {
  const lib = {};

  // 1. EGGSHELL ARCHITECTURAL DRYWALL (micro-plaster relief, subtle matte sheen)
  {
    const S = 256;
    const colC = document.createElement('canvas'); colC.width = colC.height = S;
    const hgtC = document.createElement('canvas'); hgtC.width = hgtC.height = S;
    const cctx = colC.getContext('2d'), hctx = hgtC.getContext('2d');
    const rand = mulberry32(101);
    cctx.fillStyle = '#fbfaf8'; cctx.fillRect(0, 0, S, S);
    hctx.fillStyle = '#808080'; hctx.fillRect(0, 0, S, S);
    for (let i = 0; i < 3200; i++) {
      const x = rand() * S, y = rand() * S, rad = 1 + rand() * 1.8;
      const v = 247 + Math.floor(rand() * 8);
      cctx.fillStyle = `rgba(${v},${v},${v},0.35)`;
      cctx.fillRect(x, y, rad, rad);
      const hv = 114 + Math.floor(rand() * 28);
      hctx.fillStyle = `rgba(${hv},${hv},${hv},0.35)`;
      hctx.fillRect(x, y, rad, rad);
    }
    lib.drywall = {
      map: makeCanvasTex(colC, true),
      normalMap: makeCanvasTex(heightToNormalCanvas(hgtC, 0.55), false),
      normalScale: new THREE.Vector2(0.18, 0.18),
      roughness: 0.88, metalness: 0.0
    };
  }

  // 2. WIDE-PLANK EUROPEAN OAK / LVP (rich grain, plank bevels, satin sheen!)
  {
    const S = 512;
    const colC = document.createElement('canvas'); colC.width = colC.height = S;
    const hgtC = document.createElement('canvas'); hgtC.width = hgtC.height = S;
    const rghC = document.createElement('canvas'); rghC.width = rghC.height = S;
    const cctx = colC.getContext('2d'), hctx = hgtC.getContext('2d'), rctx = rghC.getContext('2d');
    const rand = mulberry32(202);
    cctx.fillStyle = '#dcd7cf'; cctx.fillRect(0, 0, S, S);
    hctx.fillStyle = '#c0c0c0'; hctx.fillRect(0, 0, S, S);
    rctx.fillStyle = '#686868'; rctx.fillRect(0, 0, S, S);

    const rows = 8, rh = S / rows;
    for (let r = 0; r < rows; r++) {
      const off = ((r * 197) % S);
      for (let seg = -1; seg <= 2; seg++) {
        const sx = Math.max(0, seg * 256 + off - 256);
        const ex = Math.min(S, sx + 256);
        if (ex <= sx) continue;
        const w = ex - sx;
        const tone = 212 + Math.floor(rand() * 32);
        const warm = Math.floor((rand() - 0.5) * 14);
        const g = cctx.createLinearGradient(sx, r * rh, sx, (r + 1) * rh);
        g.addColorStop(0, `rgb(${tone + warm - 6},${tone - 5},${tone - warm - 8})`);
        g.addColorStop(0.5, `rgb(${tone + warm + 4},${tone + 3},${tone - warm + 1})`);
        g.addColorStop(1, `rgb(${tone + warm - 8},${tone - 7},${tone - warm - 10})`);
        cctx.fillStyle = g;
        cctx.fillRect(sx, r * rh, w, rh);

        const rgv = 86 + Math.floor(rand() * 38);
        rctx.fillStyle = `rgb(${rgv},${rgv},${rgv})`;
        rctx.fillRect(sx, r * rh, w, rh);

        for (let f = 0; f < 18; f++) {
          const fy = r * rh + (f + 0.5) * (rh / 18);
          const d = (rand() - 0.5) * 28;
          const gt = Math.max(120, Math.min(250, Math.round(tone + d)));
          cctx.strokeStyle = `rgba(${gt},${gt - 4},${gt - 9},0.28)`;
          cctx.lineWidth = 0.9 + rand() * 1.1;
          cctx.beginPath();
          cctx.moveTo(sx, fy);
          cctx.bezierCurveTo(
            sx + w * 0.33, fy + (rand() - 0.5) * 5,
            sx + w * 0.66, fy + (rand() - 0.5) * 5,
            ex, fy + (rand() - 0.5) * 2
          );
          cctx.stroke();

          const hgv = 155 + Math.round(d * 0.8);
          hctx.strokeStyle = `rgba(${hgv},${hgv},${hgv},0.35)`;
          hctx.lineWidth = 1.0;
          hctx.beginPath(); hctx.moveTo(sx, fy); hctx.lineTo(ex, fy); hctx.stroke();
        }

        if (rand() < 0.35 && w > 70) {
          const kx = sx + 22 + rand() * (w - 44), ky = r * rh + 14 + rand() * (rh - 28);
          cctx.fillStyle = 'rgba(110,92,70,0.28)';
          cctx.beginPath(); cctx.ellipse(kx, ky, 8, 3, 0, 0, Math.PI * 2); cctx.fill();
        }

        cctx.strokeStyle = 'rgba(58,46,34,0.18)'; cctx.lineWidth = 0.9;
        cctx.strokeRect(sx + 0.5, r * rh + 0.5, w - 1, rh - 1);
        hctx.strokeStyle = '#525252'; hctx.lineWidth = 1.2;
        hctx.strokeRect(sx + 0.5, r * rh + 0.5, w - 1, rh - 1);
        rctx.strokeStyle = '#c8c8c8'; rctx.lineWidth = 1.2;
        rctx.strokeRect(sx + 0.5, r * rh + 0.5, w - 1, rh - 1);
      }
    }
    lib.lvp = {
      map: makeCanvasTex(colC, true),
      normalMap: makeCanvasTex(heightToNormalCanvas(hgtC, 1.4), false),
      roughnessMap: makeCanvasTex(rghC, false),
      normalScale: new THREE.Vector2(0.28, 0.28),
      roughness: 0.42, metalness: 0.0, clearcoat: 0.22, clearcoatRoughness: 0.28
    };
  }

  // 3. SOFT PLUSH RESIDENTIAL CARPET & BOUCLÉ TEXTILE (fine micro-fiber weave!)
  {
    const S = 256;
    const colC = document.createElement('canvas'); colC.width = colC.height = S;
    const hgtC = document.createElement('canvas'); hgtC.width = hgtC.height = S;
    const cctx = colC.getContext('2d'), hctx = hgtC.getContext('2d');
    const rand = mulberry32(303);
    cctx.fillStyle = '#eceae6'; cctx.fillRect(0, 0, S, S);
    hctx.fillStyle = '#808080'; hctx.fillRect(0, 0, S, S);
    for (let y = 0; y < S; y += 2) {
      for (let x = 0; x < S; x += 2) {
        const checker = ((x + y) % 4 === 0) ? 4 : -4;
        const v = 230 + checker + Math.floor(rand() * 10);
        cctx.fillStyle = `rgb(${v},${v},${v - 1})`;
        cctx.fillRect(x, y, 1.9, 1.9);
        const hv = 128 + checker * 2 + Math.floor((rand() - 0.5) * 20);
        hctx.fillStyle = `rgb(${hv},${hv},${hv})`;
        hctx.fillRect(x, y, 1.9, 1.9);
      }
    }
    lib.carpet = {
      map: makeCanvasTex(colC, true),
      normalMap: makeCanvasTex(heightToNormalCanvas(hgtC, 1.1), false),
      normalScale: new THREE.Vector2(0.28, 0.28),
      roughness: 0.94, metalness: 0.0, sheen: 0.45, sheenRoughness: 0.78
    };
  }

  // 4. HONED PORCELAIN / SUBWAY TILE (crisp 1/8" thin grout lines!)
  {
    const S = 384;
    const colC = document.createElement('canvas'); colC.width = colC.height = S;
    const hgtC = document.createElement('canvas'); hgtC.width = hgtC.height = S;
    const rghC = document.createElement('canvas'); rghC.width = rghC.height = S;
    const cctx = colC.getContext('2d'), hctx = hgtC.getContext('2d'), rctx = rghC.getContext('2d');
    const rand = mulberry32(404);
    cctx.fillStyle = '#d4d1cc'; cctx.fillRect(0, 0, S, S);
    hctx.fillStyle = '#484848'; hctx.fillRect(0, 0, S, S);
    rctx.fillStyle = '#c8c8c8'; rctx.fillRect(0, 0, S, S);

    const cols = 2, rows = 4, cw = S / cols, rh = S / rows;
    for (let r = 0; r < rows; r++) {
      const sh = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        const x = c * cw + sh, y = r * rh;
        const g = 242 + Math.floor(rand() * 10);
        cctx.fillStyle = `rgb(${g},${g},${g - 1})`;
        cctx.fillRect(x + 1.2, y + 1.2, cw - 2.4, rh - 2.4);
        hctx.fillStyle = '#e0e0e0';
        hctx.fillRect(x + 1.2, y + 1.2, cw - 2.4, rh - 2.4);
        rctx.fillStyle = '#484848';
        rctx.fillRect(x + 1.2, y + 1.2, cw - 2.4, rh - 2.4);

        for (let v = 0; v < 2; v++) {
          cctx.strokeStyle = 'rgba(170,166,160,0.18)';
          cctx.lineWidth = 0.9 + rand() * 0.8;
          cctx.beginPath();
          cctx.moveTo(x + 3, y + 8 + rand() * (rh - 16));
          cctx.bezierCurveTo(
            x + cw * 0.35, y + rand() * rh,
            x + cw * 0.70, y + rand() * rh,
            x + cw - 3, y + 8 + rand() * (rh - 16)
          );
          cctx.stroke();
        }
      }
    }
    lib.tile = {
      map: makeCanvasTex(colC, true),
      normalMap: makeCanvasTex(heightToNormalCanvas(hgtC, 1.5), false),
      roughnessMap: makeCanvasTex(rghC, false),
      normalScale: new THREE.Vector2(0.32, 0.32),
      roughness: 0.30, metalness: 0.0, clearcoat: 0.35, clearcoatRoughness: 0.22
    };
  }

  // 5. VEINED QUARTZ / GRANITE COUNTERTOP (delicate polished stone marbling!)
  {
    const S = 384;
    const colC = document.createElement('canvas'); colC.width = colC.height = S;
    const hgtC = document.createElement('canvas'); hgtC.width = hgtC.height = S;
    const cctx = colC.getContext('2d'), hctx = hgtC.getContext('2d');
    const rand = mulberry32(505);
    cctx.fillStyle = '#f4f2ee'; cctx.fillRect(0, 0, S, S);
    hctx.fillStyle = '#808080'; hctx.fillRect(0, 0, S, S);
    for (let i = 0; i < 160; i++) {
      const g = 220 + Math.floor(rand() * 28);
      cctx.fillStyle = `rgba(${g},${g - 1},${g - 3},0.12)`;
      cctx.beginPath(); cctx.arc(rand() * S, rand() * S, 4 + rand() * 14, 0, Math.PI * 2); cctx.fill();
    }
    for (let v = 0; v < 16; v++) {
      cctx.strokeStyle = v % 3 === 0 ? 'rgba(155,146,132,0.18)' : 'rgba(130,132,138,0.14)';
      cctx.lineWidth = 0.65 + rand() * 1.1;
      cctx.beginPath();
      const x0 = rand() * S, y0 = rand() * S;
      cctx.moveTo(x0, y0);
      cctx.bezierCurveTo(x0 + (rand()-0.5)*160, y0 + (rand()-0.5)*120, x0 + (rand()-0.5)*180, y0 + (rand()-0.5)*140, x0 + (rand()-0.5)*240, y0 + (rand()-0.5)*180);
      cctx.stroke();
    }
    lib.quartz = {
      map: makeCanvasTex(colC, true),
      normalMap: makeCanvasTex(heightToNormalCanvas(hgtC, 0.2), false),
      normalScale: new THREE.Vector2(0.06, 0.06),
      roughness: 0.16, metalness: 0.0, clearcoat: 0.72, clearcoatRoughness: 0.10
    };
  }

  // 6. TROWELED ARCHITECTURAL CONCRETE (9' Basement slab & garage)
  {
    const S = 256;
    const colC = document.createElement('canvas'); colC.width = colC.height = S;
    const hgtC = document.createElement('canvas'); hgtC.width = hgtC.height = S;
    const cctx = colC.getContext('2d'), hctx = hgtC.getContext('2d');
    const rand = mulberry32(606);
    cctx.fillStyle = '#cfcecb'; cctx.fillRect(0, 0, S, S);
    hctx.fillStyle = '#808080'; hctx.fillRect(0, 0, S, S);
    for (let i = 0; i < 350; i++) {
      const g = 178 + Math.floor(rand() * 54);
      const x = rand() * S, y = rand() * S, r = 3 + rand() * 14;
      cctx.fillStyle = `rgba(${g},${g},${g - 1},0.16)`;
      cctx.beginPath(); cctx.arc(x, y, r, 0, Math.PI * 2); cctx.fill();
      hctx.fillStyle = `rgba(${g - 40},${g - 40},${g - 40},0.18)`;
      hctx.beginPath(); hctx.arc(x, y, r * 0.6, 0, Math.PI * 2); hctx.fill();
    }
    cctx.strokeStyle = 'rgba(90,90,90,0.22)'; cctx.lineWidth = 1.5;
    cctx.beginPath(); cctx.moveTo(0, S / 2); cctx.lineTo(S, S / 2); cctx.moveTo(S / 2, 0); cctx.lineTo(S / 2, S); cctx.stroke();
    hctx.strokeStyle = '#303030'; hctx.lineWidth = 2;
    hctx.beginPath(); hctx.moveTo(0, S / 2); hctx.lineTo(S, S / 2); hctx.moveTo(S / 2, 0); hctx.lineTo(S / 2, S); hctx.stroke();
    lib.concrete = {
      map: makeCanvasTex(colC, true),
      normalMap: makeCanvasTex(heightToNormalCanvas(hgtC, 1.6), false),
      normalScale: new THREE.Vector2(0.45, 0.45),
      roughness: 0.78, metalness: 0.0
    };
  }

  // 7. ARCHITECTURAL BRICK / STACKED LEDGESTONE (deep tactile mortar normals!)
  {
    const S = 512;
    const colC = document.createElement('canvas'); colC.width = colC.height = S;
    const hgtC = document.createElement('canvas'); hgtC.width = hgtC.height = S;
    const cctx = colC.getContext('2d'), hctx = hgtC.getContext('2d');
    const rand = mulberry32(707);
    cctx.fillStyle = '#c2bcb2'; cctx.fillRect(0, 0, S, S);
    hctx.fillStyle = '#181818'; hctx.fillRect(0, 0, S, S);
    const rows = 14, cols = 6, rh = S / rows, cw = S / cols;
    for (let r = 0; r < rows; r++) {
      const sh = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        const bx = c * cw + sh, by = r * rh;
        const v = 194 + Math.floor(rand() * 48);
        const w = Math.floor((rand() - 0.3) * 20);
        const grad = cctx.createLinearGradient(bx, by, bx, by + rh);
        grad.addColorStop(0, `rgb(${Math.min(255, v + w + 8)},${v + 5},${Math.max(0, v - w + 2)})`);
        grad.addColorStop(1, `rgb(${Math.min(255, v + w - 12)},${v - 12},${Math.max(0, v - w - 14)})`);
        cctx.fillStyle = grad;
        cctx.fillRect(bx + 2.5, by + 2.5, cw - 5, rh - 5);
        const hv = 175 + Math.floor(rand() * 68);
        hctx.fillStyle = `rgb(${hv},${hv},${hv})`;
        hctx.fillRect(bx + 2.5, by + 2.5, cw - 5, rh - 5);
      }
    }
    lib.brick = {
      map: makeCanvasTex(colC, true),
      normalMap: makeCanvasTex(heightToNormalCanvas(hgtC, 3.2), false),
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughness: 0.88, metalness: 0.0
    };
  }

  // 8. HARDIE LAP SIDING & INTERIOR SHIPLAP (crisp shadow overlap bevel!)
  {
    const S = 512;
    const colC = document.createElement('canvas'); colC.width = colC.height = S;
    const hgtC = document.createElement('canvas'); hgtC.width = hgtC.height = S;
    const cctx = colC.getContext('2d'), hctx = hgtC.getContext('2d');
    const planks = 10, ph = S / planks;
    for (let i = 0; i < planks; i++) {
      const y = i * ph;
      const g = cctx.createLinearGradient(0, y, 0, y + ph);
      g.addColorStop(0, '#f7f7f7'); g.addColorStop(0.84, '#e6e6e6'); g.addColorStop(0.94, '#b8b8b8'); g.addColorStop(1, '#d8d8d8');
      cctx.fillStyle = g; cctx.fillRect(0, y, S, ph);
      const hg = hctx.createLinearGradient(0, y, 0, y + ph);
      hg.addColorStop(0, '#707070'); hg.addColorStop(0.88, '#e8e8e8'); hg.addColorStop(0.95, '#1a1a1a'); hg.addColorStop(1, '#606060');
      hctx.fillStyle = hg; hctx.fillRect(0, y, S, ph);
    }
    lib.siding = {
      map: makeCanvasTex(colC, true),
      normalMap: makeCanvasTex(heightToNormalCanvas(hgtC, 2.8), false),
      normalScale: new THREE.Vector2(0.70, 0.70),
      roughness: 0.68, metalness: 0.0
    };
  }

  // 9. DIMENSIONAL ARCHITECTURAL ROOF SHINGLES
  {
    const S = 512;
    const colC = document.createElement('canvas'); colC.width = colC.height = S;
    const hgtC = document.createElement('canvas'); hgtC.width = hgtC.height = S;
    const cctx = colC.getContext('2d'), hctx = hgtC.getContext('2d');
    const rand = mulberry32(808);
    cctx.fillStyle = '#8b8b8e'; cctx.fillRect(0, 0, S, S);
    hctx.fillStyle = '#303030'; hctx.fillRect(0, 0, S, S);
    const rows = 14, rh = S / rows;
    for (let r = 0; r < rows; r++) {
      let x = -((r * 73) % 90);
      while (x < S) {
        const w = 58 + Math.floor(rand() * 52);
        const g = 145 + Math.floor(rand() * 58);
        cctx.fillStyle = `rgb(${g},${g},${g + 3})`;
        cctx.fillRect(x + 1, r * rh + 1, w - 2, rh - 3);
        const hv = 140 + Math.floor(rand() * 90);
        hctx.fillStyle = `rgb(${hv},${hv},${hv})`;
        hctx.fillRect(x + 1, r * rh + 1, w - 2, rh - 3);
        x += w;
      }
      cctx.fillStyle = 'rgba(18,18,22,0.42)';
      cctx.fillRect(0, (r + 1) * rh - 3, S, 3);
    }
    lib.shingle = {
      map: makeCanvasTex(colC, true),
      normalMap: makeCanvasTex(heightToNormalCanvas(hgtC, 2.6), false),
      normalScale: new THREE.Vector2(0.75, 0.75),
      roughness: 0.85, metalness: 0.0
    };
  }

  // 10. LUSH DAYBREAK LAWN GRASS
  {
    const S = 512;
    const colC = document.createElement('canvas'); colC.width = colC.height = S;
    const hgtC = document.createElement('canvas'); hgtC.width = hgtC.height = S;
    const cctx = colC.getContext('2d'), hctx = hgtC.getContext('2d');
    const rand = mulberry32(909);
    cctx.fillStyle = '#6c8d56'; cctx.fillRect(0, 0, S, S);
    hctx.fillStyle = '#808080'; hctx.fillRect(0, 0, S, S);
    for (let i = 0; i < 16000; i++) {
      const x = rand() * S, y = rand() * S;
      const g = 115 + Math.floor(rand() * 52);
      cctx.fillStyle = `rgba(${Math.round(g * 0.74)},${g},${Math.round(g * 0.56)},0.55)`;
      cctx.fillRect(x, y, 2, 5);
      const hv = 90 + Math.floor(rand() * 110);
      hctx.fillStyle = `rgba(${hv},${hv},${hv},0.5)`;
      hctx.fillRect(x, y, 2, 5);
    }
    lib.grass = {
      map: makeCanvasTex(colC, true),
      normalMap: makeCanvasTex(heightToNormalCanvas(hgtC, 1.5), false),
      normalScale: new THREE.Vector2(0.4, 0.4),
      roughness: 0.92, metalness: 0.0
    };
  }

  return lib;
}

// Material factory that caches cloned-repeat PBR materials cleanly (also named for Twinmotion .GLB!)
export class PBRMaterialManager {
  constructor(texLib) {
    this.texLib = texLib;
    this.cache = new Map();
    this.contactShadowTex = createContactShadowTexture();
  }

  get(kind, colorHex, repX = 1, repY = 1, name = null, opts = {}) {
    const rx = Math.max(0.25, Math.round(repX * 4) / 4);
    const ry = Math.max(0.25, Math.round(repY * 4) / 4);
    const key = `${kind}|${colorHex}|${rx}|${ry}|${opts.transparent ? 'T' : 'O'}|${opts.opacity ?? 1}`;
    if (this.cache.has(key)) return this.cache.get(key);

    let mat;
    if (kind === 'glass') {
      mat = new THREE.MeshPhysicalMaterial({
        name: name || 'Glass_Architectural',
        color: new THREE.Color(colorHex || '#c6e2f0'),
        transparent: true,
        opacity: opts.opacity ?? 0.28,
        roughness: 0.04,
        metalness: 0.08,
        reflectivity: 0.95,
        ior: 1.5,
        clearcoat: 1.0,
        clearcoatRoughness: 0.04,
        envMapIntensity: 1.65,
        depthWrite: false,
        side: THREE.DoubleSide
      });
    } else if (kind === 'mirror') {
      mat = new THREE.MeshStandardMaterial({
        name: name || 'Mirror_Vanity',
        color: new THREE.Color('#eef4f8'),
        roughness: 0.04,
        metalness: 0.94,
        envMapIntensity: 1.6
      });
    } else if (kind === 'steel') {
      mat = new THREE.MeshStandardMaterial({
        name: name || 'Stainless_Steel',
        color: new THREE.Color(colorHex || '#d2d6dc'),
        roughness: 0.26,
        metalness: 0.86,
        envMapIntensity: 1.35
      });
    } else if (kind === 'blackmetal') {
      mat = new THREE.MeshStandardMaterial({
        name: name || 'MatteBlack_Hardware',
        color: new THREE.Color(colorHex || '#1e2024'),
        roughness: 0.34,
        metalness: 0.72,
        envMapIntensity: 1.15
      });
    } else if (kind === 'ceramic') {
      mat = new THREE.MeshPhysicalMaterial({
        name: name || 'Porcelain_Ceramic',
        color: new THREE.Color(colorHex || '#faf9f7'),
        roughness: 0.14,
        metalness: 0.0,
        clearcoat: 0.85,
        clearcoatRoughness: 0.08,
        envMapIntensity: 1.25
      });
    } else if (kind === 'emissive') {
      mat = new THREE.MeshStandardMaterial({
        name: name || 'Warm_Light_Lens',
        color: new THREE.Color(colorHex || '#fff4dc'),
        emissive: new THREE.Color(colorHex || '#ffdfa8'),
        emissiveIntensity: opts.emissiveIntensity ?? 1.8,
        roughness: 0.25,
        metalness: 0.0
      });
    } else if (kind === 'cabinet') {
      mat = new THREE.MeshPhysicalMaterial({
        name: name || 'Cabinet_Shaker_Painted',
        color: new THREE.Color(colorHex || '#6c7378'),
        roughness: 0.36,
        metalness: 0.0,
        clearcoat: 0.22,
        clearcoatRoughness: 0.28,
        envMapIntensity: 0.9
      });
    } else if (kind === 'trim') {
      mat = new THREE.MeshPhysicalMaterial({
        name: name || 'Trim_Satin_White',
        color: new THREE.Color(colorHex || '#f7f5f0'),
        roughness: 0.30,
        metalness: 0.0,
        clearcoat: 0.25,
        clearcoatRoughness: 0.26,
        envMapIntensity: 0.85
      });
    } else if (kind === 'flat') {
      mat = new THREE.MeshStandardMaterial({
        name: name || 'Solid_Material',
        color: new THREE.Color(colorHex || '#cccccc'),
        roughness: opts.roughness ?? 0.65,
        metalness: opts.metalness ?? 0.0,
        transparent: !!opts.transparent,
        opacity: opts.opacity ?? 1.0,
        depthWrite: opts.transparent ? false : true
      });
    } else {
      const src = this.texLib[kind] || this.texLib.drywall;
      const cloneRep = (t) => {
        if (!t) return null;
        if (rx === 1 && ry === 1) return t;
        const c = t.clone();
        c.repeat.set(rx, ry);
        c.needsUpdate = true;
        return c;
      };
      mat = new THREE.MeshPhysicalMaterial({
        name: name || `PBR_${kind}`,
        color: new THREE.Color(colorHex || '#ffffff'),
        map: cloneRep(src.map),
        normalMap: cloneRep(src.normalMap),
        normalScale: src.normalScale ? src.normalScale.clone() : new THREE.Vector2(0.3, 0.3),
        roughnessMap: cloneRep(src.roughnessMap),
        roughness: src.roughness ?? 0.75,
        metalness: src.metalness ?? 0.0,
        clearcoat: src.clearcoat ?? 0.0,
        clearcoatRoughness: src.clearcoatRoughness ?? 0.3,
        sheen: src.sheen ?? 0.0,
        sheenRoughness: src.sheenRoughness ?? 0.8,
        envMapIntensity: kind === 'quartz' || kind === 'tile' ? 1.3 : (kind === 'lvp' ? 1.05 : 0.75),
        transparent: !!opts.transparent,
        opacity: opts.opacity ?? 1.0
      });
    }

    this.cache.set(key, mat);
    return mat;
  }

  getContactShadowMaterial(opacity = 0.65) {
    const key = `contactShadow|${opacity}`;
    if (this.cache.has(key)) return this.cache.get(key);
    const mat = new THREE.MeshBasicMaterial({
      map: this.contactShadowTex,
      transparent: true,
      opacity,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1
    });
    this.cache.set(key, mat);
    return mat;
  }
}
