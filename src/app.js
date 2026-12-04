import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Sky } from 'three/addons/objects/Sky.js';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { createPBRTextureLibrary, PBRMaterialManager } from './pbrTextures.js?v=10';
import { CATALOG, getDefaultFurniture } from './furnitureBuilder.js?v=10';
import { Y_BSMT, Y_MAIN, Y_SEC, ROOMS, fmtFtIn, findRoomAt, buildKimberScene } from './architecturalBuilder.js?v=10';
import { FirebaseRoomSync, resolveSyncConfig, saveFirebaseDbUrl, getSavedAuthorName, setSavedAuthorName, extractFirebaseDbUrl } from './firebaseSync.js?v=10';

(() => {
  'use strict';

  // =========================================================================
  // 0. STANDALONE THEME SETUP
  // =========================================================================
  const STANDALONE_THEMES = {
    light: {
      '--background': '#f4f6f9', '--card': '#ffffff', '--border': '#dce1e8',
      '--foreground': '#111827', '--muted-foreground': '#5b6472',
      '--primary': '#2563eb', '--primary-foreground': '#ffffff',
      '--secondary': '#e9edf3', '--link': '#2563eb', '--error': '#dc2626'
    },
    dark: {
      '--background': '#0f131a', '--card': '#171c26', '--border': '#293242',
      '--foreground': '#f1f5f9', '--muted-foreground': '#94a3b8',
      '--primary': '#3b82f6', '--primary-foreground': '#ffffff',
      '--secondary': '#232b3a', '--link': '#60a5fa', '--error': '#f87171'
    }
  };
  let isStandalone = !getComputedStyle(document.documentElement).getPropertyValue('--background').trim();
  let standaloneDark = false;
  function applyStandaloneTheme() {
    if (!isStandalone) return;
    const t = standaloneDark ? STANDALONE_THEMES.dark : STANDALONE_THEMES.light;
    for (const [k, v] of Object.entries(t)) document.documentElement.style.setProperty(k, v);
    document.documentElement.classList.toggle('light', !standaloneDark);
    const btn = document.getElementById('btn-theme');
    if (btn) btn.style.display = 'inline-flex';
  }
  applyStandaloneTheme();

  // =========================================================================
  // 1. STATE & PERSISTENCE (WITH #share= URL HASH SUPPORT)
  // =========================================================================
  const STORAGE_KEY = 'kimber_c_3d_studio_pbr_v3';
  const EYE_HEIGHT = 5.5; // Keep Walkthrough eye level at ~5.5' off floor/ground/stairs

  const SW_WALL_SWATCHES = [
    { name: 'Origami White (Spec)', hex: '#f0ece4' },
    { name: 'Alabaster SW7008',     hex: '#f2efe9' },
    { name: 'Agreeable Gray',       hex: '#d6d0c7' },
    { name: 'Accessible Beige',     hex: '#d1c7b8' },
    { name: 'Evergreen Fog',        hex: '#849084' },
    { name: 'Slate Teal Accent',    hex: '#4e666e' },
    { name: 'Naval Accent SW6244',  hex: '#2e3f54' },
    { name: 'Iron Ore SW7069',      hex: '#434548' },
    { name: 'Warm Terracotta',      hex: '#b57b65' },
    { name: 'Soft Sage Mist',       hex: '#b8c4b8' },
  ];
  const ITEM_SWATCHES = ['#dfd9cf', '#c9b9a6', '#8d6e53', '#52606e', '#3f6a45', '#6e8075', '#2f3237', '#b57b65', '#c9a66b', '#ece8df'];

  const state = {
    level: 'main',
    camMode: 'orbit',
    wallMode: 'cutaway',
    showRoof: false,
    showLabels: false,      // Hidden by default — right-click or checkbox toggles!
    showFloorDims: true,    // Flat architectural lines painted ON the floor
    showShadows: true,
    showSite: true,
    showFurniture: true,
    showMinimap: false,
    minimapFloor: 'main',
    sunHour: 10.5,
    activeFurnFloor: 'main',
    selectedFurnId: null,
    selectedWallId: null,
    pinMode: false,
    redlineMode: false,
    redlineDraft: null,
    selectedPinId: null,
    selectedRedlineId: null,
    showMarkups: true,
    redlineRibbon: true,
    expandComments: true,
    openDoors: {
      // Start main entry French doors open for easy first look; all doors clickable!
      DF_FLEX_FOY: true,
      D_OWNER_ENTRY: false,
    },
    options: {
      flexFrenchDoors: true,
      garageSideBsmtEntry: true,
      fireplaceBumpIn: true,
      greatRoomBeams: true,
      chefKitchen: true,
      archedHallway: true,
      openLoftRailing: false,
      homeworkStation: true,
      courtyardPadFirepit: true,
      removeHallCloset: false,
      ghostFutureBasement: false,
    },
    finishes: {
      wallPaint: '#f0ece4',
      trimPaint: '#f7f5f0',
      lvpWood: '#b9966c',
      carpet: '#c8bfb2',
      cabinets: '#6c7378',
      islandCabinets: '#596168',
      countertop: '#e2dcd2',
      exteriorSiding: '#4b656b',
      exteriorBrick: '#8b6855',
    },
    wallOverrides: {},
    cabinetOverrides: {},
    selectedCabCluster: null,
    furniture: getDefaultFurniture(),
    pins: [],
    redlines: [],
    markupFilter: 'all', // 'all' | 'open' | 'addressed'
  };

  let nextFurnId = 100, nextPinId = 1, nextRedlineId = 1;

  function applyDesignPayload(d) {
    if (!d || typeof d !== 'object') return;
    if (d.options) Object.assign(state.options, d.options);
    if (d.finishes) Object.assign(state.finishes, d.finishes);
    if (d.wallOverrides) state.wallOverrides = d.wallOverrides;
    if (d.cabinetOverrides) state.cabinetOverrides = d.cabinetOverrides;
    if (d.openDoors) Object.assign(state.openDoors, d.openDoors);
    if (Array.isArray(d.furniture)) {
      state.furniture = d.furniture;
      nextFurnId = state.furniture.reduce((m, f) => Math.max(m, f.id || 0), 0) + 1;
    }
    if (Array.isArray(d.pins)) {
      state.pins = d.pins;
      nextPinId = state.pins.reduce((m, p) => Math.max(m, p.id || 0), 0) + 1;
    }
    if (Array.isArray(d.redlines)) {
      state.redlines = d.redlines;
      nextRedlineId = state.redlines.reduce((m, r) => Math.max(m, r.id || 0), 0) + 1;
    }
  }

  // Known addressed comment snippets from our completed revision pass
  const ADDRESSED_SIGNATURES = [
    'stairs to the 2nd floor',
    'butler area',
    'not a pantry with a door',
    'closet space',
    'along the short wall',
    'single vanity not counter',
    'headboard is under the window',
    'singe vanity, toilet and shower tub',
    'closet doors not a full swinging door',
    'hinged on the other side',
    'rotated 180 degress',
    'move the refrigerator to this end',
    'first step of the 2nd floor stairs',
    'remove the cabinets on this wall',
    'independent clusters of cabinets',
    'split wall from the kitchen to this room',
  ];

  function migrateDefaultFurniture(forceSave = false) {
    if (Array.isArray(state.furniture)) {
      const stoolPos = {
        8:  { x: 10.35, z: 55.6 },
        9:  { x: 10.35, z: 57.3 },
        10: { x: 10.35, z: 59.0 },
        11: { x: 10.35, z: 60.7 },
      };
      for (const f of state.furniture) {
        if (f.id === 4  && f.type === 'wallart') { if (f.rot === 270) f.rot = 90; if (Math.abs(f.x - 38.95) < 0.2) f.x = 39.40; }
        if (f.id === 7  && f.type === 'dining'    && Math.abs(f.x - 18.2) < 0.2 && Math.abs(f.z - 60.0) < 0.2) { f.x = 18.6; f.z = 58.4; }
        if (f.id === 12 && f.type === 'desk'      && Math.abs(f.x - 11.8) < 0.25) { f.x = 12.6; }
        if (f.id === 13 && f.type === 'bookshelf') { if (Math.abs(f.z - 69.6) < 0.15) f.z = 69.5; if (Math.abs(f.x - 11.8) < 0.25) f.x = 12.6; }
        if (f.id === 14 && f.type === 'chair')     { if (f.rot === 45) f.rot = 225; if (f.x < 8.6) f.x = 9.2; }
        if (f.id === 16 && f.type === 'kingbed')  { if (f.rot === 90) f.rot = 270; if (Math.abs(f.x - 4.3) < 0.25) f.x = 4.10; }
        if (f.id === 17 && f.type === 'tvconsole'){ if (f.rot === 270) f.rot = 90; if (Math.abs(f.x - 16.9) < 0.2) f.x = 17.05; }
        if (f.id === 21 && f.type === 'sofa')     { if (f.rot === 90) f.rot = 270; if (Math.abs(f.x - 16.5) < 0.25) f.x = 16.1; }
        if (f.id === 22 && f.type === 'coffee'    && Math.abs(f.x - 20.8) < 0.2) { f.x = 20.4; }
        if (f.id === 23 && f.type === 'queenbed'  && Math.abs(f.z - 75.8) < 0.2) { f.z = 76.0; }
        if (f.id === 24 && f.type === 'queenbed') { if (f.rot === 90) f.rot = 270; if (Math.abs(f.x - 4.0) < 0.2) f.x = 3.95; }
        if (f.id === 25 && f.type === 'queenbed'  && f.rot === 0 && (Math.abs(f.z - 40.0) < 0.2 || Math.abs(f.z - 39.2) < 0.15)) { f.z = 39.1; }
        if (stoolPos[f.id] && f.type === 'stool' && f.x >= 10.8 && f.x <= 11.7) {
          f.x = stoolPos[f.id].x;
          f.z = stoolPos[f.id].z;
        }
      }
    }
    if (Array.isArray(state.pins)) {
      for (const p of state.pins) {
        if (!p.addressed && p.note) {
          const low = p.note.toLowerCase();
          if (ADDRESSED_SIGNATURES.some(sig => low.includes(sig))) p.addressed = true;
        }
      }
    }
    if (forceSave) savePersisted();
  }

  function loadPersisted() {
    let loadedHash = false;
    try {
      const m = location.hash && location.hash.match(/#share=([A-Za-z0-9_-]+)/);
      if (m) {
        const b64 = m[1].replace(/-/g, '+').replace(/_/g, '/');
        const bin = atob(b64);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        const d = JSON.parse(new TextDecoder().decode(bytes));
        applyDesignPayload(d);
        migrateDefaultFurniture(false);
        loadedHash = true;
      }
    } catch {}
    if (loadedHash) return;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        applyDesignPayload(parsed);
        if (!parsed.migratedRev6) migrateDefaultFurniture(true);
      }
    } catch {}
  }
  let fbSync = null;
  let applyingRemoteState = false;

  function savePersisted(syncDesign = true) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        migratedRev2: true,
        migratedRev3: true,
        migratedRev4: true,
        migratedRev5: true,
        migratedRev6: true,
        options: state.options,
        finishes: state.finishes,
        wallOverrides: state.wallOverrides,
        cabinetOverrides: state.cabinetOverrides,
        openDoors: state.openDoors,
        furniture: state.furniture,
        pins: state.pins,
        redlines: state.redlines,
      }));
    } catch {}
    if (syncDesign && !applyingRemoteState && fbSync && fbSync.isActive()) {
      fbSync.pushDesign({
        options: state.options,
        finishes: state.finishes,
        wallOverrides: state.wallOverrides,
        cabinetOverrides: state.cabinetOverrides,
        openDoors: state.openDoors,
        furniture: state.furniture,
      });
    }
  }
  loadPersisted();

  // =========================================================================
  // 2. THREE.JS WEBGL2 PBR RENDERER + IBL + PHYSICAL SKY + SOFT SHADOWS
  // =========================================================================
  const viewportWrap = document.getElementById('viewport-wrap');
  const canvas = document.getElementById('gl-canvas');
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: true
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0xe6eef6, 0.0022);

  // Image-Based Lighting (IBL) via RoomEnvironment -> realistic reflections on hardwood, quartz, glass, stainless & ceramic!
  const pmremGen = new THREE.PMREMGenerator(renderer);
  const envTex = pmremGen.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.68;

  // Physical Atmospheric Sky Dome
  const sky = new Sky();
  sky.scale.setScalar(900);
  scene.add(sky);
  const skyUniforms = sky.material.uniforms;
  skyUniforms['turbidity'].value = 4.5;
  skyUniforms['rayleigh'].value = 1.45;
  skyUniforms['mieCoefficient'].value = 0.004;
  skyUniforms['mieDirectionalG'].value = 0.82;

  // Lighting Rig: Hemisphere Sky/Ground + High-Res Soft Shadow Sun + 6 Warm 3000K Interior Point Lights
  const hemiLight = new THREE.HemisphereLight(0xdcebff, 0xa89882, 0.72);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfff5e4, 2.35);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 15;
  sunLight.shadow.camera.far = 230;
  sunLight.shadow.camera.left = -64;
  sunLight.shadow.camera.right = 64;
  sunLight.shadow.camera.top = 64;
  sunLight.shadow.camera.bottom = -64;
  sunLight.shadow.bias = -0.0004;
  sunLight.shadow.normalBias = 0.035;
  sunLight.target.position.set(22, 2, 42);
  scene.add(sunLight);
  scene.add(sunLight.target);

  const intLights = [];
  const mainLightPos = [
    [8.6, 7.8, 60.8, 24],  // Kitchen Island
    [33.0, 14.5, 60.0, 34],// 2-Story Great Room
    [18.2, 7.8, 60.0, 24], // Dining
    [13.5, 7.8, 74.5, 22], // Flex & Foyer
    [9.5, 7.8, 30.0, 24],  // Owner's Suite
    [20.0, 16.5, 58.0, 26],// 2nd Floor Loft
  ];
  for (const [lx, ly, lz, dist] of mainLightPos) {
    const pl = new THREE.PointLight(0xffe7c4, 18, dist, 1.65);
    pl.position.set(lx, ly, lz);
    scene.add(pl);
    intLights.push(pl);
  }

  function updateSunLighting() {
    const isEvening = state.sunHour >= 19.5;
    const clampedH = Math.min(19.0, state.sunHour);
    const sunT = (clampedH - 6) / 13.5;
    const elevDeg = isEvening ? -4 : (10 + Math.sin(sunT * Math.PI) * 58);
    const azimDeg = -65 + sunT * 130;
    const phi = THREE.MathUtils.degToRad(90 - elevDeg);
    const theta = THREE.MathUtils.degToRad(azimDeg);
    const sunVec = new THREE.Vector3().setFromSphericalCoords(1, phi, theta);

    skyUniforms['sunPosition'].value.copy(sunVec);
    sunLight.position.set(22 + sunVec.x * 110, Math.max(12, 2 + sunVec.y * 110), 42 + sunVec.z * 110);
    sunLight.castShadow = state.showShadows;

    const warmth = 1 - Math.sin(sunT * Math.PI);
    if (isEvening) {
      sunLight.intensity = 0.25;
      sunLight.color.setRGB(0.45, 0.55, 0.78);
      hemiLight.intensity = 0.32;
      hemiLight.color.setHex(0x3a4a6e);
      scene.environmentIntensity = 0.34;
      scene.fog.color.setHex(0x141824);
      renderer.toneMappingExposure = 1.05;
    } else {
      sunLight.intensity = 2.45 - warmth * 0.45;
      sunLight.color.setRGB(1.0, 0.96 - warmth * 0.16, 0.88 - warmth * 0.28);
      hemiLight.intensity = 0.76 - warmth * 0.14;
      hemiLight.color.setHex(0xdcebff);
      scene.environmentIntensity = 0.68 - warmth * 0.12;
      scene.fog.color.setRGB(0.86 - warmth * 0.04, 0.91 - warmth * 0.06, 0.96 - warmth * 0.12);
      renderer.toneMappingExposure = 1.08;
    }

    const intPower = isEvening ? 46 : (14 + warmth * 14);
    const inBsmt = state.level === 'basement' || (state.camMode === 'walk' && cam.wy < -1.0);
    const bsmtPos = [[12,-2,60],[32,-2,60],[14,-2,34],[31,-2,26],[24,-4,33],[8,-2,16]];
    intLights.forEach((pl, i) => {
      pl.intensity = inBsmt ? (isEvening ? 42 : 26) : intPower;
      const p = inBsmt ? bsmtPos[i] : mainLightPos[i];
      pl.position.set(p[0], p[1], p[2]);
    });
  }

  // Cameras: Perspective (Orbit & Walk) + Orthographic (2D Top Plan)
  const perspCam = new THREE.PerspectiveCamera(44, 1.6, 0.25, 650);
  const orthoCam = new THREE.OrthographicCamera(-50, 50, 35, -35, 1, 500);
  let activeCam = perspCam;

  const cam = {
    tx: 21.0, ty: 4.0, tz: 42.0, yaw: 0.56, pitch: 0.64, dist: 84.0,
    gTx: 21.0, gTy: 4.0, gTz: 42.0, gYaw: 0.56, gPitch: 0.64, gDist: 84.0,
    // Walkthrough state (wx, wy, wz = eye position; floorY = foot elevation; stairLock = active stair flight)
    wx: 21.8, wy: Y_MAIN + EYE_HEIGHT, wz: 74.2, wYaw: Math.PI, wPitch: -0.04,
    floorY: Y_MAIN,
    stairLock: null, // null | 'main_sec' | 'bsmt_main' | 'ext_bsmt'
  };

  function resizeRenderer() {
    const w = Math.max(1, viewportWrap.clientWidth);
    const h = Math.max(1, viewportWrap.clientHeight);
    renderer.setSize(w, h, false);
    perspCam.aspect = w / h;
    perspCam.updateProjectionMatrix();
  }
  new ResizeObserver(resizeRenderer).observe(viewportWrap);
  resizeRenderer();

  // =========================================================================
  // 3. BUILD PBR SCENE + COLLISION + INTERACTIVE DOORS + FLOOR DIM LINES
  // =========================================================================
  const texLib = createPBRTextureLibrary();
  const mats = new PBRMaterialManager(texLib);

  let houseRoot = null;
  let pickableWallMeshes = [];
  let interactiveDoors = [];
  let colliders = [];
  let furnMeshes = [];
  let floorDimGroup = null;

  function rebuildGeometry() {
    if (houseRoot) scene.remove(houseRoot);
    const built = buildKimberScene(state, mats, { forExport: false });
    houseRoot = built.root;
    pickableWallMeshes = built.pickableWallMeshes;
    interactiveDoors = built.interactiveDoors;
    colliders = built.colliders;
    furnMeshes = built.furnMeshes;
    floorDimGroup = built.floorDimGroup;
    scene.add(houseRoot);
    syncFloorDimVisibility();
  }

  function syncFloorDimVisibility() {
    if (!floorDimGroup) return;
    if (!state.showFloorDims || (state.showRoof && state.camMode !== 'walk')) {
      floorDimGroup.visible = false;
      return;
    }
    floorDimGroup.visible = true;
    const isWalk = state.camMode === 'walk';
    const tgt = isWalk ? currentWalkFloor() : (state.level === 'all' ? 'main' : state.level);
    for (const child of floorDimGroup.children) {
      child.visible = (child.userData.dimFloor === tgt);
    }
  }

  // =========================================================================
  // 4. WALKTHROUGH PHYSICS: WALL COLLISION + WORKING STAIRS + 5.5' EYE HEIGHT
  // =========================================================================
  function currentWalkFloor() {
    if (cam.floorY < -4.5) return 'basement';
    if (cam.floorY > 5.0) return 'second';
    return 'main';
  }

  function isDoorOpenById(doorId) {
    if (!doorId) return false;
    const d = interactiveDoors.find(x => x.id === doorId);
    if (d) return d.currentT > 0.45 || d.targetT > 0.45;
    return !!state.openDoors[doorId];
  }

  let lastDoorHintTime = 0;
  function collidesAt(nx, nz, floorName) {
    const r = 0.88;
    // Allow smooth passage inside active stair corridors without floor-boundary wall snagging
    const inInteriorStair = (nx >= 2.8 && nx <= 18.2 && nz >= 47.0 && nz <= 50.6);
    const inExtBsmtStair  = (nx >= 23.2 && nx <= 27.1 && nz >= 30.2 && nz <= 42.6 && cam.floorY < -0.2);

    for (const c of colliders) {
      if (c.floor !== floorName) continue;
      if (c.doorId && isDoorOpenById(c.doorId)) continue;
      // Don't snag on stair end landings when climbing/descending
      if (inInteriorStair && c.z0 >= 46.5 && c.z1 <= 51.0 && (c.x1 - c.x0) < 1.2) continue;
      if (inExtBsmtStair && c.x0 >= 22.4 && c.x1 <= 23.6 && c.doorId === 'D_BSMT_EXT' && isDoorOpenById('D_BSMT_EXT')) continue;
      if (nx + r > c.x0 && nx - r < c.x1 && nz + r > c.z0 && nz - r < c.z1) {
        if (c.doorId && performance.now() - lastDoorHintTime > 1600) {
          lastDoorHintTime = performance.now();
          showToast('Door is closed — click the door to open it!');
        }
        return true;
      }
    }
    return false;
  }

  // Compute exact walkable floor/stair/ground elevation so eye stays ~5.5' above surface everywhere!
  function computeWalkSurfaceY(x, z) {
    const inStairZ = (z >= 46.9 && z <= 50.6);

    // 1. Exterior Garage-Side Concrete Basement Stairs (X: 23.35..27.1, Z: 30.0..42.4)
    if (state.options.garageSideBsmtEntry && x >= 23.2 && x <= 27.1 && z >= 30.0 && z <= 42.6 && cam.floorY < 2.0) {
      if (z <= 34.4) {
        cam.stairLock = 'ext_bsmt';
        return Y_BSMT;
      }
      const t = Math.max(0, Math.min(1, (z - 34.4) / (42.2 - 34.4)));
      cam.stairLock = 'ext_bsmt';
      return Y_BSMT + t * (-0.55 - Y_BSMT);
    } else if (cam.stairLock === 'ext_bsmt') {
      cam.stairLock = null;
    }

    // 2. Interior Stairwell (Main <-> 2nd Floor AND Main <-> 9' Basement!)
    if (inStairZ && x >= 2.8 && x <= 18.2) {
      if (!cam.stairLock) {
        if (cam.floorY > 5.0) {
          cam.stairLock = 'main_sec'; // Walking down from 2nd floor
        } else if (cam.floorY < -4.5) {
          cam.stairLock = 'bsmt_main'; // Walking up from Basement
        } else {
          // On Main Floor: West entry (X < 9.5) goes UP to 2nd Floor; East entry (X >= 9.5) goes DOWN to Basement!
          cam.stairLock = (x < 9.5) ? 'main_sec' : 'bsmt_main';
        }
      }
      if (cam.stairLock === 'main_sec') {
        const firstRise = (Y_SEC - Y_MAIN) / 16;
        if (x <= 6.35) return Y_MAIN + firstRise;
        const t = Math.max(0, Math.min(1, (x - 6.35) / (17.8 - 6.35)));
        return Y_MAIN + firstRise + t * (Y_SEC - (Y_MAIN + firstRise));
      }
      if (cam.stairLock === 'bsmt_main') {
        const t = Math.max(0, Math.min(1, (x - 3.6) / (17.6 - 3.6)));
        return Y_BSMT + t * (Y_MAIN - Y_BSMT);
      }
    } else {
      // Exited stairwell -> snap lock off and keep current destination level
      if (cam.stairLock === 'main_sec') {
        cam.floorY = (cam.floorY > 5.0) ? Y_SEC : Y_MAIN;
      } else if (cam.stairLock === 'bsmt_main') {
        cam.floorY = (cam.floorY < -4.5) ? Y_BSMT : Y_MAIN;
      }
      cam.stairLock = null;
    }

    // 3. Basement Level
    if (cam.floorY < -4.5) return Y_BSMT;

    // 4. Second Floor Level
    if (cam.floorY > 5.0) return Y_SEC;

    // 5. Main Floor vs. Garage vs. Porch / Exterior Ground Steps
    // Garage slab (Y = -0.45) + 2 steps up to Mudroom (X: 23.6..26.8, Z: 21.3..22.8)
    if (x >= 13.4 && x <= 44.8 && z >= 0.2 && z <= 22.6) {
      if (x >= 23.4 && x <= 27.0 && z >= 21.1 && z <= 22.8) {
        const t = Math.max(0, Math.min(1, (z - 21.2) / 1.5));
        return -0.45 + t * 0.45;
      }
      return -0.45;
    }
    // Front Porch Steps (X: 31.0..36.0, Z: 77.6..79.2)
    if (x >= 30.8 && x <= 36.2 && z >= 77.6 && z <= 79.4) {
      const t = Math.max(0, Math.min(1, (79.2 - z) / 1.5));
      return -0.55 + t * 0.55;
    }
    // Inside main house footprint / Covered Porch / Covered Patio
    const inHouse =
      (x >= 0.2 && x <= 41.0 && z >= 50.6 && z <= 69.0) ||
      (x >= 0.2 && x <= 41.0 && z >= 68.8 && z <= 77.8) ||
      (x >= 5.6 && x <= 26.0 && z >= 77.6 && z <= 80.0) ||
      (x >= 0.2 && x <= 23.2 && z >= 22.8 && z <= 50.8) ||
      (x >= 23.0 && x <= 41.0 && z >= 22.8 && z <= 29.8) ||
      (x >= 23.0 && x <= 41.0 && z >= 43.0 && z <= 50.8) ||
      (x >= 0.2 && x <= 13.5 && z >= 7.2 && z <= 23.0);
    if (inHouse) return Y_MAIN;

    // Exterior yard / courtyard / sidewalk / driveway
    return -0.55;
  }

  function moveWalkPlayer(dx, dz) {
    if (Math.abs(dx) < 1e-6 && Math.abs(dz) < 1e-6) return;
    const fl = currentWalkFloor();
    const stuckNow = collidesAt(cam.wx, cam.wz, fl);
    // Axis-separated smooth wall sliding (and allow stepping free if teleported near a wall)
    const tryX = Math.max(-12, Math.min(56, cam.wx + dx));
    if (stuckNow || !collidesAt(tryX, cam.wz, fl)) cam.wx = tryX;
    const tryZ = Math.max(-12, Math.min(94, cam.wz + dz));
    if (stuckNow || !collidesAt(cam.wx, tryZ, fl)) cam.wz = tryZ;
  }

  // =========================================================================
  // 5. CAMERA PRESETS, INTERACTIVE MINI-MAP & ROOM TELEPORTER
  // =========================================================================
  function jumpCamera(tx, ty, tz, yaw, pitch, dist, levelOverride) {
    if (levelOverride) setLevel(levelOverride, true);
    if (state.camMode === 'walk') {
      cam.stairLock = null;
      cam.wx = tx; cam.wz = tz;
      cam.floorY = ty;
      cam.wy = ty + EYE_HEIGHT;
      cam.wYaw = yaw;
      cam.wPitch = -0.02;
      syncFloorDimVisibility();
    } else {
      cam.gTx = tx; cam.gTy = ty; cam.gTz = tz; cam.gYaw = yaw; cam.gPitch = pitch; cam.gDist = dist;
    }
  }

  const PRESETS = [
    { name: 'Front Exterior',    fn: () => { state.showRoof = true; state.wallMode = 'full'; setLevel('all', true); syncControls(); jumpCamera(22, 9, 44, 0.52, 0.25, 88); } },
    { name: 'Dollhouse Main',    fn: () => { state.showRoof = false; state.wallMode = 'cutaway'; setLevel('main', true); syncControls(); jumpCamera(21, 2, 43, 0.55, 0.72, 82); } },
    { name: 'Foyer → Flex',      fn: () => { state.showRoof = false; state.wallMode = 'cutaway'; setLevel('main', true); syncControls(); jumpCamera(16, 2, 74, 0.42, 0.56, 26); } },
    { name: 'Kitchen & Great',   fn: () => { state.showRoof = false; state.wallMode = 'cutaway'; setLevel('main', true); syncControls(); jumpCamera(22, 3, 60, 0.35, 0.52, 44); } },
    { name: 'Step Inside Great', fn: () => { setCamMode('walk'); cam.stairLock=null; cam.floorY=Y_MAIN; cam.wx = 20.5; cam.wy = Y_MAIN + EYE_HEIGHT; cam.wz = 63.5; cam.wYaw = 1.25; cam.wPitch = 0.04; } },
    { name: "Owner's Wing",      fn: () => { state.showRoof = false; state.wallMode = 'cutaway'; setLevel('main', true); syncControls(); jumpCamera(10, 2, 26, -0.58, 0.62, 38); } },
    { name: '2nd Floor Loft',    fn: () => { state.showRoof = false; state.wallMode = 'cutaway'; setLevel('second', true); syncControls(); jumpCamera(16, 12, 57, 0.52, 0.68, 52); } },
    { name: "9' Basement",       fn: () => { state.showRoof = false; state.wallMode = 'cutaway'; setLevel('basement', true); syncControls(); jumpCamera(18, -8, 46, 0.62, 0.65, 72); } },
    { name: 'Garage Bsmt Entry', fn: () => { state.showRoof = false; state.wallMode = 'cutaway'; setLevel('basement', true); syncControls(); jumpCamera(25, -6, 35, 0.74, 0.62, 32); } },
  ];

  // Interactive Mini-Map Zones (Front Door + Exterior Yard/Courtyard/Driveway + Interior Rooms!)
  const EXTERIOR_ZONES = [
    { id: 'ext_fdoor',   level: 'main', name: 'Front Door',   x1: 25.8, z1: 70.8, x2: 33.4, z2: 77.8, y: Y_MAIN, yaw: -Math.PI / 2 },
    { id: 'ext_front',   level: 'main', name: 'Front Yard',   x1: 2,    z1: 80.5, x2: 43,   z2: 89.5, y: -0.55,  yaw: Math.PI },
    { id: 'ext_courtyd', level: 'main', name: 'Courtyard',    x1: 27.5, z1: 30.2, x2: 42.5, z2: 42.8, y: -0.55,  yaw: -1.2 },
    { id: 'ext_drive',   level: 'main', name: 'Driveway',     x1: 13.5, z1: -9.5, x2: 44.5, z2: -0.5, y: -0.55,  yaw: 0.0 },
    { id: 'ext_bstair',  level: 'basement', name: 'Ext. Stairs', x1: 23.4, z1: 30.0, x2: 27.3, z2: 42.4, y: Y_BSMT, yaw: -Math.PI/2 },
  ];

  const minimapWrap = document.getElementById('minimap-wrap');
  const minimapCanvas = document.getElementById('minimap-canvas');
  const mmCtx = minimapCanvas.getContext('2d');

  // Map world coords (X: -4..48, Z: -10..92) -> minimap canvas pixels (240x320)
  function worldToMM(x, z) {
    const px = ((x + 4) / 52) * minimapCanvas.width;
    const py = ((z + 10) / 102) * minimapCanvas.height;
    return [px, py];
  }
  function mmToWorld(px, py) {
    return [(px / minimapCanvas.width) * 52 - 4, (py / minimapCanvas.height) * 102 - 10];
  }

  function drawMinimap() {
    if (!state.showMinimap) return;
    const W = minimapCanvas.width, H = minimapCanvas.height;
    const isDark = !document.documentElement.classList.contains('light');
    mmCtx.clearRect(0, 0, W, H);
    mmCtx.fillStyle = isDark ? '#141923' : '#edf2f7';
    mmCtx.fillRect(0, 0, W, H);

    const fl = state.minimapFloor;
    // Draw Interior Rooms first
    for (const r of ROOMS) {
      if (r.level !== fl) continue;
      const [x1, y1] = worldToMM(r.x1, r.z1);
      const [x2, y2] = worldToMM(r.x2, r.z2);
      mmCtx.fillStyle = isDark ? 'rgba(37,99,235,0.22)' : 'rgba(37,99,235,0.13)';
      mmCtx.strokeStyle = isDark ? '#60a5fa' : '#2563eb';
      mmCtx.lineWidth = 1.2;
      mmCtx.fillRect(x1, y1, x2 - x1, y2 - y1);
      mmCtx.strokeRect(x1, y1, x2 - x1, y2 - y1);
      mmCtx.fillStyle = isDark ? '#f1f5f9' : '#0f172a';
      mmCtx.font = '700 8.5px system-ui, sans-serif';
      mmCtx.textAlign = 'center'; mmCtx.textBaseline = 'middle';
      const shortName = r.name.replace('Unfinished Basement ', 'Bsmt ').replace("Owner's ", "Mstr ").replace("Butler's ", "Butler ").replace('Covered ', '').replace('3-Car ', '');
      mmCtx.fillText(shortName, (x1 + x2) / 2, (y1 + y2) / 2);
    }

    // Draw Exterior & Front Door clickable zones on top so Front Door stands out cleanly!
    for (const ez of EXTERIOR_ZONES) {
      if (ez.level !== fl) continue;
      const [x1, y1] = worldToMM(ez.x1, ez.z1);
      const [x2, y2] = worldToMM(ez.x2, ez.z2);
      const isFDoor = ez.id === 'ext_fdoor';
      mmCtx.fillStyle = isFDoor ? 'rgba(217,119,6,0.34)' : (ez.id === 'ext_drive' ? 'rgba(148,163,184,0.30)' : 'rgba(74,160,92,0.28)');
      mmCtx.strokeStyle = isFDoor ? '#d97706' : 'rgba(74,160,92,0.75)';
      mmCtx.lineWidth = isFDoor ? 1.6 : 1;
      mmCtx.fillRect(x1, y1, x2 - x1, y2 - y1);
      mmCtx.strokeRect(x1, y1, x2 - x1, y2 - y1);
      mmCtx.fillStyle = isFDoor ? (isDark ? '#fde68a' : '#92400e') : (isDark ? '#cbd5e1' : '#1e293b');
      mmCtx.font = isFDoor ? '800 8.5px system-ui, sans-serif' : '600 9px system-ui, sans-serif';
      mmCtx.textAlign = 'center'; mmCtx.textBaseline = 'middle';
      mmCtx.fillText(ez.name, (x1 + x2) / 2, (y1 + y2) / 2);
    }

    // Draw Stairwell indicator
    const [sx1, sy1] = worldToMM(4.2, 46.9), [sx2, sy2] = worldToMM(17.8, 50.6);
    mmCtx.fillStyle = 'rgba(217,119,6,0.32)';
    mmCtx.fillRect(sx1, sy1, sx2 - sx1, sy2 - sy1);
    mmCtx.strokeStyle = '#d97706'; mmCtx.strokeRect(sx1, sy1, sx2 - sx1, sy2 - sy1);
    mmCtx.fillStyle = '#d97706'; mmCtx.font = '700 8px system-ui, sans-serif';
    mmCtx.fillText('STAIRS', (sx1 + sx2) / 2, (sy1 + sy2) / 2);

    // Draw Live Player Position & Look Cone (in Walkthrough) or Orbit Target
    const pxW = state.camMode === 'walk' ? cam.wx : cam.tx;
    const pzW = state.camMode === 'walk' ? cam.wz : cam.tz;
    const [mx, my] = worldToMM(pxW, pzW);
    if (state.camMode === 'walk') {
      const fx = Math.sin(cam.wYaw), fz = Math.cos(cam.wYaw);
      const ang = Math.atan2(fz, fx);
      mmCtx.fillStyle = 'rgba(220,38,38,0.28)';
      mmCtx.beginPath();
      mmCtx.moveTo(mx, my);
      mmCtx.arc(mx, my, 20, ang - 0.55, ang + 0.55);
      mmCtx.closePath();
      mmCtx.fill();
    }
    mmCtx.fillStyle = '#dc2626';
    mmCtx.beginPath(); mmCtx.arc(mx, my, 4.5, 0, Math.PI * 2); mmCtx.fill();
    mmCtx.strokeStyle = '#ffffff'; mmCtx.lineWidth = 1.5; mmCtx.stroke();
  }

  minimapCanvas.addEventListener('click', (e) => {
    const rect = minimapCanvas.getBoundingClientRect();
    const px = (e.clientX - rect.left) * (minimapCanvas.width / rect.width);
    const py = (e.clientY - rect.top) * (minimapCanvas.height / rect.height);
    const [wx, wz] = mmToWorld(px, py);
    const fl = state.minimapFloor;
    const fy = fl === 'basement' ? Y_BSMT : fl === 'second' ? Y_SEC : Y_MAIN;

    // Check Front Door / exterior zone first, then interior room, else exact clicked coordinate
    const ez = EXTERIOR_ZONES.find(z => z.level === fl && wx >= z.x1 && wx <= z.x2 && wz >= z.z1 && wz <= z.z2);
    const rm = ROOMS.find(r => r.level === fl && wx >= r.x1 && wx <= r.x2 && wz >= r.z1 && wz <= r.z2);

    // Always drop straight into Full-House Walkthrough (5.5' eye height, full roof & exterior) when clicking Mini-Map!
    if (state.camMode !== 'walk') setCamMode('walk');
    cam.stairLock = null;
    if (ez) {
      const tx = ez.id === 'ext_fdoor' ? 29.2 : wx;
      const tz = ez.id === 'ext_fdoor' ? 74.6 : wz;
      cam.wx = tx; cam.wz = tz; cam.floorY = ez.y; cam.wy = ez.y + EYE_HEIGHT; cam.wYaw = ez.yaw; cam.wPitch = -0.02;
      showToast(`Walkthrough: ${ez.name}${ez.id === 'ext_fdoor' ? ' — click door to open!' : ''}`);
    } else if (rm) {
      const surfaceY = (rm.id === 'garage') ? -0.45 : fy;
      cam.wx = wx; cam.wz = wz; cam.floorY = surfaceY; cam.wy = surfaceY + EYE_HEIGHT; cam.wPitch = -0.02;
      showToast(`Walkthrough: ${rm.name}`);
    } else {
      const surfaceY = fl === 'main' ? computeWalkSurfaceY(wx, wz) : fy;
      cam.wx = wx; cam.wz = wz; cam.floorY = surfaceY; cam.wy = surfaceY + EYE_HEIGHT; cam.wPitch = -0.02;
      showToast(`Walkthrough: (${wx.toFixed(0)}', ${wz.toFixed(0)}')`);
    }
    syncFloorDimVisibility(); updateSunLighting();
  });

  function toggleMinimap(force) {
    state.showMinimap = (force !== undefined) ? force : !state.showMinimap;
    minimapWrap.classList.toggle('show', state.showMinimap);
    document.getElementById('btn-minimap').classList.toggle('active', state.showMinimap);
    if (state.showMinimap) {
      state.minimapFloor = state.camMode === 'walk' ? currentWalkFloor() : (state.level === 'all' ? 'main' : state.level);
      document.querySelectorAll('.mm-fl-btn').forEach(b => b.classList.toggle('active', b.dataset.mmFloor === state.minimapFloor));
      drawMinimap();
    }
  }
  document.getElementById('btn-minimap').addEventListener('click', () => toggleMinimap());
  document.getElementById('btn-minimap-close').addEventListener('click', () => toggleMinimap(false));
  document.querySelectorAll('.mm-fl-btn').forEach(b => b.addEventListener('click', () => {
    state.minimapFloor = b.dataset.mmFloor;
    document.querySelectorAll('.mm-fl-btn').forEach(x => x.classList.toggle('active', x === b));
    drawMinimap();
  }));

  // =========================================================================
  // 6. RAYCASTING (DOORS, WALLS, FURNITURE, REDLINES, COMMENTS)
  // =========================================================================
  const raycaster = new THREE.Raycaster();
  const ndcVec = new THREE.Vector2();

  function setRay(mx, my) {
    const rect = canvas.getBoundingClientRect();
    ndcVec.x = (mx / rect.width) * 2 - 1;
    ndcVec.y = -(my / rect.height) * 2 + 1;
    raycaster.setFromCamera(ndcVec, activeCam);
  }

  function rayPlane(mx, my, planeY) {
    setRay(mx, my);
    const pl = new THREE.Plane(new THREE.Vector3(0, 1, 0), -planeY);
    const out = new THREE.Vector3();
    return raycaster.ray.intersectPlane(pl, out) ? [out.x, out.y, out.z] : null;
  }

  function pickDoor(mx, my) {
    setRay(mx, my);
    const targets = [];
    for (const d of interactiveDoors) {
      targets.push(d.pivot);
      if (d.pivot2) targets.push(d.pivot2);
    }
    const hits = raycaster.intersectObjects(targets, true);
    if (!hits.length) return null;
    const hit = hits[0];
    let obj = hit.object;
    while (obj && !obj.userData.doorId) obj = obj.parent;
    if (!obj) return null;
    return { doorId: obj.userData.doorId, dist: hit.distance, pt: [hit.point.x, hit.point.y, hit.point.z] };
  }

  // Resolve WHICH side (:A or :B) of a two-sided wall mesh was clicked, plus its exact room label!
  function resolveWallFace(mesh, hit) {
    const base = mesh.userData.wallMeta;
    const isExt = !!mesh.userData.isExterior;
    const extIdx = mesh.userData.extFaceIdx;
    const mi = hit.face ? hit.face.materialIndex : -1;
    const isExtFace = isExt && mi === extIdx;
    if (isExtFace) {
      const finishKey = (mesh.userData.extKind === 'brick') ? 'exteriorBrick' : 'exteriorSiding';
      const partLabel = (mesh.userData.extKind === 'brick') ? 'Exterior Brick' : 'Exterior Siding';
      return { wallMeta: base, side: null, isExtFace: true, finishKey, partLabel, wallId: base.id };
    }
    let side = 'A';
    if (isExt) {
      side = (extIdx === 5) ? 'A' : 'B';
    } else if (mi === 4) {
      side = 'A';
    } else if (mi === 5) {
      side = 'B';
    } else if (mesh.userData.sideANormal) {
      // Clicked top cap or edge in cutaway/plan view -> pick the side facing the camera!
      const [nx, nz] = mesh.userData.sideANormal;
      const vx = activeCam.position.x - hit.point.x;
      const vz = activeCam.position.z - hit.point.z;
      side = (vx * nx + vz * nz) >= 0 ? 'A' : 'B';
    }
    const sn = mesh.userData.sideANormal || [0, 1];
    const sign = side === 'A' ? 1 : -1;
    const sideRoom = findRoomAt(base.floor, hit.point.x + sn[0] * sign * 1.4, hit.point.z + sn[1] * sign * 1.4);
    const sideId = `${base.id}:${side}`;
    const cleanBase = base.label.replace(/\s*\(Side [AB]\)$/i, '');
    const sideLabel = (sideRoom && !cleanBase.toLowerCase().includes(sideRoom.toLowerCase()))
      ? `${sideRoom} Side — ${cleanBase}`
      : `${cleanBase} (Side ${side})`;
    return {
      wallMeta: { ...base, id: sideId, baseId: base.id, side, label: sideLabel },
      side, isExtFace: false, finishKey: null, partLabel: sideLabel, wallId: sideId,
    };
  }

  function pickWall(mx, my) {
    setRay(mx, my);
    const hits = raycaster.intersectObjects(pickableWallMeshes, false);
    if (!hits.length) return null;
    const info = resolveWallFace(hits[0].object, hits[0]);
    if (info.isExtFace) return null;
    return { wall: info.wallMeta, dist: hits[0].distance, pt: [hits[0].point.x, hits[0].point.y, hits[0].point.z] };
  }

  function pickFurniture(mx, my) {
    if (!state.showFurniture || !furnMeshes.length) return null;
    setRay(mx, my);
    const hits = raycaster.intersectObjects(furnMeshes, true);
    if (!hits.length) return null;
    let obj = hits[0].object;
    while (obj && !obj.userData.furnId) obj = obj.parent;
    if (!obj) return null;
    const item = state.furniture.find(f => f.id === obj.userData.furnId);
    return item ? { item, dist: hits[0].distance, pt: [hits[0].point.x, hits[0].point.y, hits[0].point.z] } : null;
  }

  // Raycast ANY physical surface in the 3D scene (cabinets, fridge, countertops, fixtures, doors, furniture, walls, roof, floors!)
  function pickAnySurface(mx, my) {
    if (!houseRoot) return null;
    setRay(mx, my);
    const hits = raycaster.intersectObjects(houseRoot.children, true);
    for (const hit of hits) {
      const mesh = hit.object;
      if (!mesh.isMesh || !mesh.visible) continue;
      // Skip Markup overlays, floor dimension lines, and invisible/shadow helper planes
      let skip = false;
      let cur = mesh;
      while (cur) {
        if (cur.name === 'Markup_Layer' || cur.name === 'Floor_Dimension_Lines') { skip = true; break; }
        cur = cur.parent;
      }
      if (skip) continue;
      const mat = Array.isArray(mesh.material)
        ? (mesh.material[hit.face ? hit.face.materialIndex : 0] || mesh.material[0])
        : mesh.material;
      if (mat && mat.transparent && mat.opacity < 0.42 && !(mat.name && mat.name.toLowerCase().includes('glass'))) continue;

      // Determine smart human-readable object name, two-sided wallMeta, independent cabCluster, and paintable finishKey!
      let partLabel = null, wallId = null, wallMeta = null, cabCluster = null, finishKey = null, isExtFace = false;
      cur = mesh;
      while (cur) {
        if (cur.userData && cur.userData.cabinetCluster) {
          cabCluster = cur.userData.cabinetCluster;
          partLabel = cabCluster.label;
          break;
        }
        if (cur.userData && cur.userData.wallMeta) {
          const info = resolveWallFace(cur, hit);
          wallMeta = info.wallMeta;
          partLabel = info.partLabel;
          wallId = info.wallId;
          isExtFace = info.isExtFace;
          finishKey = info.finishKey;
          break;
        }
        if (cur.userData && cur.userData.furnId) {
          const item = state.furniture.find(f => f.id === cur.userData.furnId);
          if (item) {
            const cat = CATALOG.find(c => c.type === item.type);
            partLabel = cat ? cat.label : item.type;
            break;
          }
        }
        if (cur.userData && cur.userData.doorId) {
          partLabel = `Door (${cur.userData.doorId.replace(/^D_/, '').replace(/_/g, ' ')})`;
          break;
        }
        cur = cur.parent;
      }
      if (!wallMeta && !cabCluster && mat && mat.name) {
        const mn = mat.name.toLowerCase();
        if (mn.includes('cabinet')) {
          const isIsland = hit.point.y >= -0.5 && hit.point.y <= 3.5 && hit.point.x >= 6.4 && hit.point.x <= 10.0 && hit.point.z >= 54.4 && hit.point.z <= 62.2;
          finishKey = isIsland ? 'islandCabinets' : 'cabinets';
          partLabel = isIsland ? 'Kitchen Island Cabinets' : 'Shaker Cabinets';
        } else if (mn.includes('quartz') || mn.includes('counter')) {
          finishKey = 'countertop'; partLabel = 'Quartz Countertop';
        } else if (mn.includes('floor_main_lvp') || (mn.includes('lvp') && hit.point.y < 0.2 && hit.point.y > -0.2)) {
          finishKey = 'lvpWood'; partLabel = 'Hardwood LVP Flooring';
        } else if (mn.includes('floor_carpet') || mn.includes('floor_2f_carpet')) {
          finishKey = 'carpet'; partLabel = 'Carpet Flooring';
        } else if (mn.includes('siding')) {
          finishKey = 'exteriorSiding'; partLabel = 'Exterior Siding';
        } else if (mn.includes('brick')) {
          finishKey = 'exteriorBrick'; partLabel = 'Exterior Brick';
        } else if (mn.includes('trim_paint') || mn.includes('trim_satin')) {
          finishKey = 'trimPaint'; partLabel = 'Trim, Baseboards & Doors';
        } else if (mn.includes('steel') || mn.includes('oven')) partLabel = 'Appliance / Fridge';
        else if (mn.includes('ceramic')) partLabel = 'Bath Fixture';
        else if (mn.includes('roof') || mn.includes('shingle')) partLabel = 'Roof';
        else if (mn.includes('stair')) partLabel = 'Stairs';
        else if (mn.includes('fireplace')) partLabel = 'Fireplace';
        else if (mn.includes('tile')) partLabel = 'Tile / Backsplash';
      }
      const py = hit.point.y;
      const floor = py < -2.0 ? 'basement' : (py >= 8.5 ? 'second' : 'main');
      return { pt: [hit.point.x, hit.point.y, hit.point.z], floor, partLabel, wallId, wallMeta, cabCluster, finishKey, isExtFace, dist: hit.distance };
    }
    return null;
  }

  function redlinePathLength(rl) {
    if (Array.isArray(rl.points) && rl.points.length >= 2) {
      let tot = 0;
      for (let i = 1; i < rl.points.length; i++) {
        const a = rl.points[i - 1], b = rl.points[i];
        tot += Math.hypot(b.x - a.x, (b.y || 0) - (a.y || 0), b.z - a.z);
      }
      return tot;
    }
    return Math.hypot((rl.x2 || 0) - (rl.x1 || 0), (rl.z2 || 0) - (rl.z1 || 0));
  }
  function redlineMidpoint(rl) {
    if (Array.isArray(rl.points) && rl.points.length >= 2) {
      const m = rl.points[Math.floor(rl.points.length / 2)];
      return [m.x, m.y !== undefined ? m.y : (rl.floor === 'main' ? Y_MAIN : rl.floor === 'second' ? Y_SEC : Y_BSMT), m.z];
    }
    const fy = rl.floor === 'main' ? Y_MAIN : rl.floor === 'second' ? Y_SEC : Y_BSMT;
    return [((rl.x1 || 0) + (rl.x2 || 0)) / 2, fy, ((rl.z1 || 0) + (rl.z2 || 0)) / 2];
  }

  // Live 60fps freehand Redline preview group (no full scene rebuild while dragging!)
  const redlinePreviewGroup = new THREE.Group();
  redlinePreviewGroup.name = 'Redline_Preview';
  scene.add(redlinePreviewGroup);
  const redPreviewMat = new THREE.MeshBasicMaterial({ color: 0xdc2626 });
  function updateRedlinePreview() {
    while (redlinePreviewGroup.children.length) {
      const c = redlinePreviewGroup.children[0];
      redlinePreviewGroup.remove(c);
      if (c.geometry) c.geometry.dispose();
    }
    if (!state.redlineDraft || !state.redlineDraft.points || state.redlineDraft.points.length < 2) return;
    const pts = state.redlineDraft.points.map(p => new THREE.Vector3(p.x, p.y + 0.08, p.z));
    const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal', 0.25);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, Math.min(180, pts.length * 3), 0.12, 6, false), redPreviewMat);
    redlinePreviewGroup.add(tube);
  }

  function toggleDoor(doorId) {
    const d = interactiveDoors.find(x => x.id === doorId);
    if (!d) return;
    const nextOpen = !(d.targetT > 0.5);
    d.targetT = nextOpen ? 1 : 0;
    state.openDoors[doorId] = nextOpen;
    savePersisted();
    showToast(d.kind === 'garage'
      ? (nextOpen ? 'Garage door opening...' : 'Garage door closing...')
      : (nextOpen ? 'Door opened' : 'Door closed'));
  }

  function projectToScreen(wx, wy, wz) {
    const v = new THREE.Vector3(wx, wy, wz).project(activeCam);
    if (v.z > 1 || v.z < -1) return null;
    const rect = canvas.getBoundingClientRect();
    return { x: (v.x * 0.5 + 0.5) * rect.width, y: (-v.y * 0.5 + 0.5) * rect.height, z: v.z };
  }

  // =========================================================================
  // 7. KEYBOARD & POINTER INTERACTION (GAME WALKTHROUGH + RIGHT-CLICK LABELS)
  // =========================================================================
  const keysDown = new Set();
  window.addEventListener('keydown', (e) => {
    if (['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName)) return;
    const k = e.key.toLowerCase();
    if (state.camMode === 'walk' && ['arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) e.preventDefault();
    keysDown.add(k);
    if (k === 'f') toggleFullscreen();
    if (k === 'm') toggleMinimap();
    if (k === 'escape') {
      if (state.redlineDraft) {
        state.redlineDraft = null;
        updateRedlinePreview();
      } else if (state.redlineMode) setRedlineMode(false);
      else if (state.pinMode) setPinMode(false);
      else if (state.selectedFurnId) selectFurniture(null);
    }
    if ((e.key === 'Delete' || e.key === 'Backspace') && state.selectedFurnId) deleteSelectedFurniture();
    if (k === 'r' && state.selectedFurnId) rotateSelectedFurniture(e.shiftKey ? -15 : 15);
    if (state.camMode !== 'walk' && state.selectedFurnId && ['arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
      e.preventDefault();
      const step = e.shiftKey ? 0.25 : 0.5;
      if (k === 'arrowleft') nudgeSelectedFurniture(-step, 0);
      else if (k === 'arrowright') nudgeSelectedFurniture(step, 0);
      else if (k === 'arrowup') nudgeSelectedFurniture(0, -step);
      else if (k === 'arrowdown') nudgeSelectedFurniture(0, step);
    }
  });
  window.addEventListener('keyup', (e) => keysDown.delete(e.key.toLowerCase()));
  window.addEventListener('blur', () => keysDown.clear());

  let dragMode = null, lastX = 0, lastY = 0, downX = 0, downY = 0;
  let dragFurnOffset = [0, 0], dragFurnPlaneY = Y_MAIN + 0.5, dragFurnJustSelected = false, pinchDist = 0;

  function activeDrawFloor() {
    if (state.camMode === 'walk') return currentWalkFloor();
    return state.level === 'all' ? 'main' : state.level;
  }

  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener('pointerdown', (e) => {
    canvas.setPointerCapture(e.pointerId);
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left, my = e.clientY - rect.top;
    downX = lastX = mx; downY = lastY = my;
    dragFurnJustSelected = false;

    // Freehand Redline Draw Mode: press & drag directly to draw smooth 3D red lines!
    if (state.redlineMode && e.button === 0) {
      const surf = pickAnySurface(mx, my);
      const fl = surf ? surf.floor : activeDrawFloor();
      const fy = fl === 'main' ? Y_MAIN : fl === 'second' ? Y_SEC : Y_BSMT;
      const pt = surf ? surf.pt : rayPlane(mx, my, fy + 0.08);
      if (pt) {
        const p0 = { x: Math.round(pt[0]*10)/10, y: Math.round(pt[1]*10)/10, z: Math.round(pt[2]*10)/10 };
        state.redlineDraft = { floor: fl, planeY: pt[1], points: [p0] };
        dragMode = 'redlineDraw';
        updateRedlinePreview();
      }
      return;
    }

    if (!state.pinMode && !state.redlineMode && e.button === 0 && !e.shiftKey) {
      const hf = pickFurniture(mx, my);
      if (hf) {
        const hd = pickDoor(mx, my);
        const hw = pickWall(mx, my);
        const furnInFront = (!hd || hf.dist < hd.dist) && (!hw || hf.dist < hw.dist + 0.5);
        // In Orbit/Plan: grabbing any furniture immediately selects & drags it.
        // In Walkthrough: dragging an already-selected piece moves it while dragging elsewhere looks around.
        const canStartDrag = furnInFront && (state.camMode !== 'walk' || hf.item.id === state.selectedFurnId);
        if (canStartDrag) {
          if (state.selectedFurnId !== hf.item.id) {
            state.selectedFurnId = hf.item.id;
            state.selectedWallId = null;
            dragFurnJustSelected = true;
            updateSelectedFurnUI();
            setTab('decor');
          }
          const fy = hf.item.floor === 'main' ? Y_MAIN : hf.item.floor === 'second' ? Y_SEC : Y_BSMT;
          dragFurnPlaneY = fy + 0.5;
          const startHit = rayPlane(mx, my, dragFurnPlaneY);
          dragFurnOffset = startHit
            ? [hf.item.x - startHit[0], hf.item.z - startHit[2]]
            : [hf.item.x - hf.pt[0], hf.item.z - hf.pt[2]];
          dragMode = 'furn';
          canvas.style.cursor = 'grabbing';
          return;
        }
      }
    }
    if (state.camMode === 'walk') dragMode = 'walklook';
    else if (e.button === 2 || e.button === 1 || e.shiftKey || state.camMode === 'plan') dragMode = 'pan';
    else dragMode = 'orbit';
  });

  canvas.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left, my = e.clientY - rect.top;

    if (!dragMode) return;
    const dx = mx - lastX, dy = my - lastY;
    lastX = mx; lastY = my;

    if (dragMode === 'redlineDraw' && state.redlineDraft) {
      const surf = pickAnySurface(mx, my);
      const pt = surf ? surf.pt : rayPlane(mx, my, state.redlineDraft.planeY);
      if (pt) {
        const np = { x: Math.round(pt[0]*10)/10, y: Math.round(pt[1]*10)/10, z: Math.round(pt[2]*10)/10 };
        const pts = state.redlineDraft.points;
        if (e.shiftKey && pts.length >= 1) {
          // Hold Shift to draw a crisp straight line from start point!
          state.redlineDraft.points = [pts[0], np];
          updateRedlinePreview();
        } else {
          const prev = pts[pts.length - 1];
          if (Math.hypot(np.x - prev.x, np.y - prev.y, np.z - prev.z) >= 0.28) {
            pts.push(np);
            updateRedlinePreview();
          }
        }
      }
      return;
    }

    if (dragMode === 'orbit') {
      cam.gYaw -= dx * 0.0075;
      cam.gPitch = Math.max(0.08, Math.min(1.48, cam.gPitch + dy * 0.0075));
    } else if (dragMode === 'walklook') {
      cam.wYaw -= dx * 0.0048;
      cam.wPitch = Math.max(-0.88, Math.min(0.88, cam.wPitch - dy * 0.0048));
    } else if (dragMode === 'pan') {
      const s = cam.dist * 0.0016;
      if (state.camMode === 'plan') { cam.gTx -= dx * s; cam.gTz -= dy * s; }
      else {
        const rX = Math.cos(cam.yaw), rZ = -Math.sin(cam.yaw);
        const fX = -Math.sin(cam.yaw), fZ = -Math.cos(cam.yaw);
        cam.gTx -= (rX * dx - fX * dy) * s; cam.gTz -= (rZ * dx - fZ * dy) * s;
      }
    } else if (dragMode === 'furn' && state.selectedFurnId) {
      const f = state.furniture.find(i => i.id === state.selectedFurnId);
      if (f) {
        const hit = rayPlane(mx, my, dragFurnPlaneY);
        if (hit) {
          const rawX = Math.max(-6, Math.min(48, hit[0] + dragFurnOffset[0]));
          const rawZ = Math.max(-4, Math.min(86, hit[2] + dragFurnOffset[1]));
          const snap = e.shiftKey ? 20 : 4; // 0.25 ft (3") snap, or hold Shift for ultra-fine 0.05 ft
          f.x = Math.round(rawX * snap) / snap;
          f.z = Math.round(rawZ * snap) / snap;
          updateFurnTransformLive(f);
          updateSelectedFurnUI();
        }
      }
    }
  });

  canvas.addEventListener('pointerup', (e) => {
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left, my = e.clientY - rect.top;
    const moved = Math.hypot(mx - downX, my - downY);
    const prevDragMode = dragMode;
    dragMode = null;
    canvas.style.cursor = (state.redlineMode || state.pinMode) ? 'crosshair' : '';

    // Finish Freehand Redline Stroke!
    if (prevDragMode === 'redlineDraw') {
      const draft = state.redlineDraft;
      state.redlineDraft = null;
      updateRedlinePreview();
      if (draft && draft.points.length >= 2) {
        const len = redlinePathLength(draft);
        if (len >= 0.35) {
          const first = draft.points[0], last = draft.points[draft.points.length - 1];
          const rl = {
            id: nextRedlineId++,
            uid: `r_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            author: getSavedAuthorName() || 'Guest',
            createdAt: Date.now(),
            floor: draft.floor,
            points: draft.points,
            x1: first.x, z1: first.z, x2: last.x, z2: last.z,
            roomFrom: findRoomAt(draft.floor, first.x, first.z),
            roomTo: findRoomAt(draft.floor, last.x, last.z),
            note: '',
            addressed: false,
          };
          state.redlines.push(rl);
          state.showMarkups = true;
          document.getElementById('chk-show-markups').checked = true;
          rebuildGeometry(); syncPinMarkersDOM(); renderPinsList(); selectRedline(rl.id); savePersisted(false);
          if (fbSync) fbSync.upsertRedline(rl);
          showToast(`Drew Redline R${state.redlines.length} (${fmtFtIn(len)})`);
        } else {
          showToast('Drag further to draw a red line');
        }
      }
      return;
    }

    if (prevDragMode === 'furn') {
      savePersisted();
      if (dragFurnJustSelected || moved >= 5) {
        rebuildGeometry();
        return;
      }
      return;
    }

    // Quick Right-Click toggles Room Labels!
    if (moved < 5 && e.button === 2) {
      state.showLabels = !state.showLabels;
      document.getElementById('chk-labels').checked = state.showLabels;
      showToast(`Room labels: ${state.showLabels ? 'Shown' : 'Hidden'}`);
      return;
    }
    if (moved >= 5 || e.button !== 0) return;

    // 1B. Comment Box Mode — place directly ON ANY clicked 3D surface (cabinet, fridge, door, wall, fixture, roof, floor)!
    if (state.pinMode) {
      const surf = pickAnySurface(mx, my);
      const tgtLvl = surf ? surf.floor : (state.camMode === 'walk' ? currentWalkFloor() : (state.level === 'all' ? 'main' : state.level));
      const fy = tgtLvl === 'main' ? Y_MAIN : tgtLvl === 'second' ? Y_SEC : Y_BSMT;
      const pt = surf ? surf.pt : rayPlane(mx, my, fy + 0.1);
      if (pt) {
        const rmName = findRoomAt(tgtLvl, pt[0], pt[2]);
        const targetLabel = (surf && surf.partLabel) ? `${rmName} — ${surf.partLabel}` : rmName;
        const pin = {
          id: nextPinId++,
          uid: `p_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          author: getSavedAuthorName() || 'Guest',
          createdAt: Date.now(),
          floor: tgtLvl,
          x: Math.round(pt[0]*10)/10, y: Math.round(pt[1]*10)/10, z: Math.round(pt[2]*10)/10,
          room: rmName, wallId: (surf && surf.wallId) ? surf.wallId : null,
          targetLabel, note: '', addressed: false,
        };
        state.pins.push(pin);
        state.showMarkups = true;
        document.getElementById('chk-show-markups').checked = true;
        setPinMode(false);
        rebuildGeometry(); syncPinMarkersDOM(); renderPinsList(); selectPin(pin.id); savePersisted(false);
        if (fbSync) fbSync.upsertPin(pin);
        showToast(`Added Comment C${state.pins.length} on ${targetLabel}`);
      }
      return;
    }

    // 2. Click ANY Door -> Smoothly Open / Close! (Highest priority when closer than wall/furniture!)
    const hd = pickDoor(mx, my);
    const hw = pickWall(mx, my);
    const hf = pickFurniture(mx, my);
    if (hd && (!hw || hd.dist <= hw.dist + 0.6) && (!hf || hd.dist <= hf.dist + 0.6)) {
      toggleDoor(hd.doorId);
      return;
    }

    // 3. Click Furniture (works in Orbit, 2D Plan, AND Walkthrough!)
    if (hf && (!hw || hf.dist < hw.dist + 0.8)) {
      selectFurniture(hf.item.id);
      if (state.camMode === 'walk') showToast('Furniture selected — drag to move, R to rotate, or use Decor panel');
      return;
    }

    // 4. Click ANY Surface (Cabinet Cluster, Wall Side, Countertop, Floor, Carpet, Trim, Exterior Siding/Brick) -> Open Paint Editor!
    const surfHit = pickAnySurface(mx, my);
    if (surfHit) {
      if (surfHit.cabCluster) {
        selectCabinetCluster(surfHit.cabCluster);
        return;
      }
      if (surfHit.finishKey) {
        selectFinishSurface(surfHit.finishKey, surfHit.partLabel);
        return;
      }
      if (surfHit.wallMeta) {
        selectWall(surfHit.wallMeta);
        return;
      }
    }
    if (hw) {
      selectWall(hw.wall);
      return;
    }

    // 5. Inspect room floor
    if (state.selectedFurnId) selectFurniture(null);
    if (state.selectedWallId || state.selectedFinishKey || state.selectedCabCluster) {
      state.selectedWallId = null; state.selectedFinishKey = null; state.selectedCabCluster = null;
      rebuildGeometry();
    }
    const tgtLvl = state.camMode === 'walk' ? currentWalkFloor() : (state.level === 'all' ? 'main' : state.level);
    const fy = tgtLvl === 'main' ? Y_MAIN : tgtLvl === 'second' ? Y_SEC : Y_BSMT;
    const fp = rayPlane(mx, my, fy);
    if (fp) {
      const rm = ROOMS.find(r => r.level === tgtLvl && fp[0] >= r.x1 && fp[0] <= r.x2 && fp[2] >= r.z1 && fp[2] <= r.z2);
      if (rm) inspectRoom(rm);
    }
  });

  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    if (state.camMode === 'walk') {
      const f = e.deltaY < 0 ? 2.2 : -2.2;
      moveWalkPlayer(Math.sin(cam.wYaw) * f, Math.cos(cam.wYaw) * f);
    } else {
      cam.gDist = Math.max(11, Math.min(185, cam.gDist * (1 + e.deltaY * 0.0011)));
    }
  }, { passive: false });

  canvas.addEventListener('touchstart', (e) => {
    if (e.touches.length === 2) pinchDist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
  }, { passive: true });
  canvas.addEventListener('touchmove', (e) => {
    if (e.touches.length === 2) {
      const nd = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
      if (pinchDist > 0) cam.gDist = Math.max(11, Math.min(185, cam.gDist * (pinchDist / nd)));
      pinchDist = nd;
    }
  }, { passive: true });

  // =========================================================================
  // 8. OVERLAYS: ROOM LABELS + 3D REDLINES & COMMENT BOXES
  // =========================================================================
  const labelsLayer = document.getElementById('labels-layer');
  const labelEls = new Map();
  for (const r of ROOMS) {
    const el = document.createElement('div');
    el.className = 'room-label';
    el.innerHTML = `<div class="rl-name">${r.name}</div><div class="rl-dim">${r.dims}</div>`;
    labelsLayer.appendChild(el);
    labelEls.set(r.id, el);
  }

  function updateLabels() {
    if (!state.showLabels || (state.showRoof && state.camMode !== 'walk')) { labelsLayer.style.display = 'none'; return; }
    labelsLayer.style.display = 'block';
    const isWalk = state.camMode === 'walk';
    const targetLvl = isWalk ? currentWalkFloor() : (state.level === 'all' ? 'main' : state.level);
    const rect = canvas.getBoundingClientRect();
    for (const r of ROOMS) {
      const el = labelEls.get(r.id);
      if (r.level !== targetLvl) { el.style.display = 'none'; continue; }
      const rx = (r.x1 + r.x2)/2, rz = (r.z1 + r.z2)/2;
      if (isWalk && Math.hypot(rx - cam.wx, rz - cam.wz) > 34) { el.style.display = 'none'; continue; }
      const wy = r.level === 'main' ? (isWalk ? 3.5 : 1.2) : r.level === 'second' ? (isWalk ? 13.5 : 11.2) : (isWalk ? -6.5 : -8.8);
      const p = projectToScreen(rx, wy, rz);
      if (!p || p.x < 10 || p.x > rect.width - 10 || p.y < 10 || p.y > rect.height - 10) {
        el.style.display = 'none';
      } else {
        el.style.display = 'block'; el.style.left = `${p.x}px`; el.style.top = `${p.y}px`;
      }
    }
  }

  const pinsLayer = document.getElementById('pins-layer');
  const pinEls = new Map(), rlEls = new Map();
  let draftTagEl = null;

  function passesMarkupFilter(item) {
    if (state.markupFilter === 'open') return !item.addressed;
    if (state.markupFilter === 'addressed') return !!item.addressed;
    return true;
  }

  const escHtml = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  function syncPinMarkersDOM() {
    pinsLayer.innerHTML = ''; pinEls.clear(); rlEls.clear();
    state.pins.forEach((pin, idx) => {
      const el = document.createElement('div');
      const addrCls = pin.addressed ? ' addressed' : '';
      const prefix = pin.addressed ? `✓ C${idx + 1}` : `C${idx + 1}`;
      const who = (pin.author && pin.author !== 'Guest') ? ` • ${pin.author}` : '';
      if (state.expandComments) {
        el.className = 'comment-box-3d' + addrCls;
        el.innerHTML = `<div class="cb-head"><span>${escHtml(prefix + who)}</span><span class="cb-room">${escHtml(pin.targetLabel)}</span></div><div class="cb-body">${escHtml(pin.note || 'Click to add comment...')}</div>`;
      } else {
        el.className = 'pin-marker' + addrCls;
        el.textContent = prefix;
      }
      el.addEventListener('click', (e) => { e.stopPropagation(); selectPin(pin.id); });
      pinsLayer.appendChild(el); pinEls.set(pin.id, el);
    });
    state.redlines.forEach((rl, idx) => {
      const len = redlinePathLength(rl);
      const el = document.createElement('div');
      el.className = 'redline-tag' + (rl.addressed ? ' addressed' : '');
      const who = (rl.author && rl.author !== 'Guest') ? ` (${rl.author})` : '';
      el.textContent = `${rl.addressed ? '✓ ' : ''}R${idx + 1}${who} • ${fmtFtIn(len)}${rl.note ? ' — ' + rl.note : ''}`;
      el.addEventListener('click', (e) => { e.stopPropagation(); selectRedline(rl.id); });
      pinsLayer.appendChild(el); rlEls.set(rl.id, el);
    });
    draftTagEl = document.createElement('div');
    draftTagEl.className = 'redline-tag'; draftTagEl.style.display = 'none'; draftTagEl.style.pointerEvents = 'none';
    pinsLayer.appendChild(draftTagEl);

    const openCnt = state.pins.filter(p => !p.addressed).length + state.redlines.filter(r => !r.addressed).length;
    const total = state.pins.length + state.redlines.length;
    document.getElementById('pin-count-badge').textContent = openCnt ? `(${openCnt})` : (total ? `(✓)` : '');
  }

  function updatePinMarkers() {
    if (!state.showMarkups) { pinsLayer.style.display = 'none'; return; }
    pinsLayer.style.display = 'block';
    const rect = canvas.getBoundingClientRect();
    for (const pin of state.pins) {
      const el = pinEls.get(pin.id); if (!el) continue;
      if (!passesMarkupFilter(pin) || (state.level !== 'all' && pin.floor !== state.level)) { el.style.display = 'none'; continue; }
      const fy = pin.floor === 'main' ? Y_MAIN : pin.floor === 'second' ? Y_SEC : Y_BSMT;
      const py = (typeof pin.y === 'number' && !Number.isNaN(pin.y)) ? pin.y : fy;
      const p = projectToScreen(pin.x, py + 1.68, pin.z);
      if (!p || p.x < 0 || p.x > rect.width || p.y < 0 || p.y > rect.height) el.style.display = 'none';
      else { el.style.display = state.expandComments ? 'block' : 'flex'; el.style.left = `${p.x}px`; el.style.top = `${p.y}px`; }
    }
    for (const rl of state.redlines) {
      const el = rlEls.get(rl.id); if (!el) continue;
      if (!passesMarkupFilter(rl) || (state.level !== 'all' && rl.floor !== state.level)) { el.style.display = 'none'; continue; }
      const [mx, my, mz] = redlineMidpoint(rl);
      const p = projectToScreen(mx, my + (state.redlineRibbon ? 2.1 : 0.7), mz);
      if (!p || p.x < 0 || p.x > rect.width || p.y < 0 || p.y > rect.height) el.style.display = 'none';
      else { el.style.display = 'block'; el.style.left = `${p.x}px`; el.style.top = `${p.y}px`; }
    }
    if (draftTagEl && state.redlineDraft && state.redlineDraft.points && state.redlineDraft.points.length >= 2) {
      const d = state.redlineDraft, len = redlinePathLength(d);
      const [mx, my, mz] = redlineMidpoint(d);
      const p = projectToScreen(mx, my + 1.2, mz);
      if (p && len > 0.15) {
        draftTagEl.textContent = `Drawing: ${fmtFtIn(len)}`;
        draftTagEl.style.display = 'block'; draftTagEl.style.left = `${p.x}px`; draftTagEl.style.top = `${p.y}px`;
      } else draftTagEl.style.display = 'none';
    } else if (draftTagEl) draftTagEl.style.display = 'none';
  }

  // =========================================================================
  // 9. MAIN ANIMATION & RENDER LOOP (DOORS + WALKTHROUGH + PBR + MINIMAP)
  // =========================================================================
  let lastTime = performance.now();
  let lastWalkFloor = 'main';

  function render(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    // 1. Animate Interactive Hinged / French / Garage Doors smoothly!
    const doorStep = 1 - Math.exp(-9.0 * dt);
    for (const d of interactiveDoors) {
      if (Math.abs(d.targetT - d.currentT) > 0.001) {
        d.currentT += (d.targetT - d.currentT) * doorStep;
        if (d.kind === 'hinge') {
          d.pivot.rotation.y = d.closedAngle + (d.openAngle - d.closedAngle) * d.currentT;
        } else if (d.kind === 'french') {
          d.pivot.rotation.y = -d.openAngle * d.currentT;
          d.pivot2.rotation.y = d.openAngle * d.currentT;
        } else if (d.kind === 'garage') {
          d.pivot.position.y = d.baseY + d.liftH * d.currentT;
        }
      }
    }

    // 2. Game-Style Walkthrough Controls + Wall Collision + Stairs + 5.5' Eye Height!
    if (state.camMode === 'walk') {
      const spd = 11.2 * dt, turnSpd = 1.65 * dt, pitchSpd = 1.15 * dt;
      const shift = keysDown.has('shift');
      const fx = Math.sin(cam.wYaw), fz = Math.cos(cam.wYaw);
      const lx = Math.cos(cam.wYaw), lz = -Math.sin(cam.wYaw);
      const up = keysDown.has('w') || keysDown.has('arrowup');
      const dn = keysDown.has('s') || keysDown.has('arrowdown');
      const lt = keysDown.has('a') || keysDown.has('arrowleft');
      const rt = keysDown.has('d') || keysDown.has('arrowright');

      if (shift) {
        if (up) cam.wPitch = Math.min(0.92, cam.wPitch + pitchSpd);
        if (dn) cam.wPitch = Math.max(-0.92, cam.wPitch - pitchSpd);
        if (lt) moveWalkPlayer(lx * spd, lz * spd);
        if (rt) moveWalkPlayer(-lx * spd, -lz * spd);
      } else {
        if (up) moveWalkPlayer(fx * spd, fz * spd);
        if (dn) moveWalkPlayer(-fx * spd, -fz * spd);
        if (lt) cam.wYaw += turnSpd;
        if (rt) cam.wYaw -= turnSpd;
      }

      // Smoothly maintain ~5.5' eye height over floor, stairs, porch steps, or ground!
      const targetFloorY = computeWalkSurfaceY(cam.wx, cam.wz);
      cam.floorY += (targetFloorY - cam.floorY) * (1 - Math.exp(-14 * dt));
      cam.wy = cam.floorY + EYE_HEIGHT;

      const curFl = currentWalkFloor();
      if (curFl !== lastWalkFloor) {
        lastWalkFloor = curFl;
        syncFloorDimVisibility();
        updateSunLighting();
        document.querySelectorAll('.walk-fl-btn').forEach(b => b.classList.toggle('active', b.dataset.walkFloor === curFl));
        if (state.showMinimap) {
          state.minimapFloor = curFl;
          document.querySelectorAll('.mm-fl-btn').forEach(b => b.classList.toggle('active', b.dataset.mmFloor === curFl));
        }
      }

      perspCam.fov = 70;
      perspCam.updateProjectionMatrix();
      perspCam.position.set(cam.wx, cam.wy, cam.wz);
      perspCam.lookAt(
        cam.wx + Math.sin(cam.wYaw) * Math.cos(cam.wPitch),
        cam.wy + Math.sin(cam.wPitch),
        cam.wz + Math.cos(cam.wYaw) * Math.cos(cam.wPitch)
      );
      activeCam = perspCam;
    } else if (state.camMode === 'plan') {
      const k = 1 - Math.exp(-10 * dt);
      cam.tx += (cam.gTx - cam.tx) * k; cam.ty += (cam.gTy - cam.ty) * k; cam.tz += (cam.gTz - cam.tz) * k;
      cam.dist += (cam.gDist - cam.dist) * k;
      const asp = Math.max(0.2, viewportWrap.clientWidth / Math.max(1, viewportWrap.clientHeight));
      const halfH = cam.dist * 0.58, halfW = halfH * asp;
      orthoCam.left = -halfW; orthoCam.right = halfW; orthoCam.top = halfH; orthoCam.bottom = -halfH;
      orthoCam.updateProjectionMatrix();
      orthoCam.position.set(cam.tx, cam.ty + 120, cam.tz + 0.01);
      orthoCam.up.set(0, 0, -1);
      orthoCam.lookAt(cam.tx, cam.ty, cam.tz);
      activeCam = orthoCam;
    } else {
      const k = 1 - Math.exp(-10 * dt);
      cam.tx += (cam.gTx - cam.tx) * k; cam.ty += (cam.gTy - cam.ty) * k; cam.tz += (cam.gTz - cam.tz) * k;
      cam.yaw += (cam.gYaw - cam.yaw) * k; cam.pitch += (cam.gPitch - cam.pitch) * k; cam.dist += (cam.gDist - cam.dist) * k;
      perspCam.fov = 44;
      perspCam.updateProjectionMatrix();
      const cp = Math.cos(cam.pitch);
      perspCam.position.set(
        cam.tx + Math.sin(cam.yaw) * cp * cam.dist,
        cam.ty + Math.sin(cam.pitch) * cam.dist,
        cam.tz + Math.cos(cam.yaw) * cp * cam.dist
      );
      perspCam.up.set(0, 1, 0);
      perspCam.lookAt(cam.tx, cam.ty, cam.tz);
      activeCam = perspCam;
    }

    renderer.render(scene, activeCam);
    updateLabels();
    updatePinMarkers();
    if (state.showMinimap) drawMinimap();
    requestAnimationFrame(render);
  }

  // =========================================================================
  // 10. UI CONTROLLERS (VIEWS, PAINT, OPTIONS, DECOR, MARKUP, GLB EXPORT)
  // =========================================================================
  function showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg; el.classList.add('show');
    clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('show'), 2800);
  }

  function inspectRoom(rm) {
    document.getElementById('insp-name').textContent = rm.name;
    document.getElementById('insp-dims-short').textContent = `${rm.dims} • ${rm.ceil}`;
    document.getElementById('insp-note').textContent = `~${rm.sqft} sq ft — ${rm.note}`;
    showToast(`${rm.name} (${rm.dims}, ${rm.ceil})`);
  }

  function setTab(tab) {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
    document.querySelectorAll('.panel').forEach(p => p.classList.toggle('active', p.id === `panel-${tab}`));
    document.getElementById('sidebar').classList.remove('collapsed');
  }
  document.querySelectorAll('.tab-btn').forEach(b => b.addEventListener('click', () => setTab(b.dataset.tab)));

  const sidebar = document.getElementById('sidebar');
  if (window.innerWidth < 720) sidebar.classList.add('collapsed');
  document.getElementById('btn-sidebar').addEventListener('click', () => sidebar.classList.toggle('collapsed'));

  function setLevel(lvl, skipJump = false) {
    state.level = lvl;
    if (lvl !== 'all') state.activeFurnFloor = lvl;
    document.getElementById('furn-floor-select').value = state.activeFurnFloor;
    if (lvl === 'all') {
      // Full House shows the COMPLETE house — full walls, roof, exterior siding/brick & site!
      state.showRoof = true;
      state.wallMode = 'full';
      state.showSite = true;
      if (state.camMode === 'plan' && !skipJump) state.camMode = 'orbit';
    } else if (state.camMode !== 'walk') {
      state.showRoof = false;
      if (state.wallMode === 'full') state.wallMode = 'cutaway';
    }
    if (!skipJump) {
      if (state.camMode === 'walk') {
        cam.stairLock = null;
        if (lvl === 'basement')    jumpCamera(18.0, Y_BSMT, 36.0, 0.0, 0, 0);
        else if (lvl === 'second') jumpCamera(20.0, Y_SEC, 58.0, Math.PI, 0, 0);
        else if (lvl === 'main')   jumpCamera(21.8, Y_MAIN, 73.5, Math.PI, 0, 0);
        // When clicking 'Full House' in Walkthrough, keep your current safe walkable position!
      } else {
        if (lvl === 'basement') jumpCamera(18, -8, 45, 0.58, 0.65, 76);
        else if (lvl === 'second') jumpCamera(16, 12, 57, 0.55, 0.68, 56);
        else if (lvl === 'main') jumpCamera(21, 2, 43, 0.55, 0.72, 84);
        else jumpCamera(22, 9, 44, 0.52, 0.25, 88);
      }
    }
    syncControls(); rebuildGeometry(); updateSunLighting();
  }

  function setCamMode(mode) {
    state.camMode = mode;
    document.getElementById('walk-hud').classList.toggle('show', mode === 'walk');
    if (mode === 'walk') {
      // Keep full roof, exterior & ceilings on in Walkthrough so stepping outside shows the complete house!
      state.wallMode = 'full'; state.level = 'all'; state.showRoof = true; state.showSite = true;
      cam.stairLock = null;
      cam.wx = 21.8; cam.floorY = Y_MAIN; cam.wy = Y_MAIN + EYE_HEIGHT; cam.wz = 74.2; cam.wYaw = Math.PI; cam.wPitch = -0.02;
      showToast('Walkthrough (5.5\' eye): ↑↓ Move • ←→ Turn • Shift+←→ Strafe • Click doors to open!');
    } else if (mode === 'plan') {
      state.showRoof = false; if (state.level === 'all') state.level = 'main';
      if (state.wallMode === 'full') state.wallMode = 'cutaway';
      cam.gTx = 21.0; cam.gTz = 44.0; cam.gDist = 86;
    }
    syncControls(); rebuildGeometry(); updateSunLighting();
  }

  function setRedlineMode(on) {
    if (on) setPinMode(false);
    state.redlineMode = on; state.redlineDraft = null;
    updateRedlinePreview();
    document.getElementById('redline-hud').classList.toggle('show', on);
    document.getElementById('btn-redline-mode').classList.toggle('redline-active', on);
    document.getElementById('redline-hud-msg').textContent = 'Press & drag anywhere to draw freehand red lines (hold Shift for straight; Esc to exit)';
    canvas.style.cursor = (on || state.pinMode) ? 'crosshair' : 'default';
  }
  function setPinMode(on) {
    if (on) { state.redlineMode = false; state.redlineDraft = null; document.getElementById('redline-hud').classList.remove('show'); document.getElementById('btn-redline-mode').classList.remove('redline-active'); }
    state.pinMode = on;
    document.getElementById('pin-hud').classList.toggle('show', on);
    document.getElementById('btn-pin-mode').classList.toggle('pin-active', on);
    canvas.style.cursor = (on || state.redlineMode) ? 'crosshair' : 'default';
  }
  document.getElementById('btn-redline-mode').addEventListener('click', () => setRedlineMode(!state.redlineMode));
  document.getElementById('btn-redline-mode-2').addEventListener('click', () => setRedlineMode(true));
  document.getElementById('btn-redline-cancel').addEventListener('click', () => setRedlineMode(false));
  document.getElementById('btn-pin-mode').addEventListener('click', () => setPinMode(!state.pinMode));
  document.getElementById('btn-pin-mode-2').addEventListener('click', () => setPinMode(true));
  document.getElementById('btn-pin-cancel').addEventListener('click', () => setPinMode(false));

  function toggleFullscreen() {
    if (!document.fullscreenElement) (document.documentElement.requestFullscreen || document.body.requestFullscreen).call(document.documentElement).catch(() => {});
    else document.exitFullscreen().catch(() => {});
  }
  document.getElementById('btn-fullscreen').addEventListener('click', toggleFullscreen);
  document.getElementById('btn-theme').addEventListener('click', () => { standaloneDark = !standaloneDark; applyStandaloneTheme(); });

  function syncControls() {
    document.querySelectorAll('.lvl-btn').forEach(b => b.classList.toggle('active', b.dataset.level === state.level));
    document.querySelectorAll('.cam-btn, .cam-btn-side').forEach(b => b.classList.toggle('active', b.dataset.cam === state.camMode));
    document.querySelectorAll('.wall-btn').forEach(b => b.classList.toggle('active', b.dataset.wall === state.wallMode));
    document.getElementById('chk-roof').checked = state.showRoof;
    document.getElementById('chk-labels').checked = state.showLabels;
    document.getElementById('chk-floor-dims').checked = state.showFloorDims;
    document.getElementById('chk-shadows').checked = state.showShadows;
    document.getElementById('chk-furn').checked = state.showFurniture;
  }

  document.querySelectorAll('.lvl-btn').forEach(b => b.addEventListener('click', () => setLevel(b.dataset.level)));
  document.querySelectorAll('.cam-btn, .cam-btn-side').forEach(b => b.addEventListener('click', () => setCamMode(b.dataset.cam)));
  document.querySelectorAll('.wall-btn').forEach(b => b.addEventListener('click', () => {
    state.wallMode = b.dataset.wall; if (state.wallMode !== 'full') state.showRoof = false;
    syncControls(); rebuildGeometry();
  }));
  document.getElementById('btn-reset-cam').addEventListener('click', () => setLevel(state.level));
  document.getElementById('chk-roof').addEventListener('change', (e) => {
    state.showRoof = e.target.checked; if (state.showRoof) { state.level = 'all'; state.wallMode = 'full'; }
    syncControls(); rebuildGeometry();
  });
  document.getElementById('btn-roof-fab').addEventListener('click', () => {
    state.showRoof = !state.showRoof; if (state.showRoof) { state.level = 'all'; state.wallMode = 'full'; }
    syncControls(); rebuildGeometry();
  });
  document.getElementById('chk-labels').addEventListener('change', (e) => { state.showLabels = e.target.checked; });
  document.getElementById('chk-floor-dims').addEventListener('change', (e) => { state.showFloorDims = e.target.checked; syncFloorDimVisibility(); });
  document.getElementById('chk-shadows').addEventListener('change', (e) => { state.showShadows = e.target.checked; updateSunLighting(); });
  document.getElementById('chk-furn').addEventListener('change', (e) => { state.showFurniture = e.target.checked; rebuildGeometry(); });
  document.getElementById('btn-zoom-in').addEventListener('click', () => { cam.gDist = Math.max(11, cam.gDist * 0.8); });
  document.getElementById('btn-zoom-out').addEventListener('click', () => { cam.gDist = Math.min(185, cam.gDist * 1.25); });

  document.querySelectorAll('.walk-fl-btn').forEach(b => b.addEventListener('click', () => {
    const fl = b.dataset.walkFloor;
    document.querySelectorAll('.walk-fl-btn').forEach(x => x.classList.toggle('active', x === b));
    cam.stairLock = null;
    if (fl === 'basement') { cam.wx = 20.0; cam.floorY = Y_BSMT; cam.wy = Y_BSMT + EYE_HEIGHT; cam.wz = 35.0; }
    else if (fl === 'second') { cam.wx = 20.0; cam.floorY = Y_SEC; cam.wy = Y_SEC + EYE_HEIGHT; cam.wz = 56.0; }
    else { cam.wx = 21.8; cam.floorY = Y_MAIN; cam.wy = Y_MAIN + EYE_HEIGHT; cam.wz = 74.2; }
    syncFloorDimVisibility(); updateSunLighting();
    showToast(`Walkthrough: ${fl === 'basement' ? "9' Basement" : fl === 'second' ? 'Second Floor' : 'Main Floor'}`);
  }));

  // Sun & Lighting Presets
  const sunSlider = document.getElementById('slider-sun');
  function setSunHour(val) {
    state.sunHour = val; sunSlider.value = val; updateSunLighting();
    if (val >= 19.5) { document.getElementById('sun-readout').textContent = 'Cozy Evening'; return; }
    const hr = Math.floor(val), mn = Math.round((val - hr) * 60);
    document.getElementById('sun-readout').textContent = `${hr > 12 ? hr - 12 : hr}:${mn === 0 ? '00' : mn} ${hr >= 12 ? 'PM' : 'AM'}`;
  }
  sunSlider.addEventListener('input', () => setSunHour(parseFloat(sunSlider.value)));
  document.querySelectorAll('.light-btn').forEach(b => b.addEventListener('click', () => {
    setSunHour({ morning: 8.5, noon: 12.5, golden: 17.5, evening: 20.5 }[b.dataset.light]);
  }));

  const presetGrid = document.getElementById('preset-grid');
  for (const p of PRESETS) {
    const btn = document.createElement('button');
    btn.className = 'btn'; btn.style.justifyContent = 'flex-start';
    btn.textContent = p.name; btn.addEventListener('click', p.fn);
    presetGrid.appendChild(btn);
  }

  // ---- UNIVERSAL CLICK-TO-PAINT STUDIO (WHOLE-HOUSE DEFAULTS + CUSTOMIZED WALLS + TWO-SIDED ACCENTS) ----
  const DEFAULT_FINISHES = {
    wallPaint: '#f0ece4', trimPaint: '#f7f5f0', lvpWood: '#b9966c', carpet: '#c8bfb2', cabinets: '#6c7378',
    islandCabinets: '#596168', countertop: '#e2dcd2', exteriorSiding: '#4b656b', exteriorBrick: '#8b6855',
  };
  const EXT_SIDING_SWATCHES = [
    { name: 'Kimber C Teal',  hex: '#4b656b' },
    { name: 'Classic White',  hex: '#ebe9e2' },
    { name: 'Deep Charcoal',  hex: '#3f4448' },
    { name: 'Olive Slate',    hex: '#5e685c' },
    { name: 'Naval Blue',     hex: '#2f4052' },
    { name: 'Warm Greige',    hex: '#b5ada0' },
  ];
  const TRIM_SWATCHES = [
    { name: 'Pure White',     hex: '#f7f5f0' },
    { name: 'Extra White',    hex: '#fbfbfa' },
    { name: 'Alabaster',      hex: '#f2efe9' },
    { name: 'Agreeable Gray', hex: '#d6d0c7' },
    { name: 'Warm Taupe',     hex: '#b5aa9c' },
    { name: 'Iron Ore',       hex: '#434548' },
    { name: 'Tricorn Black',  hex: '#2a2c30' },
  ];

  let selectedWallMeta = null;

  function findColorLabel(hex, list = SW_WALL_SWATCHES) {
    if (!hex) return '';
    const m = list.find(s => s.hex.toLowerCase() === hex.toLowerCase());
    return m ? m.name : hex.toUpperCase();
  }

  // Setting Base Paint updates all default interior walls WITHOUT overriding customized accent walls!
  function setInteriorBasePaint(hex, nameLabel = '') {
    state.finishes.wallPaint = hex;
    renderWholeHouseWallUI();
    renderCustomWallsList();
    if (state.selectedWallId || state.selectedFinishKey) renderWallEditorSwatches();
    rebuildGeometry();
    savePersisted();
    const customCnt = Object.keys(state.wallOverrides || {}).length;
    showToast(customCnt
      ? `Interior base paint set to ${nameLabel || hex} (${customCnt} customized wall${customCnt === 1 ? '' : 's'} kept)`
      : `Interior base paint set to ${nameLabel || hex}`);
  }

  // Full Wall Reset applies the base paint AND clears every customized accent wall back to default!
  function fullWallReset(hex, nameLabel = '') {
    if (hex) state.finishes.wallPaint = hex;
    state.wallOverrides = {};
    renderWholeHouseWallUI();
    renderCustomWallsList();
    if (state.selectedWallId || state.selectedFinishKey) renderWallEditorSwatches();
    rebuildGeometry();
    savePersisted();
    showToast(`Full Wall Reset: all walls reset to ${nameLabel || findColorLabel(state.finishes.wallPaint)}`);
  }

  function renderWholeHouseWallUI() {
    // 1. Interior Base Wall
    const intHex = state.finishes.wallPaint || '#f0ece4';
    const intLbl = document.getElementById('wh-int-label');
    if (intLbl) intLbl.textContent = findColorLabel(intHex, SW_WALL_SWATCHES);
    const intPicker = document.getElementById('wh-int-color');
    if (intPicker) intPicker.value = intHex;
    const intSw = document.getElementById('wh-int-swatches');
    if (intSw) {
      intSw.innerHTML = '';
      for (const s of SW_WALL_SWATCHES) {
        const b = document.createElement('button');
        b.className = `swatch ${intHex.toLowerCase() === s.hex.toLowerCase() ? 'active' : ''}`;
        b.style.backgroundColor = s.hex; b.title = `${s.name} (Set Base Paint — keeps customized walls)`;
        b.addEventListener('click', () => setInteriorBasePaint(s.hex, s.name));
        intSw.appendChild(b);
      }
    }

    // 2. Exterior Base Wall (Siding)
    const extHex = state.finishes.exteriorSiding || '#4b656b';
    const extLbl = document.getElementById('wh-ext-label');
    if (extLbl) extLbl.textContent = findColorLabel(extHex, EXT_SIDING_SWATCHES);
    const extPicker = document.getElementById('wh-ext-color');
    if (extPicker) extPicker.value = extHex;
    const extSw = document.getElementById('wh-ext-swatches');
    if (extSw) {
      extSw.innerHTML = '';
      for (const s of EXT_SIDING_SWATCHES) {
        const b = document.createElement('button');
        b.className = `swatch ${extHex.toLowerCase() === s.hex.toLowerCase() ? 'active' : ''}`;
        b.style.backgroundColor = s.hex; b.title = s.name;
        b.addEventListener('click', () => {
          state.finishes.exteriorSiding = s.hex;
          renderWholeHouseWallUI();
          if (state.selectedFinishKey === 'exteriorSiding') renderWallEditorSwatches();
          rebuildGeometry(); savePersisted();
          showToast(`Exterior siding set to ${s.name}`);
        });
        extSw.appendChild(b);
      }
    }

    // 3. Trim, Baseboards & Doors Paint
    const trimHex = state.finishes.trimPaint || '#f7f5f0';
    const trimLbl = document.getElementById('wh-trim-label');
    if (trimLbl) trimLbl.textContent = findColorLabel(trimHex, TRIM_SWATCHES);
    const trimPicker = document.getElementById('wh-trim-color');
    if (trimPicker) trimPicker.value = trimHex;
    const trimSw = document.getElementById('wh-trim-swatches');
    if (trimSw) {
      trimSw.innerHTML = '';
      for (const s of TRIM_SWATCHES) {
        const b = document.createElement('button');
        b.className = `swatch ${trimHex.toLowerCase() === s.hex.toLowerCase() ? 'active' : ''}`;
        b.style.backgroundColor = s.hex; b.title = s.name;
        b.addEventListener('click', () => {
          state.finishes.trimPaint = s.hex;
          renderWholeHouseWallUI();
          if (state.selectedFinishKey === 'trimPaint') renderWallEditorSwatches();
          rebuildGeometry(); savePersisted();
          showToast(`Trim & baseboards set to ${s.name}`);
        });
        trimSw.appendChild(b);
      }
    }
  }

  // Whole-House Base Paint & Full Wall Reset button/picker listeners
  document.getElementById('btn-set-base-paint').addEventListener('click', () => {
    const hex = document.getElementById('wh-int-color').value || '#f0ece4';
    setInteriorBasePaint(hex);
  });
  document.getElementById('btn-full-wall-reset').addEventListener('click', () => {
    const hex = document.getElementById('wh-int-color').value || state.finishes.wallPaint || '#f0ece4';
    fullWallReset(hex);
  });
  document.getElementById('wh-int-color').addEventListener('input', (e) => {
    const lbl = document.getElementById('wh-int-label');
    if (lbl) lbl.textContent = e.target.value.toUpperCase();
  });
  document.getElementById('wh-ext-color').addEventListener('input', (e) => {
    state.finishes.exteriorSiding = e.target.value;
    renderWholeHouseWallUI(); rebuildGeometry(); savePersisted();
  });
  document.getElementById('wh-trim-color').addEventListener('input', (e) => {
    state.finishes.trimPaint = e.target.value;
    renderWholeHouseWallUI(); rebuildGeometry(); savePersisted();
  });

  // ---- CUSTOMIZED WALLS LIST (CHANGED FROM DEFAULT) ----
  function resolveWallOverrideLabel(wallId, ov) {
    if (ov && ov.label) return ov.label;
    const baseId = wallId.replace(/:[AB]$/, '');
    const side = wallId.endsWith(':A') ? 'Side A' : (wallId.endsWith(':B') ? 'Side B' : '');
    const mesh = pickableWallMeshes.find(m => m.userData && m.userData.wallMeta && m.userData.wallMeta.id === baseId);
    if (mesh) return `${mesh.userData.wallMeta.label}${side ? ' (' + side + ')' : ''}`;
    return `${baseId}${side ? ' (' + side + ')' : ''}`;
  }

  const CABINET_SWATCHES = [
    { name: 'Maple Smoke',      hex: '#6c7378' },
    { name: 'Biscotti Maple',   hex: '#9d856a' },
    { name: 'Warm White',       hex: '#ebe8e1' },
    { name: 'Pure White',       hex: '#f5f3ee' },
    { name: 'Forest Sage',      hex: '#57685c' },
    { name: 'Evergreen Fog',    hex: '#697565' },
    { name: 'Natural Rift Oak', hex: '#b59268' },
    { name: 'Deep Smoke',       hex: '#596168' },
    { name: 'Naval Blue',       hex: '#314254' },
    { name: 'Matte Charcoal',   hex: '#3b3e42' },
    { name: 'Matte Black',      hex: '#2e3034' },
    { name: 'Warm Greige',      hex: '#c4bcb0' },
  ];

  function renderCustomWallsList() {
    const listEl = document.getElementById('custom-walls-list');
    const countEl = document.getElementById('custom-walls-count');
    if (!listEl || !countEl) return;
    const wallEntries = Object.entries(state.wallOverrides || {}).filter(([, ov]) => ov && (ov.color || (ov.tex && ov.tex !== 'drywall')));
    const cabEntries = Object.entries(state.cabinetOverrides || {}).filter(([, ov]) => ov && ov.color);
    const totalCustom = wallEntries.length + cabEntries.length;
    countEl.textContent = `${totalCustom} custom`;
    listEl.innerHTML = '';
    if (!totalCustom) {
      listEl.innerHTML = `<div class="muted" style="font-size:11px;padding:3px 0">All walls &amp; cabinets currently use house defaults. Click any wall side or cabinet cluster in 3D to customize it independently.</div>`;
      return;
    }
    for (const [wallId, ov] of wallEntries) {
      const col = ov.color || state.finishes.wallPaint;
      const colName = findColorLabel(col, SW_WALL_SWATCHES);
      const texTag = (ov.tex && ov.tex !== 'drywall') ? ` • ${ov.tex}` : '';
      const label = resolveWallOverrideLabel(wallId, ov);
      const floor = ov.floor || (wallId.includes('_SECOND_') || wallId.includes('-BED') || wallId.includes('-LOFT') || wallId.includes('-2F-') ? 'second' : (wallId.includes('BSMT') ? 'basement' : 'main'));
      const isSel = state.selectedWallId === wallId;

      const row = document.createElement('div');
      row.className = 'pin-item';
      row.style.cssText = `display:flex;align-items:center;gap:7px;padding:5px 7px;cursor:pointer;${isSel ? 'border-color:var(--primary);background:rgba(37,99,235,.08)' : ''}`;
      row.innerHTML = `
        <span style="width:18px;height:18px;border-radius:4px;border:1px solid rgba(0,0,0,.22);background:${escHtml(col)};flex-shrink:0"></span>
        <div style="min-width:0;flex:1">
          <div class="chk-title" style="font-size:11.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${escHtml(label)}</div>
          <div class="mono muted" style="font-size:10px">Wall • ${escHtml(colName + texTag)} • ${escHtml(floor)}</div>
        </div>
        <button class="btn seg js-reset-one-wall" style="padding:2px 6px;font-size:10.5px" title="Reset this wall side to default">✕</button>
      `;
      row.querySelector('.js-reset-one-wall').addEventListener('click', (ev) => {
        ev.stopPropagation();
        delete state.wallOverrides[wallId];
        if (state.selectedWallId === wallId) renderWallEditorSwatches();
        renderCustomWallsList(); rebuildGeometry(); savePersisted();
        showToast(`Reset ${label} to default`);
      });
      row.addEventListener('click', () => {
        if (state.camMode !== 'walk' && state.level !== 'all' && state.level !== floor) setLevel(floor, true);
        selectWall({ id: wallId, label, floor });
      });
      listEl.appendChild(row);
    }
    for (const [clusterId, ov] of cabEntries) {
      const col = ov.color;
      const colName = findColorLabel(col, CABINET_SWATCHES);
      const label = ov.label || clusterId;
      const floor = ov.floor || (clusterId.includes('BATH2') || clusterId.includes('BATH3') || clusterId.includes('LOFT') ? 'second' : 'main');
      const isSel = state.selectedCabCluster && state.selectedCabCluster.id === clusterId;

      const row = document.createElement('div');
      row.className = 'pin-item';
      row.style.cssText = `display:flex;align-items:center;gap:7px;padding:5px 7px;cursor:pointer;${isSel ? 'border-color:var(--primary);background:rgba(37,99,235,.08)' : ''}`;
      row.innerHTML = `
        <span style="width:18px;height:18px;border-radius:4px;border:1px solid rgba(0,0,0,.22);background:${escHtml(col)};flex-shrink:0"></span>
        <div style="min-width:0;flex:1">
          <div class="chk-title" style="font-size:11.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${escHtml(label)}</div>
          <div class="mono muted" style="font-size:10px">Cabinet • ${escHtml(colName)} • ${escHtml(floor)}</div>
        </div>
        <button class="btn seg js-reset-one-cab" style="padding:2px 6px;font-size:10.5px" title="Reset this cabinet cluster to default">✕</button>
      `;
      row.querySelector('.js-reset-one-cab').addEventListener('click', (ev) => {
        ev.stopPropagation();
        delete state.cabinetOverrides[clusterId];
        if (state.selectedCabCluster && state.selectedCabCluster.id === clusterId) renderWallEditorSwatches();
        renderCustomWallsList(); rebuildGeometry(); savePersisted();
        showToast(`Reset ${label} to default`);
      });
      row.addEventListener('click', () => {
        if (state.camMode !== 'walk' && state.level !== 'all' && state.level !== floor) setLevel(floor, true);
        selectCabinetCluster({ id: clusterId, label, floor, defaultKey: ov.defaultKey });
      });
      listEl.appendChild(row);
    }
  }

  function upsertSelectedWallOverride(patch) {
    if (!state.selectedWallId) return;
    const prev = state.wallOverrides[state.selectedWallId] || {};
    state.wallOverrides[state.selectedWallId] = {
      ...prev,
      ...(selectedWallMeta ? { label: selectedWallMeta.label, floor: selectedWallMeta.floor } : {}),
      ...patch,
    };
    renderCustomWallsList();
  }

  function selectWall(wall) {
    state.selectedWallId = wall.id;
    selectedWallMeta = wall;
    state.selectedFinishKey = null;
    state.selectedCabCluster = null;
    state.selectedFurnId = null; updateSelectedFurnUI();
    setTab('paint');
    document.getElementById('sel-wall-name').textContent = wall.label;
    document.getElementById('sel-wall-hint').textContent = `Single wall side (${wall.floor}) — Only THIS side will change color (opposite room stays untouched!).`;
    document.getElementById('sel-wall-controls').style.display = 'flex';
    document.getElementById('btn-reset-wall').style.display = 'inline-flex';
    renderWallEditorSwatches(); renderCustomWallsList(); rebuildGeometry();
    showToast(`Selected wall side: ${wall.label}`);
  }
  function selectCabinetCluster(cluster) {
    state.selectedWallId = null;
    selectedWallMeta = null;
    state.selectedFinishKey = null;
    state.selectedCabCluster = cluster;
    state.selectedFurnId = null; updateSelectedFurnUI();
    setTab('paint');
    document.getElementById('sel-wall-name').textContent = cluster.label;
    document.getElementById('sel-wall-hint').textContent = `Independent cabinet cluster (${cluster.floor || 'main'}) — Only THIS cluster will change color (other cabinets stay untouched!).`;
    document.getElementById('sel-wall-controls').style.display = 'flex';
    document.getElementById('btn-reset-wall').style.display = 'inline-flex';
    renderWallEditorSwatches(); renderCustomWallsList(); rebuildGeometry();
    showToast(`Selected cabinet cluster: ${cluster.label}`);
  }
  function selectFinishSurface(finishKey, label) {
    state.selectedWallId = null;
    selectedWallMeta = null;
    state.selectedCabCluster = null;
    state.selectedFinishKey = finishKey;
    state.selectedFurnId = null; updateSelectedFurnUI();
    setTab('paint');
    const grp = ALL_SURFACE_GROUPS.find(g => g.key === finishKey);
    const title = grp ? grp.title : (label || finishKey);
    document.getElementById('sel-wall-name').textContent = title;
    document.getElementById('sel-wall-hint').textContent = `Surface selected — Pick any swatch or custom color below to update immediately.`;
    document.getElementById('sel-wall-controls').style.display = 'flex';
    document.getElementById('btn-reset-wall').style.display = 'inline-flex';
    renderWallEditorSwatches(); renderCustomWallsList(); rebuildGeometry();
    showToast(`Selected surface: ${title}`);
  }
  function renderWallEditorSwatches() {
    const isCabCluster = !!state.selectedCabCluster && !state.selectedWallId;
    const isFinish = !!state.selectedFinishKey && !state.selectedWallId && !isCabCluster;
    const wtexBtns = document.querySelectorAll('.wtex-btn');
    if (wtexBtns.length && wtexBtns[0].parentElement && wtexBtns[0].parentElement.parentElement) {
      wtexBtns[0].parentElement.parentElement.style.display = (isFinish || isCabCluster) ? 'none' : '';
    }
    let curCol = state.finishes.wallPaint, curTex = 'drywall', palette = SW_WALL_SWATCHES;
    if (isCabCluster) {
      const cl = state.selectedCabCluster;
      const ov = state.cabinetOverrides[cl.id];
      const defHex = cl.defaultKey ? (state.finishes[cl.defaultKey] || state.finishes.cabinets) : state.finishes.cabinets;
      curCol = (ov && ov.color) ? ov.color : defHex;
      palette = [...CABINET_SWATCHES, ...SW_WALL_SWATCHES.slice(0, 6)];
    } else if (isFinish) {
      curCol = state.finishes[state.selectedFinishKey] || '#cccccc';
      const grp = ALL_SURFACE_GROUPS.find(g => g.key === state.selectedFinishKey);
      palette = grp ? [...grp.items, ...SW_WALL_SWATCHES.slice(0, 6)] : SW_WALL_SWATCHES;
    } else {
      const ov = state.wallOverrides[state.selectedWallId] || {};
      curCol = ov.color || state.finishes.wallPaint;
      curTex = ov.tex || 'drywall';
    }
    document.getElementById('wall-custom-color').value = curCol;
    const sw = document.getElementById('wall-swatches'); sw.innerHTML = '';
    for (const s of palette) {
      const b = document.createElement('button');
      b.className = `swatch ${curCol.toLowerCase() === s.hex.toLowerCase() ? 'active' : ''}`;
      b.style.backgroundColor = s.hex; b.title = s.name;
      b.addEventListener('click', () => {
        if (state.selectedCabCluster && !state.selectedWallId) {
          const cl = state.selectedCabCluster;
          state.cabinetOverrides[cl.id] = { color: s.hex, label: cl.label, floor: cl.floor || 'main', defaultKey: cl.defaultKey };
          renderWallEditorSwatches(); renderCustomWallsList(); rebuildGeometry(); savePersisted();
        } else if (state.selectedFinishKey && !state.selectedWallId) {
          state.finishes[state.selectedFinishKey] = s.hex;
          renderWholeHouseWallUI(); renderFinishesUI(); renderWallEditorSwatches(); rebuildGeometry(); savePersisted();
        } else if (state.selectedWallId) {
          upsertSelectedWallOverride({ color: s.hex });
          renderWallEditorSwatches(); rebuildGeometry(); savePersisted();
        }
      });
      sw.appendChild(b);
    }
    wtexBtns.forEach(b => b.classList.toggle('active', b.dataset.wtex === curTex));
  }
  document.getElementById('wall-custom-color').addEventListener('input', (e) => {
    if (state.selectedCabCluster && !state.selectedWallId) {
      const cl = state.selectedCabCluster;
      state.cabinetOverrides[cl.id] = { color: e.target.value, label: cl.label, floor: cl.floor || 'main', defaultKey: cl.defaultKey };
      renderCustomWallsList(); rebuildGeometry(); savePersisted();
    } else if (state.selectedFinishKey && !state.selectedWallId) {
      state.finishes[state.selectedFinishKey] = e.target.value;
      renderWholeHouseWallUI(); renderFinishesUI(); rebuildGeometry(); savePersisted();
    } else if (state.selectedWallId) {
      upsertSelectedWallOverride({ color: e.target.value });
      rebuildGeometry(); savePersisted();
    }
  });
  document.querySelectorAll('.wtex-btn').forEach(b => b.addEventListener('click', () => {
    if (!state.selectedWallId) return;
    upsertSelectedWallOverride({ tex: b.dataset.wtex });
    renderWallEditorSwatches(); rebuildGeometry(); savePersisted();
  }));
  document.getElementById('btn-reset-wall').addEventListener('click', () => {
    if (state.selectedCabCluster && !state.selectedWallId) {
      delete state.cabinetOverrides[state.selectedCabCluster.id];
      renderWallEditorSwatches(); renderCustomWallsList(); rebuildGeometry(); savePersisted();
      showToast(`Reset ${state.selectedCabCluster.label} to default`);
      return;
    }
    if (state.selectedFinishKey && !state.selectedWallId) {
      if (DEFAULT_FINISHES[state.selectedFinishKey]) state.finishes[state.selectedFinishKey] = DEFAULT_FINISHES[state.selectedFinishKey];
      renderWholeHouseWallUI(); renderFinishesUI(); renderWallEditorSwatches(); rebuildGeometry(); savePersisted(); showToast('Surface color reset');
      return;
    }
    if (!state.selectedWallId) return;
    delete state.wallOverrides[state.selectedWallId];
    renderWallEditorSwatches(); renderCustomWallsList(); rebuildGeometry(); savePersisted(); showToast('Wall side reset to house base');
  });

  const FINISH_GROUPS = [
    { key: 'lvpWood', title: 'Main Floor European Oak / LVP', items: [
      { name: 'Shoreline Maple', hex: '#b9966c' }, { name: 'Natural White Oak', hex: '#cbb18b' },
      { name: 'Honey Oak', hex: '#ad8253' }, { name: 'Smoked Walnut', hex: '#6f5540' }, { name: 'Pale Birch', hex: '#d9c8ae' }
    ]},
    { key: 'cabinets', title: 'Perimeter Cabinets (Shaker)', items: [
      { name: 'Maple Smoke', hex: '#6c7378' }, { name: 'Biscotti Maple', hex: '#9d856a' },
      { name: 'Warm White', hex: '#ebe8e1' }, { name: 'Forest Sage', hex: '#57685c' },
      { name: 'Natural Rift Oak', hex: '#b59268' }, { name: 'Matte Charcoal', hex: '#3b3e42' }
    ]},
    { key: 'islandCabinets', title: 'Kitchen Island Base (Two-Tone)', items: [
      { name: 'Deep Smoke', hex: '#596168' }, { name: 'Natural Rift Oak', hex: '#b59268' },
      { name: 'Naval Blue', hex: '#314254' }, { name: 'Evergreen Fog', hex: '#697565' },
      { name: 'Warm White', hex: '#ebe8e1' }, { name: 'Matte Black', hex: '#2e3034' }
    ]},
    { key: 'countertop', title: 'Quartz / Granite Countertops', items: [
      { name: 'Crema Atlantico', hex: '#e2dcd2' }, { name: 'Calacatta White', hex: '#f4f2ee' },
      { name: 'Taj Mahal Quartz', hex: '#dfd3c3' }, { name: 'Charcoal Soapstone', hex: '#484a4d' }
    ]},
    { key: 'carpet', title: 'Bedroom & Flex Carpet', items: [
      { name: 'Caramelo (Spec)', hex: '#c8bfb2' }, { name: 'Ivory Bouclé', hex: '#e0dad0' }, { name: 'Cool Slate', hex: '#b4b7bc' }
    ]},
    { key: 'exteriorBrick', title: 'Exterior Brick & Stone', items: [
      { name: 'Warm Terracotta Brick', hex: '#8b6855' }, { name: 'Whitewashed Brick', hex: '#dcd7ce' },
      { name: 'Charcoal Brick', hex: '#46484c' }, { name: 'Sandstone', hex: '#b8a58e' }
    ]},
  ];
  const ALL_SURFACE_GROUPS = [
    { key: 'wallPaint', title: 'Interior Wall Base Paint', items: SW_WALL_SWATCHES },
    { key: 'exteriorSiding', title: 'Exterior Hardie Siding', items: EXT_SIDING_SWATCHES },
    { key: 'trimPaint', title: 'Trim, Baseboards & Doors', items: TRIM_SWATCHES },
    ...FINISH_GROUPS,
  ];
  function renderFinishesUI() {
    const cont = document.getElementById('finishes-container'); cont.innerHTML = '';
    for (const grp of FINISH_GROUPS) {
      const wrap = document.createElement('div');
      const cur = grp.items.find(i => i.hex.toLowerCase() === (state.finishes[grp.key] || '').toLowerCase());
      wrap.innerHTML = `<div class="sec-head" style="margin-bottom:5px"><span>${grp.title}</span><span class="muted" style="font-weight:500">${cur ? cur.name : ''}</span></div>`;
      const row = document.createElement('div'); row.className = 'swatch-row';
      for (const item of grp.items) {
        const b = document.createElement('button');
        b.className = `swatch ${state.finishes[grp.key] === item.hex ? 'active' : ''}`;
        b.style.backgroundColor = item.hex; b.title = item.name;
        b.addEventListener('click', () => { state.finishes[grp.key] = item.hex; renderWholeHouseWallUI(); renderFinishesUI(); rebuildGeometry(); savePersisted(); });
        row.appendChild(b);
      }
      wrap.appendChild(row); cont.appendChild(wrap);
    }
  }
  renderWholeHouseWallUI();
  renderFinishesUI();

  // ---- BUILDER OPTIONS ----
  const OPTIONS_META = [
    { key: 'flexFrenchDoors',     title: 'Flex Room Double French Doors',  desc: 'Matte-black glass double doors on Foyer entry wall (Plan C signature).' },
    { key: 'garageSideBsmtEntry', title: 'Garage-Side Basement Entrance',  desc: 'Exterior concrete walk-down stairs + full-lite door by garage.' },
    { key: 'fireplaceBumpIn',     title: 'Great Room Fireplace Bump-In',   desc: 'Mercury 36" gas fireplace, 5\' ledgestone surround & mantel.' },
    { key: 'greatRoomBeams',      title: '2-Story Great Room Ceiling Beams',desc: 'Warm wood beams & matte black fan in 18\'-1" Great Room.' },
    { key: 'chefKitchen',         title: 'Chef Kitchen Layout',            desc: '42" shaker uppers, slide-in range & stainless chimney hood.' },
    { key: 'archedHallway',       title: 'Hallway Arched Openings',        desc: 'Arched cased openings at Hallway, Master & Laundry.' },
    { key: 'openLoftRailing',     title: 'Open Black Metal Loft Railing',  desc: 'Replace standard drywall pony wall overlooking Great Room.' },
    { key: 'homeworkStation',     title: 'Loft Homework Station',          desc: 'Built-in upper loft desk & counter.' },
    { key: 'courtyardPadFirepit', title: 'Courtyard 12×12 Pad & Firepit',  desc: 'Concrete courtyard extension pad with round gas firepit.' },
    { key: 'removeHallCloset',    title: 'Open End-of-Hall (No Closet)',   desc: 'Removes coat closet at north end of gallery hall.' },
    { key: 'ghostFutureBasement', title: 'Preview Future Basement Layout', desc: 'Translucent guide walls inside 9\' unfinished basement.' },
  ];
  const optEl = document.getElementById('options-list');
  for (const o of OPTIONS_META) {
    const lbl = document.createElement('label'); lbl.className = 'chk-row';
    lbl.innerHTML = `<input type="checkbox" ${state.options[o.key] ? 'checked' : ''} /><div><div class="chk-title">${o.title}</div><div class="chk-desc">${o.desc}</div></div>`;
    lbl.querySelector('input').addEventListener('change', (e) => {
      state.options[o.key] = e.target.checked; rebuildGeometry(); savePersisted();
      showToast(`${o.title}: ${e.target.checked ? 'On' : 'Off'}`);
    });
    optEl.appendChild(lbl);
  }

  // ---- FURNITURE & DECOR ----
  document.getElementById('furn-floor-select').addEventListener('change', (e) => { state.activeFurnFloor = e.target.value; setLevel(state.activeFurnFloor, false); });
  function populateCatalog(group, containerId) {
    const cont = document.getElementById(containerId);
    for (const cat of CATALOG.filter(c => c.group === group)) {
      const btn = document.createElement('button');
      btn.className = 'btn cat-btn';
      btn.innerHTML = `<span>${cat.label}</span><span class="sub">${cat.w}' × ${cat.d}'</span>`;
      btn.addEventListener('click', () => {
        const fl = state.camMode === 'walk' ? currentWalkFloor() : state.activeFurnFloor;
        const rawX = state.camMode === 'walk' ? (cam.wx + Math.sin(cam.wYaw) * 5.0) : cam.tx;
        const rawZ = state.camMode === 'walk' ? (cam.wz + Math.cos(cam.wYaw) * 5.0) : cam.tz;
        const cx = Math.max(2, Math.min(42, Math.round(rawX * 2) / 2));
        const cz = Math.max(6, Math.min(82, Math.round(rawZ * 2) / 2));
        const item = { id: nextFurnId++, floor: fl, type: cat.type, x: cx, z: cz, rot: 0, scale: 1, color: cat.defaultColor };
        state.furniture.push(item); state.showFurniture = true;
        selectFurniture(item.id); syncControls(); rebuildGeometry(); savePersisted();
        showToast(`Placed ${cat.label} — drag in 3D to position, R to rotate`);
      });
      cont.appendChild(btn);
    }
  }
  populateCatalog('decor', 'decor-catalog');
  populateCatalog('furn', 'furn-catalog');

  function updateFurnTransformLive(f) {
    const grp = furnMeshes.find(m => m.userData.furnId === f.id);
    if (!grp) return false;
    grp.position.x = f.x;
    grp.position.z = f.z;
    grp.rotation.y = -(f.rot || 0) * Math.PI / 180;
    grp.scale.setScalar(f.scale || 1);
    return true;
  }

  function selectFurniture(id) {
    state.selectedFurnId = id; if (id) state.selectedWallId = null;
    updateSelectedFurnUI(); rebuildGeometry(); if (id) setTab('decor');
  }
  function updateSelectedFurnUI() {
    const box = document.getElementById('sel-furn-box');
    const f = state.furniture.find(i => i.id === state.selectedFurnId);
    if (!f) { box.style.display = 'none'; return; }
    box.style.display = 'flex';
    const cat = CATALOG.find(c => c.type === f.type) || CATALOG[0];
    const deg = ((Math.round(f.rot || 0) % 360) + 360) % 360;
    const sc = f.scale || 1;
    const pct = Math.round(sc * 100);
    document.getElementById('sel-furn-title').textContent = `${cat.label} (${f.floor})`;
    document.getElementById('sel-furn-pos').textContent = `X: ${f.x.toFixed(1)}'  Z: ${f.z.toFixed(1)}'  •  ${deg}°  •  ${pct}%`;
    const rotSlider = document.getElementById('slider-furn-rot');
    if (rotSlider) rotSlider.value = String(deg);
    const rotVal = document.getElementById('furn-rot-val');
    if (rotVal) rotVal.textContent = `${deg}°`;
    const scaleSlider = document.getElementById('slider-furn-scale');
    if (scaleSlider) scaleSlider.value = String(sc);
    const scaleVal = document.getElementById('furn-scale-val');
    if (scaleVal) scaleVal.textContent = `${pct}%`;

    const sw = document.getElementById('sel-furn-colors');
    if (sw.dataset.furnId !== String(f.id) || sw.dataset.furnColor !== f.color) {
      sw.dataset.furnId = String(f.id);
      sw.dataset.furnColor = f.color;
      sw.innerHTML = '';
      for (const hex of ITEM_SWATCHES) {
        const b = document.createElement('button');
        b.className = `swatch ${f.color === hex ? 'active' : ''}`;
        b.style.width = '22px'; b.style.height = '22px'; b.style.backgroundColor = hex;
        b.addEventListener('click', () => { f.color = hex; rebuildGeometry(); updateSelectedFurnUI(); savePersisted(); });
        sw.appendChild(b);
      }
    }
  }
  function rotateSelectedFurniture(deg) {
    const f = state.furniture.find(i => i.id === state.selectedFurnId); if (!f) return;
    f.rot = (((f.rot || 0) + deg) % 360 + 360) % 360;
    if (!updateFurnTransformLive(f)) rebuildGeometry();
    updateSelectedFurnUI(); savePersisted();
  }
  function nudgeSelectedFurniture(dx, dz) {
    const f = state.furniture.find(i => i.id === state.selectedFurnId); if (!f) return;
    f.x = Math.round(Math.max(-6, Math.min(48, f.x + dx)) * 4) / 4;
    f.z = Math.round(Math.max(-4, Math.min(86, f.z + dz)) * 4) / 4;
    if (!updateFurnTransformLive(f)) rebuildGeometry();
    updateSelectedFurnUI(); savePersisted();
  }
  function deleteSelectedFurniture() {
    state.furniture = state.furniture.filter(i => i.id !== state.selectedFurnId);
    state.selectedFurnId = null; updateSelectedFurnUI(); rebuildGeometry(); savePersisted();
  }
  document.getElementById('btn-deselect-furn').addEventListener('click', () => selectFurniture(null));
  document.getElementById('btn-rot-l90').addEventListener('click', () => rotateSelectedFurniture(-90));
  document.getElementById('btn-rot-l').addEventListener('click', () => rotateSelectedFurniture(-15));
  document.getElementById('btn-rot-r').addEventListener('click', () => rotateSelectedFurniture(15));
  document.getElementById('btn-rot-r90').addEventListener('click', () => rotateSelectedFurniture(90));
  document.getElementById('slider-furn-rot').addEventListener('input', (e) => {
    const f = state.furniture.find(i => i.id === state.selectedFurnId); if (!f) return;
    f.rot = parseFloat(e.target.value) || 0;
    if (!updateFurnTransformLive(f)) rebuildGeometry();
    updateSelectedFurnUI();
  });
  document.getElementById('slider-furn-rot').addEventListener('change', () => savePersisted());
  document.getElementById('slider-furn-scale').addEventListener('input', (e) => {
    const f = state.furniture.find(i => i.id === state.selectedFurnId); if (!f) return;
    f.scale = parseFloat(e.target.value) || 1;
    if (!updateFurnTransformLive(f)) rebuildGeometry();
    updateSelectedFurnUI();
  });
  document.getElementById('slider-furn-scale').addEventListener('change', () => savePersisted());
  document.getElementById('btn-nudge-w').addEventListener('click', () => nudgeSelectedFurniture(-0.5, 0));
  document.getElementById('btn-nudge-e').addEventListener('click', () => nudgeSelectedFurniture(0.5, 0));
  document.getElementById('btn-nudge-n').addEventListener('click', () => nudgeSelectedFurniture(0, -0.5));
  document.getElementById('btn-nudge-s').addEventListener('click', () => nudgeSelectedFurniture(0, 0.5));
  document.getElementById('btn-del-furn').addEventListener('click', deleteSelectedFurniture);
  document.getElementById('btn-dup-furn').addEventListener('click', () => {
    const f = state.furniture.find(i => i.id === state.selectedFurnId); if (!f) return;
    const cp = { ...f, id: nextFurnId++, x: f.x + 2, z: f.z + 2 };
    state.furniture.push(cp); selectFurniture(cp.id); savePersisted();
  });
  document.getElementById('btn-stage-default').addEventListener('click', () => {
    state.furniture = getDefaultFurniture(); state.selectedFurnId = null;
    updateSelectedFurnUI(); rebuildGeometry(); savePersisted(); showToast('Restored staged layout');
  });
  document.getElementById('btn-clear-furn').addEventListener('click', () => {
    state.furniture = []; state.selectedFurnId = null;
    updateSelectedFurnUI(); rebuildGeometry(); savePersisted(); showToast('Cleared furniture & decor');
  });

  // ---- REDLINE & COMMENT BOX MARKUP (WITH OPEN / ADDRESSED TRACKING & FILTERING) ----
  function syncAddrBtn(btnId, isAddressed) {
    const b = document.getElementById(btnId); if (!b) return;
    b.textContent = isAddressed ? '↺ Reopen' : '✓ Mark Addressed';
    b.style.borderColor = isAddressed ? '#d97706' : '#16a34a';
    b.style.color = isAddressed ? '#d97706' : '#16a34a';
  }
  function selectRedline(id) {
    state.selectedRedlineId = id; state.selectedPinId = null;
    document.getElementById('pin-editor-box').style.display = 'none';
    const idx = state.redlines.findIndex(r => r.id === id);
    const box = document.getElementById('redline-editor-box');
    if (idx < 0) { box.style.display = 'none'; rebuildGeometry(); return; }
    const rl = state.redlines[idx], len = redlinePathLength(rl);
    const rmTxt = rl.roomFrom === rl.roomTo ? rl.roomFrom : `${rl.roomFrom} → ${rl.roomTo}`;
    setTab('pins'); box.style.display = 'flex';
    document.getElementById('rl-ed-title').textContent = `${rl.addressed ? '✓ ' : ''}Redline R${idx + 1} (${fmtFtIn(len)})`;
    document.getElementById('rl-ed-loc').textContent = `${rl.floor.toUpperCase()} • ${rmTxt}${rl.addressed ? ' • ADDRESSED' : ' • OPEN'}`;
    document.getElementById('rl-ed-note').value = rl.note || '';
    syncAddrBtn('btn-rl-toggle-addr', !!rl.addressed);
    document.getElementById('rl-ed-note').focus();
    rebuildGeometry();
  }
  function selectPin(id) {
    state.selectedPinId = id; state.selectedRedlineId = null;
    document.getElementById('redline-editor-box').style.display = 'none';
    const idx = state.pins.findIndex(p => p.id === id);
    const box = document.getElementById('pin-editor-box');
    if (idx < 0) { box.style.display = 'none'; return; }
    const pin = state.pins[idx];
    setTab('pins'); box.style.display = 'flex';
    document.getElementById('pin-ed-title').textContent = `${pin.addressed ? '✓ ' : ''}Comment C${idx + 1}`;
    document.getElementById('pin-ed-loc').textContent = `${pin.floor.toUpperCase()} • ${pin.targetLabel} • (${pin.x}', ${pin.y}', ${pin.z}')${pin.addressed ? ' • ADDRESSED' : ' • OPEN'}`;
    document.getElementById('pin-ed-note').value = pin.note || '';
    syncAddrBtn('btn-pin-toggle-addr', !!pin.addressed);
    document.getElementById('pin-ed-note').focus();
  }
  function renderPinsList() {
    const rlList = document.getElementById('redlines-list'), cmList = document.getElementById('pins-list');
    const visRls = state.redlines.map((rl, i) => ({ rl, i })).filter(({ rl }) => passesMarkupFilter(rl));
    const visPins = state.pins.map((p, i) => ({ p, i })).filter(({ p }) => passesMarkupFilter(p));
    const openTot = state.pins.filter(p => !p.addressed).length + state.redlines.filter(r => !r.addressed).length;
    const addrTot = state.pins.filter(p => p.addressed).length + state.redlines.filter(r => r.addressed).length;
    const statsEl = document.getElementById('markup-filter-stats');
    if (statsEl) statsEl.textContent = `${openTot} open • ${addrTot} done`;
    document.getElementById('rl-count-lbl').textContent = `${visRls.length}/${state.redlines.length}`;
    document.getElementById('cm-count-lbl').textContent = `${visPins.length}/${state.pins.length}`;
    rlList.innerHTML = ''; cmList.innerHTML = '';

    if (!visRls.length) {
      rlList.innerHTML = `<div class="muted" style="text-align:center;padding:8px">${state.redlines.length ? 'No redlines match current filter.' : 'No redlines yet. Click "+ Draw Redline" and drag to draw.'}</div>`;
    } else visRls.forEach(({ rl, i }) => {
      const len = redlinePathLength(rl);
      const rmTxt = rl.roomFrom === rl.roomTo ? rl.roomFrom : `${rl.roomFrom} → ${rl.roomTo}`;
      const who = (rl.author && rl.author !== 'Guest') ? ` • ${rl.author}` : '';
      const d = document.createElement('div'); d.className = 'pin-item' + (rl.addressed ? ' addressed' : '');
      d.innerHTML = `<div style="display:flex;align-items:center;gap:6px;cursor:pointer"><span class="pin-badge ${rl.addressed ? 'addressed' : 'red'}">${rl.addressed ? '✓' : ''}R${i+1}</span><div style="min-width:0;flex:1"><div class="chk-title">${escHtml(rmTxt)} • ${fmtFtIn(len)}</div><div class="mono muted">${escHtml(rl.floor + who)}${rl.addressed ? ' • addressed' : ''}</div></div><button class="btn seg js-addr-btn" style="padding:2px 6px;font-size:10.5px" title="${rl.addressed ? 'Reopen' : 'Mark Addressed'}">${rl.addressed ? '↺' : '✓'}</button></div><div class="muted" style="padding-left:31px">${escHtml(rl.note || '(click to add note)')}</div>`;
      d.querySelector('.js-addr-btn').addEventListener('click', (ev) => {
        ev.stopPropagation();
        rl.addressed = !rl.addressed;
        rebuildGeometry(); syncPinMarkersDOM(); renderPinsList();
        if (state.selectedRedlineId === rl.id) selectRedline(rl.id);
        savePersisted(false); if (fbSync) fbSync.upsertRedline(rl);
        showToast(rl.addressed ? `Marked R${i+1} addressed` : `Reopened R${i+1}`);
      });
      d.addEventListener('click', () => {
        const [mx, my, mz] = redlineMidpoint(rl);
        setLevel(rl.floor, true); jumpCamera(mx, my + 2, mz, 0.55, 0.72, 34); selectRedline(rl.id);
      });
      rlList.appendChild(d);
    });

    if (!visPins.length) {
      cmList.innerHTML = `<div class="muted" style="text-align:center;padding:8px">${state.pins.length ? 'No comments match current filter.' : 'No comments yet. Click "+ Comment Box" to drop one on any object.'}</div>`;
    } else visPins.forEach(({ p, i }) => {
      const who = (p.author && p.author !== 'Guest') ? ` • ${p.author}` : '';
      const d = document.createElement('div'); d.className = 'pin-item' + (p.addressed ? ' addressed' : '');
      d.innerHTML = `<div style="display:flex;align-items:center;gap:6px;cursor:pointer"><span class="pin-badge ${p.addressed ? 'addressed' : ''}">${p.addressed ? '✓' : ''}C${i+1}</span><div style="min-width:0;flex:1"><div class="chk-title">${escHtml(p.targetLabel)}</div><div class="mono muted">${escHtml(p.floor + who)} • X:${p.x}' Y:${p.y}' Z:${p.z}'${p.addressed ? ' • addressed' : ''}</div></div><button class="btn seg js-addr-btn" style="padding:2px 6px;font-size:10.5px" title="${p.addressed ? 'Reopen' : 'Mark Addressed'}">${p.addressed ? '↺' : '✓'}</button></div><div class="muted" style="padding-left:31px">${escHtml(p.note || '(click to add comment)')}</div>`;
      d.querySelector('.js-addr-btn').addEventListener('click', (ev) => {
        ev.stopPropagation();
        p.addressed = !p.addressed;
        rebuildGeometry(); syncPinMarkersDOM(); renderPinsList();
        if (state.selectedPinId === p.id) selectPin(p.id);
        savePersisted(false); if (fbSync) fbSync.upsertPin(p);
        showToast(p.addressed ? `Marked C${i+1} addressed` : `Reopened C${i+1}`);
      });
      d.addEventListener('click', () => { setLevel(p.floor, true); jumpCamera(p.x, p.y, p.z, 0.55, 0.6, 30); selectPin(p.id); });
      cmList.appendChild(d);
    });
  }
  document.querySelectorAll('.mfilter-btn').forEach(b => b.addEventListener('click', () => {
    state.markupFilter = b.dataset.mfilter;
    document.querySelectorAll('.mfilter-btn').forEach(x => x.classList.toggle('active', x === b));
    rebuildGeometry(); syncPinMarkersDOM(); renderPinsList();
  }));
  document.getElementById('btn-rl-save').addEventListener('click', () => {
    const rl = state.redlines.find(x => x.id === state.selectedRedlineId); if (!rl) return;
    rl.note = document.getElementById('rl-ed-note').value.trim();
    syncPinMarkersDOM(); renderPinsList(); savePersisted(false);
    if (fbSync) fbSync.upsertRedline(rl);
    showToast('Saved redline note');
  });
  document.getElementById('btn-rl-toggle-addr').addEventListener('click', () => {
    const rl = state.redlines.find(x => x.id === state.selectedRedlineId); if (!rl) return;
    rl.addressed = !rl.addressed;
    rebuildGeometry(); syncPinMarkersDOM(); renderPinsList(); selectRedline(rl.id); savePersisted(false);
    if (fbSync) fbSync.upsertRedline(rl);
    showToast(rl.addressed ? 'Marked redline as Addressed ✓' : 'Reopened redline');
  });
  document.getElementById('btn-rl-del').addEventListener('click', () => {
    const rl = state.redlines.find(x => x.id === state.selectedRedlineId);
    state.redlines = state.redlines.filter(x => x.id !== state.selectedRedlineId);
    state.selectedRedlineId = null; document.getElementById('redline-editor-box').style.display = 'none';
    rebuildGeometry(); syncPinMarkersDOM(); renderPinsList(); savePersisted(false);
    if (fbSync && rl) fbSync.deleteRedline(rl);
    showToast('Deleted redline');
  });
  document.getElementById('btn-pin-save').addEventListener('click', () => {
    const p = state.pins.find(x => x.id === state.selectedPinId); if (!p) return;
    p.note = document.getElementById('pin-ed-note').value.trim();
    syncPinMarkersDOM(); renderPinsList(); savePersisted(false);
    if (fbSync) fbSync.upsertPin(p);
    showToast('Saved comment');
  });
  document.getElementById('btn-pin-toggle-addr').addEventListener('click', () => {
    const p = state.pins.find(x => x.id === state.selectedPinId); if (!p) return;
    p.addressed = !p.addressed;
    rebuildGeometry(); syncPinMarkersDOM(); renderPinsList(); selectPin(p.id); savePersisted(false);
    if (fbSync) fbSync.upsertPin(p);
    showToast(p.addressed ? 'Marked comment as Addressed ✓' : 'Reopened comment');
  });
  document.getElementById('btn-pin-del').addEventListener('click', () => {
    const p = state.pins.find(x => x.id === state.selectedPinId);
    state.pins = state.pins.filter(x => x.id !== state.selectedPinId);
    state.selectedPinId = null; document.getElementById('pin-editor-box').style.display = 'none';
    rebuildGeometry(); syncPinMarkersDOM(); renderPinsList(); savePersisted(false);
    if (fbSync && p) fbSync.deletePin(p);
    showToast('Deleted comment');
  });
  document.getElementById('chk-show-markups').addEventListener('change', (e) => { state.showMarkups = e.target.checked; rebuildGeometry(); });
  document.getElementById('chk-redline-ribbon').addEventListener('change', (e) => { state.redlineRibbon = e.target.checked; rebuildGeometry(); });
  document.getElementById('chk-expand-comments').addEventListener('change', (e) => { state.expandComments = e.target.checked; syncPinMarkersDOM(); });
  document.getElementById('btn-clear-markups').addEventListener('click', () => {
    state.redlines = []; state.pins = []; state.selectedRedlineId = null; state.selectedPinId = null;
    document.getElementById('redline-editor-box').style.display = 'none';
    document.getElementById('pin-editor-box').style.display = 'none';
    rebuildGeometry(); syncPinMarkersDOM(); renderPinsList(); savePersisted(false);
    if (fbSync) fbSync.clearAllMarkups();
    showToast('Cleared markups');
  });

  function copyTextRobust(text, successMsg, fallbackPrompt) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast(successMsg)).catch(() => prompt(fallbackPrompt, text));
    } else prompt(fallbackPrompt, text);
  }
  document.getElementById('btn-copy-pins').addEventListener('click', () => {
    const visRls = state.redlines.map((rl, i) => ({ rl, i })).filter(({ rl }) => passesMarkupFilter(rl));
    const visPins = state.pins.map((p, i) => ({ p, i })).filter(({ p }) => passesMarkupFilter(p));
    if (!visPins.length && !visRls.length) { showToast('No matching redlines or comments to copy'); return; }
    const lines = [`### Kimber Elevation C — Redlines & Comments (Filter: ${state.markupFilter.toUpperCase()})`];
    if (visRls.length) {
      lines.push('\n**Redlines:**');
      visRls.forEach(({ rl, i }) => {
        const len = redlinePathLength(rl);
        const rmTxt = rl.roomFrom === rl.roomTo ? rl.roomFrom : `${rl.roomFrom} -> ${rl.roomTo}`;
        const who = (rl.author && rl.author !== 'Guest') ? ` | By: ${rl.author}` : '';
        lines.push(`- **R${i+1}** [${rl.addressed ? 'ADDRESSED' : 'OPEN'}${who} | ${rl.floor.toUpperCase()} | ${rmTxt} | Length: ${fmtFtIn(len)}]: ${rl.note || '(see red line)'}`);
      });
    }
    if (visPins.length) {
      lines.push('\n**Comment Boxes:**');
      visPins.forEach(({ p, i }) => {
        const who = (p.author && p.author !== 'Guest') ? ` | By: ${p.author}` : '';
        lines.push(`- **C${i+1}** [${p.addressed ? 'ADDRESSED' : 'OPEN'}${who} | ${p.floor.toUpperCase()} | ${p.targetLabel}${p.wallId ? ' | Wall: '+p.wallId : ''} | X=${p.x}', Y=${p.y}', Z=${p.z}']: ${p.note || '(comment needed)'}`);
      });
    }
    copyTextRobust(lines.join('\n'), 'Copied Redlines & Comments! Paste in Antigravity chat', 'Copy markup summary:');
  });
  document.getElementById('btn-copy-share-link').addEventListener('click', () => {
    const payload = { options: state.options, finishes: state.finishes, wallOverrides: state.wallOverrides, cabinetOverrides: state.cabinetOverrides, openDoors: state.openDoors, pins: state.pins, redlines: state.redlines };
    const bytes = new TextEncoder().encode(JSON.stringify(payload));
    let bin = ''; for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    const b64 = btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    const isHttp = location.protocol === 'http:' || location.protocol === 'https:';
    const base = isHttp ? `${location.origin}${location.pathname}` : 'https://jaymart1983.github.io/kimber-c-3d-studio/';
    copyTextRobust(`${base}#share=${b64}`, 'Copied Share Link with all markups & finishes!', 'Copy Share Link:');
  });

  // ---- FIREBASE REAL-TIME MULTI-USER SYNC + MERGE SHARE LINK ----
  const fbStatusPill = document.getElementById('fb-status-pill');
  const inputAuthor = document.getElementById('input-author-name');
  const inputFbUrl = document.getElementById('input-fb-url');
  let hasSyncedMarkupsOnce = false;

  if (inputAuthor) {
    inputAuthor.value = getSavedAuthorName();
    inputAuthor.addEventListener('input', () => setSavedAuthorName(inputAuthor.value));
  }

  function updateFbStatusUI(status, text) {
    if (!fbStatusPill) return;
    if (status === 'live') {
      fbStatusPill.textContent = '● Live';
      fbStatusPill.style.background = 'rgba(22,163,74,.18)';
      fbStatusPill.style.color = '#16a34a';
    } else if (status === 'connecting') {
      fbStatusPill.textContent = '● Connecting...';
      fbStatusPill.style.background = 'rgba(217,119,6,.18)';
      fbStatusPill.style.color = '#d97706';
    } else if (status === 'error') {
      fbStatusPill.textContent = '● Sync Error';
      fbStatusPill.style.background = 'rgba(220,38,38,.18)';
      fbStatusPill.style.color = '#dc2626';
    } else {
      fbStatusPill.textContent = '● Local';
      fbStatusPill.style.background = 'var(--surface2)';
      fbStatusPill.style.color = 'var(--muted)';
    }
    fbStatusPill.title = text || '';
  }

  fbSync = new FirebaseRoomSync(
    ({ pins, redlines, design, hasRemotePins, hasRemoteRedlines }) => {
      applyingRemoteState = true;
      try {
        if (hasRemotePins || hasSyncedMarkupsOnce) {
          state.pins = pins;
          nextPinId = state.pins.reduce((m, p) => Math.max(m, p.id || 0), 0) + 1;
        }
        if (hasRemoteRedlines || hasSyncedMarkupsOnce) {
          state.redlines = redlines;
          nextRedlineId = state.redlines.reduce((m, r) => Math.max(m, r.id || 0), 0) + 1;
        }
        hasSyncedMarkupsOnce = true;
        if (design) {
          if (design.options) Object.assign(state.options, design.options);
          if (design.finishes) Object.assign(state.finishes, design.finishes);
          if (design.wallOverrides) state.wallOverrides = design.wallOverrides;
          if (design.cabinetOverrides) state.cabinetOverrides = design.cabinetOverrides;
          if (design.openDoors) Object.assign(state.openDoors, design.openDoors);
          if (Array.isArray(design.furniture)) {
            state.furniture = design.furniture;
            migrateDefaultFurniture(false);
            nextFurnId = state.furniture.reduce((m, f) => Math.max(m, f.id || 0), 0) + 1;
          }
          renderWholeHouseWallUI();
          renderCustomWallsList();
          renderFinishesUI();
          if (state.selectedWallId || state.selectedFinishKey || state.selectedCabCluster) renderWallEditorSwatches();
          updateSelectedFurnUI();
          syncControls();
        }
        rebuildGeometry();
        syncPinMarkersDOM();
        renderPinsList();
        savePersisted(false);
      } finally {
        applyingRemoteState = false;
      }
    },
    (status, text) => updateFbStatusUI(status, text)
  );

  async function connectFirebaseRoom(rawUrl, roomName = 'kimber-c') {
    const cleanUrl = extractFirebaseDbUrl(rawUrl);
    if (!cleanUrl) {
      showToast('Paste a valid Firebase RTDB URL (https://...firebaseio.com)');
      return false;
    }
    saveFirebaseDbUrl(cleanUrl);
    if (inputFbUrl) inputFbUrl.value = cleanUrl;
    hasSyncedMarkupsOnce = false;
    const ok = await fbSync.connect(cleanUrl, roomName);
    if (ok) {
      await fbSync.seedLocalMarkups(state.pins, state.redlines);
      showToast(`Live Sync connected! Share the Live Link with your wife.`);
    } else {
      showToast('Firebase connection failed — ensure Realtime Database Test Mode is enabled');
    }
    return ok;
  }

  document.getElementById('btn-fb-connect').addEventListener('click', () => {
    const val = (inputFbUrl ? inputFbUrl.value : '').trim();
    if (!val && fbSync.isActive()) {
      fbSync.disconnect();
      saveFirebaseDbUrl('');
      showToast('Disconnected from Firebase Live Sync');
      return;
    }
    const { room } = resolveSyncConfig();
    connectFirebaseRoom(val, room);
  });

  document.getElementById('btn-copy-live-link').addEventListener('click', () => {
    if (!fbSync || !fbSync.isActive()) {
      showToast('Connect your Firebase RTDB URL first, then copy the Live Link!');
      if (inputFbUrl) inputFbUrl.focus();
      return;
    }
    copyTextRobust(fbSync.getShareRoomUrl(), 'Copied Multi-User Live Link! Send this to your wife.', 'Copy Live Sync Link:');
  });

  document.getElementById('btn-merge-share').addEventListener('click', () => {
    const raw = prompt('Paste a Share Link (#share=...) from another person to merge their comments & redlines into yours:');
    if (!raw) return;
    try {
      const m = raw.match(/#share=([A-Za-z0-9_-]+)/);
      if (!m) { showToast('No #share= data found in that link'); return; }
      const b64 = m[1].replace(/-/g, '+').replace(/_/g, '/');
      const bin = atob(b64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      const d = JSON.parse(new TextDecoder().decode(bytes));
      let addedPins = 0, addedRls = 0;
      for (const p of (d.pins || [])) {
        const dup = state.pins.some(ep => (ep.uid && p.uid && ep.uid === p.uid) || (ep.floor === p.floor && Math.hypot(ep.x - p.x, ep.z - p.z) < 0.6 && (ep.note || '') === (p.note || '')));
        if (!dup) {
          const np = { ...p, id: nextPinId++, uid: p.uid || `p_${Date.now()}_${Math.random().toString(36).slice(2, 6)}` };
          state.pins.push(np);
          if (fbSync && fbSync.isActive()) fbSync.upsertPin(np);
          addedPins++;
        }
      }
      for (const r of (d.redlines || [])) {
        const dup = state.redlines.some(er => (er.uid && r.uid && er.uid === r.uid) || (er.floor === r.floor && Math.hypot((er.x1 || 0) - (r.x1 || 0), (er.z1 || 0) - (r.z1 || 0)) < 0.6 && (er.note || '') === (r.note || '')));
        if (!dup) {
          const nr = { ...r, id: nextRedlineId++, uid: r.uid || `r_${Date.now()}_${Math.random().toString(36).slice(2, 6)}` };
          state.redlines.push(nr);
          if (fbSync && fbSync.isActive()) fbSync.upsertRedline(nr);
          addedRls++;
        }
      }
      rebuildGeometry(); syncPinMarkersDOM(); renderPinsList(); savePersisted(false);
      showToast(`Merged ${addedPins} new comment(s) & ${addedRls} new redline(s)!`);
    } catch {
      showToast('Could not decode that Share Link');
    }
  });

  // ---- EXPORTS: REAL BINARY PBR .GLB (TWINMOTION / BLENDER / UE5!), PNG, JSON ----
  function exportTwinmotionGLB(returnArrayBuffer = false) {
    return new Promise((resolve, reject) => {
      showToast('Building PBR .GLB for Twinmotion (meters)...');
      const expBuilt = buildKimberScene(state, mats, { forExport: true });
      // Convert exact feet -> meters (1 ft = 0.3048 m, glTF/Twinmotion/Unreal Engine 5 real-world standard!)
      expBuilt.root.scale.setScalar(0.3048);
      expBuilt.root.updateMatrixWorld(true);
      const exporter = new GLTFExporter();
      exporter.parse(
        expBuilt.root,
        (result) => {
          if (returnArrayBuffer) { resolve(result); return; }
          const blob = new Blob([result], { type: 'model/gltf-binary' });
          const a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = 'Kimber_Elevation_C_Twinmotion.glb';
          a.click();
          showToast('Exported Kimber_Elevation_C_Twinmotion.glb (PBR, real-world meters)!');
          resolve(result);
        },
        (err) => { showToast('GLB export error'); reject(err); },
        { binary: true, onlyVisible: true }
      );
    });
  }
  document.getElementById('btn-export-glb').addEventListener('click', () => exportTwinmotionGLB(false));
  // Expose for automated CLI GLB generation into Google Drive!
  window.__exportKimberGLB = () => exportTwinmotionGLB(true);
  window.__kimberDebug = { setCamMode, setLevel, toggleMinimap, toggleDoor, state, cam, fbSync };

  document.getElementById('btn-snapshot').addEventListener('click', () => {
    renderer.render(scene, activeCam);
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = `kimber-c-pbr-${state.camMode}-${state.level}.png`;
    a.click();
    showToast('Saved PBR PNG snapshot');
  });

  document.getElementById('btn-save-json').addEventListener('click', () => {
    const data = JSON.stringify({
      options: state.options, finishes: state.finishes, wallOverrides: state.wallOverrides, cabinetOverrides: state.cabinetOverrides,
      openDoors: state.openDoors, furniture: state.furniture, pins: state.pins, redlines: state.redlines
    }, null, 2);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' }));
    a.download = 'kimber-c-design.json'; a.click();
    showToast('Exported Kimber C design JSON');
  });
  document.getElementById('input-import-json').addEventListener('change', (e) => {
    const file = e.target.files[0]; if (!file) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        applyDesignPayload(JSON.parse(r.result));
        renderWholeHouseWallUI(); renderCustomWallsList(); renderFinishesUI(); syncPinMarkersDOM(); renderPinsList(); rebuildGeometry(); savePersisted();
        showToast('Imported Kimber C design!');
      } catch { showToast('Invalid JSON file'); }
    };
    r.readAsText(file);
  });

  // Init
  syncControls();
  syncPinMarkersDOM();
  renderPinsList();
  rebuildGeometry();
  renderCustomWallsList();
  updateSunLighting();
  // Auto-connect Firebase Multi-User Live Sync if configured (baked, saved, or in ?db= URL param)
  const syncCfg = resolveSyncConfig();
  if (syncCfg.dbUrl) {
    if (inputFbUrl) inputFbUrl.value = syncCfg.dbUrl;
    connectFirebaseRoom(syncCfg.dbUrl, syncCfg.room);
  }
  requestAnimationFrame(render);
})();
