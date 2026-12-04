import * as THREE from 'three';
import { buildExteriorShrub, buildFurnitureItem } from './furnitureBuilder.js?v=10';

export const Y_BSMT = -10.0, H_BSMT = 9.0;
export const Y_MAIN = 0.0,   H_MAIN = 9.0;
export const Y_SEC  = 10.0,  H_SEC  = 8.0;
export const H_GREAT = 18.08;

export const ROOMS = [
  { id: 'flex', level: 'main', name: 'Flex Room', dims: "11'-0\" × 11'-0\"", ceil: "9'-0\"", sqft: 121,
    x1: 7.2, z1: 68.8, x2: 18.2, z2: 79.8, note: 'Kimber C Foyer entrance (separated from kitchen) with front brick bay windows.' },
  { id: 'foyer', level: 'main', name: 'Foyer', dims: "7'-0\" × 10'-6\"", ceil: "9'-0\"", sqft: 74,
    x1: 18.2, z1: 68.8, x2: 25.8, z2: 79.8, note: 'Recessed entry from Covered Porch opening into Flex Room & Dining.' },
  { id: 'porch', level: 'main', name: 'Covered Porch', dims: "15'-0\" × 9'-0\"", ceil: "9'-0\"", sqft: 135,
    x1: 25.8, z1: 68.8, x2: 41.0, z2: 77.8, note: 'Front Craftsman porch with 3 bracketed white columns & shed roof.' },
  { id: 'kitchen', level: 'main', name: 'Kitchen', dims: "10'-5\" × 17'-3\"", ceil: "9'-0\"", sqft: 180,
    x1: 0.5, z1: 50.8, x2: 11.2, z2: 68.8, note: '3\'-4"×7\'-2" shaker island w/ sink & pendants, counter-depth fridge wall, Chef layout option.' },
  { id: 'pantry', level: 'main', name: "Butler's Pantry", dims: "6'-8\" × 8'-10\"", ceil: "9'-0\"", sqft: 59,
    x1: 0.5, z1: 68.8, x2: 7.2, z2: 77.8, note: 'Model-home Butler\'s Pantry w/ built-in wall oven, prep sink, drawer banks & tall double cabinet.' },
  { id: 'dining', level: 'main', name: 'Dining', dims: "14'-11\" × 14'-7\"", ceil: "9'-0\"", sqft: 218,
    x1: 11.2, z1: 50.8, x2: 25.8, z2: 68.8, note: 'Open dining bridging Kitchen, Foyer, Covered Patio, and Great Room.' },
  { id: 'great', level: 'main', name: 'Great Room', dims: "15'-0\" × 18'-0\"", ceil: "18'-1\" (2-Story)", sqft: 270,
    x1: 25.8, z1: 50.8, x2: 40.8, z2: 68.8, note: 'Two-story 18\'-1" volume with ceiling beams, Loft overlook & gas fireplace bump-in.' },
  { id: 'patio', level: 'main', name: 'Covered Patio', dims: "17'-7\" × 7'-11\"", ceil: "9'-0\"", sqft: 139,
    x1: 23.2, z1: 43.0, x2: 40.8, z2: 50.8, note: 'Sheltered patio opening onto the private courtyard & 12×12 firepit pad.' },
  { id: 'owner', level: 'main', name: "Owner's Suite", dims: "17'-5\" × 14'-8\"", ceil: "9'-0\"", sqft: 255,
    x1: 0.5, z1: 23.0, x2: 18.0, z2: 37.8, note: 'Main-level primary bedroom suite with WIC & luxury bath.' },
  { id: 'wic', level: 'main', name: "Owner's W.I.C.", dims: "11'-9\" × 8'-6\"", ceil: "9'-0\"", sqft: 100,
    x1: 0.5, z1: 38.0, x2: 12.4, z2: 46.6, note: 'Walk-in closet off Owner’s Suite.' },
  { id: 'ownerbath', level: 'main', name: "Owner's Bath", dims: "12'-8\" × 15'-3\"", ceil: "9'-0\"", sqft: 193,
    x1: 0.5, z1: 7.4, x2: 13.2, z2: 22.8, note: 'Freestanding oval tub, tiled walk-in shower, double vanity, WC & linen.' },
  { id: 'pwdr', level: 'main', name: 'Powder', dims: "5'-3\" × 5'-3\"", ceil: "9'-0\"", sqft: 28,
    x1: 12.6, z1: 41.2, x2: 18.0, z2: 46.6, note: 'Guest half-bath off gallery hall.' },
  { id: 'mudroom', level: 'main', name: 'Mudroom', dims: "6'-9\" × 6'-8\"", ceil: "9'-0\"", sqft: 45,
    x1: 23.2, z1: 23.0, x2: 30.0, z2: 29.6, note: 'Garage drop zone with built-in bench.' },
  { id: 'laundry', level: 'main', name: 'Laundry', dims: "10'-3\" × 6'-8\"", ceil: "9'-0\"", sqft: 68,
    x1: 30.2, z1: 23.0, x2: 40.6, z2: 29.6, note: 'Main-floor laundry w/ cabinets, counter & courtyard window.' },
  { id: 'garage', level: 'main', name: '3-Car Garage', dims: "30'-11\" × 22'-1\"", ceil: "9'-0\"", sqft: 683,
    x1: 13.6, z1: 0.5, x2: 44.5, z2: 22.6, note: 'Alley-loaded 3-car garage with 8\' doors & side man-door.' },

  { id: 'loft', level: 'second', name: 'Loft', dims: "11'-3\" × 15'-4\"", ceil: "8'-0\"", sqft: 173,
    x1: 14.5, z1: 50.8, x2: 25.8, z2: 66.2, note: 'Upper lounge overlooking 2-story Great Room w/ optional Homework Station.' },
  { id: 'bed2', level: 'second', name: 'Bedroom 2', dims: "12'-5\" × 10'-7\"", ceil: "8'-0\"", sqft: 131,
    x1: 6.0, z1: 69.0, x2: 18.2, z2: 79.8, note: 'Front upper bedroom over Flex Room.' },
  { id: 'bed3', level: 'second', name: 'Bedroom 3', dims: "11'-0\" × 11'-7\"", ceil: "8'-0\"", sqft: 127,
    x1: 0.5, z1: 50.8, x2: 11.5, z2: 62.4, note: 'Upper bedroom sharing Bath 2.' },
  { id: 'bed4', level: 'second', name: 'Bedroom 4', dims: "14'-6\" × 11'-6\"", ceil: "8'-0\"", sqft: 167,
    x1: 8.5, z1: 35.7, x2: 22.8, z2: 46.8, note: 'Private rear upper bedroom with ensuite Bath 3.' },
  { id: 'bath2', level: 'second', name: 'Bath 2', dims: "5'-3\" × 14'-10\"", ceil: "8'-0\"", sqft: 78,
    x1: 0.5, z1: 62.6, x2: 5.8, z2: 77.6, note: 'Full bath w/ tub/shower combo & linen.' },
  { id: 'bath3', level: 'second', name: 'Bath 3', dims: "5'-3\" × 11'-3\"", ceil: "8'-0\"", sqft: 59,
    x1: 0.5, z1: 35.7, x2: 5.8, z2: 46.8, note: 'Ensuite bath for Bed 4 with 5\' walk-in shower.' },

  { id: 'bsmt_main', level: 'basement', name: 'Unfinished Basement (South)', dims: "40' × 18' + 25' × 11'", ceil: "9'-0\" Unfinished", sqft: 1020,
    x1: 0.5, z1: 50.8, x2: 40.5, z2: 68.8, note: 'Open 9\' concrete basement under Kitchen/Dining/Great Room/Flex.' },
  { id: 'bsmt_north', level: 'basement', name: 'Unfinished Basement (North)', dims: "22'-6\" × 28'", ceil: "9'-0\" Unfinished", sqft: 790,
    x1: 0.5, z1: 23.0, x2: 22.8, z2: 46.6, note: 'Open 9\' concrete basement w/ exterior walk-down entry back by the garage.' },
  { id: 'bsmt_storage', level: 'basement', name: 'Garage-Side Storage', dims: "17'-6\" × 6'-8\"", ceil: "9'-0\" Unfinished", sqft: 117,
    x1: 23.0, z1: 23.0, x2: 40.5, z2: 29.6, note: 'Unfinished storage beneath Mudroom/Laundry next to exterior stairs.' },
  { id: 'bsmt_mech', level: 'basement', name: 'Mechanical Area', dims: "5'-0\" × 8'-6\"", ceil: "9'-0\" Unfinished", sqft: 43,
    x1: 0.5, z1: 38.0, x2: 5.5, z2: 46.6, note: 'Dual furnaces, tankless water heater & floor drain.' },
];

export function fmtFtIn(feet) {
  const totalIn = Math.round(feet * 12);
  const ft = Math.floor(totalIn / 12);
  const inc = totalIn % 12;
  return `${ft}'-${inc}"`;
}

export function findRoomAt(floor, x, z) {
  const rm = ROOMS.find(r => r.level === floor && x >= r.x1 && x <= r.x2 && z >= r.z1 && z <= r.z2);
  return rm ? rm.name : `${floor} floor`;
}

// Cache flat blueprint floor-dimension text decals (painted right on the floor — zero floating pills!)
const dimTexCache = new Map();
function getFloorDimDecalMat(text, isOpening = false) {
  const key = `${text}|${isOpening ? 'O' : 'W'}`;
  if (dimTexCache.has(key)) return dimTexCache.get(key);
  const w = 320, h = 72;
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, w, h);

  // Subtle translucent architectural chalk/blueprint pill background right on the floor
  ctx.fillStyle = isOpening ? 'rgba(29, 78, 216, 0.84)' : 'rgba(24, 28, 34, 0.76)';
  ctx.beginPath();
  ctx.roundRect(14, 12, w - 28, h - 24, 12);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 32px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, w / 2, h / 2 + 1);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    side: THREE.DoubleSide
  });
  dimTexCache.set(key, mat);
  return mat;
}

const WTEX_TO_PBR = { drywall: 'drywall', shiplap: 'siding', wood: 'lvp', brick: 'brick', stone: 'concrete', tile: 'tile' };

export function buildKimberScene(state, mats, opts = {}) {
  const forExport = !!opts.forExport;
  const root = new THREE.Group();
  root.name = 'Kimber_Elevation_C';

  const pickableWallMeshes = [];
  const interactiveDoors = []; // { id, kind, pivot, pivot2, closedAngle, openAngle, open, currentT, targetT, meshList }
  const colliders = [];        // { floor, x0, z0, x1, z1, doorId? }
  const floorDimGroup = new THREE.Group();
  floorDimGroup.name = 'Floor_Dimension_Lines';
  if (!forExport) root.add(floorDimGroup);

  const showBsmt = forExport || state.level === 'all' || state.level === 'basement';
  const showMain = forExport || state.level === 'all' || state.level === 'main';
  const showSec  = forExport || state.level === 'all' || state.level === 'second';
  const showCeilings = forExport || state.camMode === 'walk' || state.showRoof;
  const wallMode = forExport ? 'full' : state.wallMode;
  const showRoof = forExport || (state.showRoof && state.level === 'all');

  const wallHex = state.finishes.wallPaint;
  const trimHex = state.finishes.trimPaint || '#f7f5f0';
  const lvpHex  = state.finishes.lvpWood;
  const crpHex  = state.finishes.carpet;
  const cabHex  = state.finishes.cabinets;
  const islHex  = state.finishes.islandCabinets;
  const cntHex  = state.finishes.countertop;
  const sidHex  = state.finishes.exteriorSiding;
  const brkHex  = state.finishes.exteriorBrick;

  const trimMat  = mats.get('trim', trimHex, 1, 1, 'Trim_Paint');
  const darkMet  = mats.get('blackmetal', '#1d1f23', 1, 1, 'MatteBlack_Metal');
  const steelMat = mats.get('steel', '#d0d5db', 1, 1, 'Stainless_Steel');
  const glassMat = mats.get('glass', '#c8e4f2', 1, 1, 'Glass_Window', { opacity: 0.26 });
  const shwrGlass= mats.get('glass', '#d8eef7', 1, 1, 'Glass_Shower', { opacity: 0.22 });
  const mirrorMat= mats.get('mirror');
  const ceramMat = mats.get('ceramic', '#fbfaf7');
  const warmLens = mats.get('emissive', '#fff2d4', 1, 1, 'Recessed_Light_Lens', { emissiveIntensity: 1.9 });
  const doorMat  = mats.get('trim', trimHex, 1, 1, 'Door_Craftsman_Trim');
  const extDoorM = mats.get('blackmetal', '#282c32', 1, 1, 'Door_Exterior_Charcoal');

  const addBox = (parent, x0, y0, z0, x1, y1, z1, mat, cast = true, recv = true) => {
    if (x1 < x0) [x0, x1] = [x1, x0];
    if (y1 < y0) [y0, y1] = [y1, y0];
    if (z1 < z0) [z0, z1] = [z1, z0];
    const w = x1 - x0, h = y1 - y0, d = z1 - z0;
    if (w < 0.002 || h < 0.002 || d < 0.002) return null;
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    m.castShadow = cast;
    m.receiveShadow = recv;
    parent.add(m);
    return m;
  };

  // Slim 4" recessed LED wafer light fixture (modern trim bezel + warm diffuser lens)
  const addCanLight = (parent, x, ceilY, z) => {
    const bezel = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.025, 16), trimMat);
    bezel.position.set(x, ceilY - 0.012, z);
    parent.add(bezel);
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.03, 14), warmLens);
    lens.position.set(x, ceilY - 0.018, z);
    parent.add(lens);
  };

  // Flat architectural dimension line painted ON THE FLOOR (lines + end ticks + flat text decal)
  const dimLineMatWall = mats.get('flat', '#1f2937', 1, 1, 'DimLine_Wall', { transparent: true, opacity: 0.72 });
  const dimLineMatOpen = mats.get('flat', '#1d4ed8', 1, 1, 'DimLine_Open', { transparent: true, opacity: 0.85 });

  const addFloorDimLine = (floor, x1, z1, x2, z2, yFloor, text, isOpening = false) => {
    if (forExport) return;
    const dx = x2 - x1, dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    if (len < 1.0) return;
    const ang = -Math.atan2(dz, dx);
    const mx = (x1 + x2) / 2, mz = (z1 + z2) / 2;
    const g = new THREE.Group();
    g.userData.dimFloor = floor;
    g.position.set(mx, yFloor + 0.032, mz);
    g.rotation.y = ang;

    const lMat = isOpening ? dimLineMatOpen : dimLineMatWall;
    const lineW = isOpening ? 0.065 : 0.045;
    // Main dimension line flat on floor
    const bar = new THREE.Mesh(new THREE.PlaneGeometry(len, lineW), lMat);
    bar.rotation.x = -Math.PI / 2;
    g.add(bar);
    // End tick marks (perpendicular)
    for (const sx of [-len / 2, len / 2]) {
      const tick = new THREE.Mesh(new THREE.PlaneGeometry(lineW, 0.42), lMat);
      tick.rotation.x = -Math.PI / 2;
      tick.position.x = sx;
      g.add(tick);
    }
    // Flat readable measurement label right on the floor line
    const lblW = Math.min(len * 0.88, isOpening ? 2.65 : 1.85);
    const lblH = lblW * (72 / 320);
    const decal = new THREE.Mesh(new THREE.PlaneGeometry(lblW, lblH), getFloorDimDecalMat(text, isOpening));
    decal.rotation.x = -Math.PI / 2;
    // Keep text right-side-up when rotated > 90deg
    if (Math.abs(ang) > Math.PI / 2) decal.rotation.z = Math.PI;
    decal.position.y = 0.008;
    g.add(decal);

    floorDimGroup.add(g);
  };

  // Resolve effective color for any independent cabinet cluster (falls back to base or island finish!)
  const resolveCabHex = (clusterMeta, fallbackHex = cabHex) => {
    const ov = clusterMeta && state.cabinetOverrides && state.cabinetOverrides[clusterMeta.id];
    return (ov && ov.color) ? ov.color : fallbackHex;
  };

  // Detailed Shaker Cabinet builder (refined door stiles/rails, toe-kick, slender matte-black bar pulls, drawer banks & per-cluster paint!)
  const addShakerCab = (parent, x0, y0, z0, x1, y1, z1, hexCol, faceAxis, clusterMeta = null, opts = {}) => {
    const effHex = resolveCabHex(clusterMeta, hexCol);
    const cabGrp = new THREE.Group();
    if (clusterMeta) {
      cabGrp.name = `CabCluster_${clusterMeta.id}`;
      cabGrp.userData.cabinetCluster = clusterMeta;
    }
    parent.add(cabGrp);

    const cabM = mats.get('cabinet', effHex, 1, 1, 'Cabinet_Shaker');
    const recM = mats.get('cabinet', '#' + new THREE.Color(effHex).multiplyScalar(0.88).getHexString(), 1, 1, 'Cabinet_Recess');
    const totalH = y1 - y0;
    const isBase = opts.base !== undefined ? opts.base : (totalH < 3.4 && (y0 % 10) < 0.2);
    const hasToe = opts.toeKick !== undefined ? opts.toeKick : (isBase || ((y0 % 10) < 0.2 && totalH > 3.4));
    const toeH = hasToe ? 0.30 : 0.0;
    if (hasToe) {
      const inset = 0.18;
      addBox(cabGrp,
        x0 + (faceAxis === '-x' ? inset : 0), y0, z0 + (faceAxis === '-z' ? inset : 0),
        x1 - (faceAxis === '+x' ? inset : 0), y0 + toeH, z1 - (faceAxis === '+z' ? inset : 0),
        mats.get('flat', '#2a2c30', 1, 1, 'Cabinet_ToeKick')
      );
    }
    addBox(cabGrp, x0, y0 + toeH, z0, x1, y1, z1, cabM);

    const doorY0 = y0 + toeH + 0.05, doorY1 = y1 - 0.05;
    const drawDoorPanel = (axis, fixedCoord, dir, s0, s1, py0, py1, isDrawer = false, pullTop = true) => {
      const hSpan = py1 - py0;
      const wSpan = s1 - s0;
      if (hSpan < 0.16 || wSpan < 0.16) return;
      const rPadY = Math.min(0.13, hSpan * 0.22);
      const rPadS = Math.min(0.13, wSpan * 0.18);
      if (axis === 'x') {
        addBox(cabGrp, fixedCoord, py0, s0, fixedCoord + dir * 0.025, py1, s1, cabM, false, true);
        addBox(cabGrp, fixedCoord + dir * 0.015, py0 + rPadY, s0 + rPadS, fixedCoord + dir * 0.032, py1 - rPadY, s1 - rPadS, recM, false, true);
        if (isDrawer) {
          const midY = (py0 + py1) / 2, midS = (s0 + s1) / 2;
          addBox(cabGrp, fixedCoord + dir * 0.032, midY - 0.014, midS - 0.22, fixedCoord + dir * 0.075, midY + 0.014, midS + 0.22, darkMet, false, false);
        } else {
          const pullY0 = pullTop ? (py1 - Math.min(0.48, hSpan * 0.35)) : (py0 + 0.16);
          const pullY1 = pullY0 + Math.min(0.38, hSpan * 0.28);
          const pz = s0 + wSpan * 0.14;
          addBox(cabGrp, fixedCoord + dir * 0.032, pullY0, pz, fixedCoord + dir * 0.075, pullY1, pz + 0.022, darkMet, false, false);
        }
      } else {
        addBox(cabGrp, s0, py0, fixedCoord, s1, py1, fixedCoord + dir * 0.025, cabM, false, true);
        addBox(cabGrp, s0 + rPadS, py0 + rPadY, fixedCoord + dir * 0.015, s1 - rPadS, py1 - rPadY, fixedCoord + dir * 0.032, recM, false, true);
        if (isDrawer) {
          const midY = (py0 + py1) / 2, midS = (s0 + s1) / 2;
          addBox(cabGrp, midS - 0.22, midY - 0.014, fixedCoord + dir * 0.032, midS + 0.22, midY + 0.014, fixedCoord + dir * 0.075, darkMet, false, false);
        } else {
          const pullY0 = pullTop ? (py1 - Math.min(0.48, hSpan * 0.35)) : (py0 + 0.16);
          const pullY1 = pullY0 + Math.min(0.38, hSpan * 0.28);
          const px = s0 + wSpan * 0.14;
          addBox(cabGrp, px, pullY0, fixedCoord + dir * 0.032, px + 0.022, pullY1, fixedCoord + dir * 0.075, darkMet, false, false);
        }
      }
    };

    const isX = (faceAxis === '+x' || faceAxis === '-x');
    const axis = isX ? 'x' : 'z';
    const fixedCoord = isX ? (faceAxis === '+x' ? x1 : x0) : (faceAxis === '+z' ? z1 : z0);
    const dir = (faceAxis === '+x' || faceAxis === '+z') ? 1 : -1;
    const span0 = isX ? z0 : x0, span1 = isX ? z1 : x1;
    const bayTarget = opts.drawers ? 2.4 : 1.65;
    const bays = opts.bays || Math.max(1, Math.round((span1 - span0) / bayTarget));
    const bw = (span1 - span0) / bays;

    for (let i = 0; i < bays; i++) {
      const s0 = span0 + i * bw + 0.035, s1 = span0 + (i + 1) * bw - 0.035;
      if (opts.drawers) {
        const rows = opts.drawerRows || 3;
        const rh = (doorY1 - doorY0) / rows;
        for (let r = 0; r < rows; r++) {
          drawDoorPanel(axis, fixedCoord, dir, s0, s1, doorY0 + r * rh + 0.025, doorY0 + (r + 1) * rh - 0.025, true, true);
        }
      } else if (opts.tallSplit && (doorY1 - doorY0) > 5.0) {
        const splitY = y0 + 3.05;
        drawDoorPanel(axis, fixedCoord, dir, s0, s1, doorY0, splitY - 0.03, false, true);
        drawDoorPanel(axis, fixedCoord, dir, s0, s1, splitY + 0.03, doorY1, false, false);
      } else {
        drawDoorPanel(axis, fixedCoord, dir, s0, s1, doorY0, doorY1, false, isBase);
      }
    }
    return cabGrp;
  };

  // Interactive 3-Panel Craftsman / Full-Lite / French / Double Closet / Garage Door Builder!
  let doorAutoSeq = 1;
  const registerDoorLeaf = (pivot, leafW, leafH, thick, isExt, isFrench, sideDir, doorId, isCloset = false) => {
    const mat = isFrench ? darkMet : (isExt ? extDoorM : doorMat);
    const leaf = new THREE.Group();
    const ox = sideDir * (leafW / 2);

    if (isFrench) {
      // Modern matte-black French door stiles/rails + clear glass pane + black lever
      addBox(leaf, ox - leafW/2, 0.04, -thick/2, ox - leafW/2 + 0.24, leafH, thick/2, darkMet);
      addBox(leaf, ox + leafW/2 - 0.24, 0.04, -thick/2, ox + leafW/2, leafH, thick/2, darkMet);
      addBox(leaf, ox - leafW/2, 0.04, -thick/2, ox + leafW/2, 0.62, thick/2, darkMet);
      addBox(leaf, ox - leafW/2, leafH - 0.30, -thick/2, ox + leafW/2, leafH, thick/2, darkMet);
      addBox(leaf, ox - leafW/2 + 0.22, leafH * 0.48, -0.04, ox + leafW/2 - 0.22, leafH * 0.48 + 0.09, 0.04, darkMet);
      addBox(leaf, ox - leafW/2 + 0.22, 0.60, -0.025, ox + leafW/2 - 0.22, leafH - 0.28, 0.025, glassMat, false, false);
    } else if (isExt) {
      // Exterior Charcoal Full-Lite Craftsman door with glass + handle
      addBox(leaf, ox - leafW/2, 0.04, -thick/2, ox - leafW/2 + 0.45, leafH, thick/2, mat);
      addBox(leaf, ox + leafW/2 - 0.45, 0.04, -thick/2, ox + leafW/2, leafH, thick/2, mat);
      addBox(leaf, ox - leafW/2, 0.04, -thick/2, ox + leafW/2, 1.45, thick/2, mat);
      addBox(leaf, ox - leafW/2, leafH - 0.55, -thick/2, ox + leafW/2, leafH, thick/2, mat);
      addBox(leaf, ox - leafW/2 + 0.42, 1.42, -0.03, ox + leafW/2 - 0.42, leafH - 0.52, 0.03, glassMat, false, false);
    } else if (isCloset) {
      // Double Bi-Fold / Shaker Closet Door Leaf (sleek two-panel profile with center bi-fold crease + matte black closet pull knob!)
      addBox(leaf, ox - leafW/2, 0.04, -thick/2, ox + leafW/2, leafH, thick/2, mat);
      const recMat = mats.get('trim', '#e5e2da');
      const halfW = leafW / 2;
      // Subtle vertical bi-fold hinge crease down middle of leaf
      addBox(leaf, ox - 0.015, 0.04, -thick/2 - 0.012, ox + 0.015, leafH, thick/2 + 0.012, mats.get('trim', '#cfc9be'), false, false);
      const pw = Math.max(0.24, halfW - 0.34);
      for (const subCx of [ox - halfW/2, ox + halfW/2]) {
        for (const [py0, py1] of [[0.65, 3.05], [3.45, Math.min(leafH - 0.45, 6.2)]]) {
          if (py1 > py0 + 0.25 && py1 < leafH - 0.15) {
            addBox(leaf, subCx - pw/2, py0, -thick/2 - 0.012, subCx + pw/2, py1, thick/2 + 0.012, recMat, false, true);
          }
        }
      }
      // Matte black closet knob near meeting edge
      const knobX = sideDir > 0 ? (leafW - 0.24) : -(leafW - 0.24);
      const hy = Math.min(leafH - 0.5, 3.15);
      addBox(leaf, knobX - 0.06, hy - 0.06, -thick/2 - 0.12, knobX + 0.06, hy + 0.06, thick/2 + 0.12, darkMet, false, false);
    } else {
      // Craftsman 3-Panel Interior White Door (real recessed stiles & panels!)
      addBox(leaf, ox - leafW/2, 0.04, -thick/2, ox + leafW/2, leafH, thick/2, mat);
      const recMat = mats.get('trim', '#e7e4dc');
      const pw = Math.max(0.4, leafW - 0.72);
      for (const [py0, py1] of [[0.65, 2.35], [2.65, 4.45], [4.75, Math.min(leafH - 0.5, 6.2)]]) {
        if (py1 > py0 + 0.25 && py1 < leafH - 0.15) {
          addBox(leaf, ox - pw/2, py0, -thick/2 - 0.015, ox + pw/2, py1, thick/2 + 0.015, recMat, false, true);
        }
      }
    }

    if (!isCloset) {
      // Matte black lever handle on latch edge (both sides!)
      const handleX = sideDir > 0 ? (leafW - 0.26) : -(leafW - 0.26);
      const hy = Math.min(leafH - 0.5, 3.05);
      addBox(leaf, handleX - 0.08, hy - 0.08, -thick/2 - 0.14, handleX + 0.08, hy + 0.08, thick/2 + 0.14, darkMet, false, false);
      addBox(leaf, handleX - sideDir * 0.34, hy - 0.035, thick/2 + 0.10, handleX + sideDir * 0.05, hy + 0.035, thick/2 + 0.16, darkMet, false, false);
      addBox(leaf, handleX - sideDir * 0.34, hy - 0.035, -thick/2 - 0.16, handleX + sideDir * 0.05, hy + 0.035, -thick/2 - 0.10, darkMet, false, false);
    }

    leaf.traverse(obj => { if (obj.isMesh) obj.userData.doorId = doorId; });
    pivot.add(leaf);
  };

  // Architectural Wall Builder with PBR Paint/Accent Overrides, Baseboards, Window Trim, Interactive Doors, Colliders & Floor Dimension Lines!
  const addWall = (parent, x1, z1, x2, z2, y0, fullH, thick, openings, hexIn, hexOut, texOutKind = 'drywall', isExterior = false, flipOut = false, meta = null) => {
    const dx = x2 - x1, dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    if (len < 0.05) return;
    const ux = dx / len, uz = dz / len;
    const nx = -uz, nz = ux;
    const outSign = flipOut ? -1 : 1;
    const angY = -Math.atan2(dz, dx);
    const wallFloor = (meta && meta.floor) ? meta.floor : (y0 < -2 ? 'basement' : (y0 >= 8 ? 'second' : 'main'));
    const midX = (x1 + x2) / 2, midZ = (z1 + z2) / 2;
    const effMeta = (meta && meta.id) ? meta : {
      id: `W_${wallFloor.toUpperCase()}_${Math.round(x1 * 2)}_${Math.round(z1 * 2)}_${Math.round(x2 * 2)}_${Math.round(z2 * 2)}`,
      label: `${findRoomAt(wallFloor, midX, midZ)} Wall`,
      floor: wallFloor,
    };

    let maxH = fullH;
    if (wallMode === 'cutaway' && !showRoof) maxH = Math.min(fullH, 4.1);
    else if (wallMode === 'low' && !showRoof) maxH = Math.min(fullH, 1.4);

    // Independent TWO-SIDED per-wall paint & texture overrides!
    // Side A = local +Z face (materialIndex 4, world normal [nx, nz])
    // Side B = local -Z face (materialIndex 5, world normal [-nx, -nz])
    const ovLegacy = state.wallOverrides[effMeta.id] || null;
    const ovA = state.wallOverrides[`${effMeta.id}:A`] || ovLegacy;
    const ovB = state.wallOverrides[`${effMeta.id}:B`] || ovLegacy;
    const hexA = (ovA && ovA.color) ? ovA.color : hexIn;
    const texA = (ovA && ovA.tex && WTEX_TO_PBR[ovA.tex]) ? WTEX_TO_PBR[ovA.tex] : 'drywall';
    const hexB = (ovB && ovB.color) ? ovB.color : hexIn;
    const texB = (ovB && ovB.tex && WTEX_TO_PBR[ovB.tex]) ? WTEX_TO_PBR[ovB.tex] : 'drywall';
    // Interior side for spandrels/archways (exterior walls use their single interior side)
    const effHexIn = isExterior ? (flipOut ? hexA : hexB) : hexA;
    const effTexIn = isExterior ? (flipOut ? texA : texB) : texA;

    const wallGrp = new THREE.Group();
    wallGrp.position.set(x1, y0, z1);
    wallGrp.rotation.y = angY;
    parent.add(wallGrp);

    const selA = !forExport && (state.selectedWallId === `${effMeta.id}:A` || state.selectedWallId === effMeta.id);
    const selB = !forExport && (state.selectedWallId === `${effMeta.id}:B` || state.selectedWallId === effMeta.id);
    if (selA) {
      addBox(wallGrp, 0, maxH - 0.14, thick/2 + 0.01, len, maxH + 0.08, thick/2 + 0.09, mats.get('flat', '#2563eb'), false, false);
    }
    if (selB) {
      addBox(wallGrp, 0, maxH - 0.14, -thick/2 - 0.09, len, maxH + 0.08, -thick/2 - 0.01, mats.get('flat', '#2563eb'), false, false);
    }

    // Record flat blueprint floor dimension lines (skip upper 2nd-story Great Room band on 'main' so lines stay strictly on the floor!)
    const isUpperGRBand = wallFloor === 'main' && y0 > 5.0;
    const floorY = y0 < -2 ? Y_BSMT : (y0 >= 8 ? Y_SEC : Y_MAIN);
    if (!forExport && !isUpperGRBand) {
      const inset = isExterior ? -outSign * 1.15 : 0.72;
      if (len >= 3.2) {
        addFloorDimLine(
          wallFloor,
          x1 + nx * inset, z1 + nz * inset,
          x2 + nx * inset, z2 + nz * inset,
          floorY, fmtFtIn(len), false
        );
      }
      for (const op of (openings || [])) {
        const s0 = Math.max(0, op.pos - op.w / 2), s1 = Math.min(len, op.pos + op.w / 2);
        const oInset = isExterior ? -outSign * 0.55 : 0.0;
        let lbl = '';
        if (op.type === 'window') lbl = `Win ${fmtFtIn(op.w)}×${fmtFtIn(op.h || 4.5)}`;
        else if (op.type === 'french') lbl = `French ${fmtFtIn(op.w)}`;
        else if (op.type === 'closet') lbl = `Closet ${fmtFtIn(op.w)}`;
        else if (op.type === 'arch') lbl = `Arch ${fmtFtIn(op.w)}`;
        else if (op.type === 'garage') lbl = `Gar ${fmtFtIn(op.w)}×${fmtFtIn(op.h || 8.0)}`;
        else lbl = `Door ${fmtFtIn(op.w)}`;
        addFloorDimLine(
          wallFloor,
          x1 + ux * s0 + nx * oInset, z1 + uz * s0 + nz * oInset,
          x1 + ux * s1 + nx * oInset, z1 + uz * s1 + nz * oInset,
          floorY + 0.004, lbl, true
        );
      }
    }

    // Helper: add a solid wall segment with real-world scaled Side A (+Z) & Side B (-Z) PBR materials & refined 4" baseboards!
    const wallTexScale = (kind) => {
      if (kind === 'brick') return [4.0, 3.1];      // True 8"×2.67" residential modular brick
      if (kind === 'siding') return [5.5, 5.2];     // True 6.2" Hardie lap siding / shiplap reveal
      if (kind === 'tile') return [3.2, 3.2];       // Crisp 12"×18" accent wall tile
      if (kind === 'lvp') return [5.5, 4.0];        // True 6" wood accent planking
      return [5.0, 5.0];                            // Drywall / concrete
    };
    const addSeg = (s0, s1, sy0, sy1, addBase = false, addCollision = false) => {
      const segW = s1 - s0, segH = sy1 - sy0;
      if (segW < 0.02 || segH < 0.02) return;
      const [outSX, outSY] = wallTexScale(texOutKind);
      const [aSX, aSY] = wallTexScale(texA);
      const [bSX, bSY] = wallTexScale(texB);
      const matSideA = (isExterior && !flipOut)
        ? mats.get(texOutKind, hexOut || hexA, Math.max(0.5, segW / outSX), Math.max(0.5, segH / outSY), `Wall_Ext_${texOutKind}`)
        : mats.get(texA, hexA, Math.max(0.5, segW / aSX), Math.max(0.5, segH / aSY), `Wall_SideA_${texA}`);
      const matSideB = (isExterior && flipOut)
        ? mats.get(texOutKind, hexOut || hexB, Math.max(0.5, segW / outSX), Math.max(0.5, segH / outSY), `Wall_Ext_${texOutKind}`)
        : mats.get(texB, hexB, Math.max(0.5, segW / bSX), Math.max(0.5, segH / bSY), `Wall_SideB_${texB}`);
      const capMat = mats.get('drywall', '#' + new THREE.Color(hexIn).multiplyScalar(0.88).getHexString(), 1, 1, 'Wall_Cap');

      // BoxGeometry material order: [+X(0), -X(1), +Y(2), -Y(3), +Z(4=Side A), -Z(5=Side B)]
      const boxMats = [capMat, capMat, capMat, capMat, matSideA, matSideB];
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(segW, segH, thick), boxMats);
      mesh.position.set((s0 + s1) / 2, (sy0 + sy1) / 2, 0);
      mesh.castShadow = true; mesh.receiveShadow = true;
      mesh.userData.wallMeta = effMeta;
      mesh.userData.isExterior = isExterior;
      mesh.userData.extFaceIdx = flipOut ? 5 : 4;
      mesh.userData.extKind = texOutKind;
      mesh.userData.sideANormal = [nx, nz];
      pickableWallMeshes.push(mesh);
      wallGrp.add(mesh);

      // Crisp 4" satin white baseboard on interior faces (slim 0.36" profile!)
      if (addBase && y0 >= -0.1 && sy0 <= 0.05 && sy1 > 0.42) {
        const bH = 0.34, bT = 0.03;
        if (!isExterior || flipOut) addBox(wallGrp, s0, 0, thick/2, s1, bH, thick/2 + bT, trimMat, false, true);
        if (!isExterior || !flipOut) addBox(wallGrp, s0, 0, -thick/2 - bT, s1, bH, -thick/2, trimMat, false, true);
      }

      // Register world-space 2D wall collider for solid segment
      if (addCollision && !isUpperGRBand) {
        const wx0 = x1 + ux * s0, wz0 = z1 + uz * s0;
        const wx1 = x1 + ux * s1, wz1 = z1 + uz * s1;
        const pad = thick / 2 + 0.08;
        colliders.push({
          floor: wallFloor,
          x0: Math.min(wx0, wx1) - pad, z0: Math.min(wz0, wz1) - pad,
          x1: Math.max(wx0, wx1) + pad, z1: Math.max(wz0, wz1) + pad,
          doorId: null
        });
      }
    };

    const ops = (openings || []).slice().sort((a, b) => a.pos - b.pos);
    let cur = 0;
    for (const op of ops) {
      const s0 = Math.max(cur, op.pos - op.w / 2);
      const s1 = Math.min(len, op.pos + op.w / 2);
      if (s0 > cur + 0.02) addSeg(cur, s0, 0, maxH, true, true);

      const sill = op.sill || 0, oh = op.h || 6.8;
      const oy0 = sill, oy1 = Math.min(maxH, sill + oh);

      if (sill > 0.05 && Math.min(sill, maxH) > 0) addSeg(s0, s1, 0, Math.min(sill, maxH), true, true);
      if (sill + oh < maxH - 0.02) addSeg(s0, s1, sill + oh, maxH, false, false);

      if (oy1 > oy0 + 0.1) {
        const ow = s1 - s0, visH = oy1 - oy0, midS = (s0 + s1) / 2;

        if (op.type === 'window') {
          // Slim black architectural sash + crisp muntin grid + refined interior sill + exterior header trim + glass!
          addBox(wallGrp, s0, oy0, -thick/2 - 0.02, s1, oy0 + 0.09, thick/2 + 0.02, darkMet);
          if (oy1 >= sill + oh - 0.05) {
            addBox(wallGrp, s0, oy1 - 0.09, -thick/2 - 0.02, s1, oy1, thick/2 + 0.02, darkMet);
            if (isExterior) {
              const exZ = outSign * (thick/2 + 0.045);
              addBox(wallGrp, s0 - 0.16, oy1, exZ - 0.045, s1 + 0.16, oy1 + 0.24, exZ + 0.045, trimMat);
            }
          }
          // Refined interior window sill
          const inZ = -outSign * (thick/2 + 0.035);
          addBox(wallGrp, s0 - 0.12, oy0 - 0.075, inZ - 0.055, s1 + 0.12, oy0 + 0.015, inZ + 0.055, trimMat, false, true);
          addBox(wallGrp, s0, oy0, -thick/2 - 0.02, s0 + 0.09, oy1, thick/2 + 0.02, darkMet);
          addBox(wallGrp, s1 - 0.09, oy0, -thick/2 - 0.02, s1, oy1, thick/2 + 0.02, darkMet);
          if (ow > 2.8) addBox(wallGrp, midS - 0.025, oy0, -0.045, midS + 0.025, oy1, 0.045, darkMet, false, false);
          if (visH > 2.0) addBox(wallGrp, s0 + 0.09, oy0 + visH * 0.52 - 0.024, -0.04, s1 - 0.09, oy0 + visH * 0.52 + 0.024, 0.04, darkMet, false, false);
          addBox(wallGrp, s0 + 0.09, oy0 + 0.09, -0.02, s1 - 0.09, oy1 - 0.09, 0.02, glassMat, false, false);

          // Window wall always blocks walking
          if (!isUpperGRBand) {
            const wx0 = x1 + ux * s0, wz0 = z1 + uz * s0;
            const wx1 = x1 + ux * s1, wz1 = z1 + uz * s1;
            const pad = thick / 2 + 0.08;
            colliders.push({ floor: wallFloor, x0: Math.min(wx0,wx1)-pad, z0: Math.min(wz0,wz1)-pad, x1: Math.max(wx0,wx1)+pad, z1: Math.max(wz0,wz1)+pad, doorId: null });
          }
        } else if (op.type === 'door' || op.type === 'extdoor') {
          const doorId = op.doorId || `D_${wallFloor}_${doorAutoSeq++}`;
          // Crisp Craftsman white door jamb casing (slim 0.42" protrusion, 2.6" header!)
          addBox(wallGrp, s0 - 0.06, oy0, -thick/2 - 0.035, s0 + 0.08, oy1, thick/2 + 0.035, trimMat);
          addBox(wallGrp, s1 - 0.08, oy0, -thick/2 - 0.035, s1 + 0.06, oy1, thick/2 + 0.035, trimMat);
          if (oy1 >= sill + oh - 0.05) addBox(wallGrp, s0 - 0.06, oy1 - 0.03, -thick/2 - 0.035, s1 + 0.06, oy1 + 0.21, thick/2 + 0.035, trimMat);

          const hingeEnd = op.hinge === 'end';
          const pivot = new THREE.Group();
          pivot.position.set(hingeEnd ? (s1 - 0.08) : (s0 + 0.08), oy0, 0);
          wallGrp.add(pivot);
          registerDoorLeaf(pivot, ow - 0.16, visH - 0.04, 0.12, op.type === 'extdoor', false, hingeEnd ? -1 : 1, doorId);

          const isOpen = !!state.openDoors[doorId];
          const swingDir = op.swing || 1;
          const openAngle = swingDir * (Math.PI * 0.48); // 86° clean open swing!
          pivot.rotation.y = isOpen ? openAngle : 0;

          interactiveDoors.push({ id: doorId, kind: 'hinge', pivot, pivot2: null, closedAngle: 0, openAngle, currentT: isOpen ? 1 : 0, targetT: isOpen ? 1 : 0 });
          if (!isUpperGRBand) {
            const wx0 = x1 + ux * s0, wz0 = z1 + uz * s0;
            const wx1 = x1 + ux * s1, wz1 = z1 + uz * s1;
            const pad = thick / 2 + 0.06;
            colliders.push({ floor: wallFloor, x0: Math.min(wx0,wx1)-pad, z0: Math.min(wz0,wz1)-pad, x1: Math.max(wx0,wx1)+pad, z1: Math.max(wz0,wz1)+pad, doorId });
          }
        } else if (op.type === 'french' || op.type === 'closet') {
          const isCloset = op.type === 'closet';
          const doorId = op.doorId || `${isCloset ? 'DC' : 'DF'}_${wallFloor}_${doorAutoSeq++}`;
          addBox(wallGrp, s0 - 0.06, oy0, -thick/2 - 0.035, s0 + 0.08, oy1, thick/2 + 0.035, trimMat);
          addBox(wallGrp, s1 - 0.08, oy0, -thick/2 - 0.035, s1 + 0.06, oy1, thick/2 + 0.035, trimMat);
          if (oy1 >= sill + oh - 0.05) addBox(wallGrp, s0 - 0.06, oy1 - 0.03, -thick/2 - 0.035, s1 + 0.06, oy1 + 0.21, thick/2 + 0.035, trimMat);

          const leafW = (ow - 0.20) / 2;
          const p1 = new THREE.Group(); p1.position.set(s0 + 0.08, oy0, 0); wallGrp.add(p1);
          const p2 = new THREE.Group(); p2.position.set(s1 - 0.08, oy0, 0); wallGrp.add(p2);
          registerDoorLeaf(p1, leafW, visH - 0.04, 0.11, false, !isCloset,  1, doorId, isCloset);
          registerDoorLeaf(p2, leafW, visH - 0.04, 0.11, false, !isCloset, -1, doorId, isCloset);

          const isOpen = !!state.openDoors[doorId];
          const swingDir = op.swing || 1;
          const openAngle = swingDir * (Math.PI * 0.48);
          p1.rotation.y = isOpen ? -openAngle : 0;
          p2.rotation.y = isOpen ?  openAngle : 0;
          interactiveDoors.push({ id: doorId, kind: 'french', pivot: p1, pivot2: p2, closedAngle: 0, openAngle, currentT: isOpen ? 1 : 0, targetT: isOpen ? 1 : 0 });
          if (!isUpperGRBand) {
            const wx0 = x1 + ux * s0, wz0 = z1 + uz * s0;
            const wx1 = x1 + ux * s1, wz1 = z1 + uz * s1;
            const pad = thick / 2 + 0.06;
            colliders.push({ floor: wallFloor, x0: Math.min(wx0,wx1)-pad, z0: Math.min(wz0,wz1)-pad, x1: Math.max(wx0,wx1)+pad, z1: Math.max(wz0,wz1)+pad, doorId });
          }
        } else if (op.type === 'garage') {
          const doorId = op.doorId || `DG_${doorAutoSeq++}`;
          const gPivot = new THREE.Group();
          gPivot.position.set(midS, oy0, 0);
          wallGrp.add(gPivot);
          const panel = addBox(gPivot, -ow/2, 0, -0.10, ow/2, visH, 0.10, mats.get('siding', '#eeece6', ow/4, visH/2, 'Garage_Door'));
          panel.userData.doorId = doorId;
          if (visH > 6.0) {
            for (let i = 0; i < Math.round(ow / 3.8); i++) {
              const wx = -ow/2 + 1.0 + i * ((ow - 2.0) / Math.max(1, Math.round(ow / 3.8) - 1));
              const win = addBox(gPivot, wx - 0.75, visH - 1.45, -0.12, wx + 0.75, visH - 0.55, 0.12, mats.get('glass', '#232c35', 1, 1, 'Garage_Win', { opacity: 0.78 }), false, false);
              win.userData.doorId = doorId;
            }
          }
          const isOpen = !!state.openDoors[doorId];
          gPivot.position.y = oy0 + (isOpen ? (visH - 0.6) : 0);
          interactiveDoors.push({ id: doorId, kind: 'garage', pivot: gPivot, pivot2: null, baseY: oy0, liftH: visH - 0.6, currentT: isOpen ? 1 : 0, targetT: isOpen ? 1 : 0 });
          if (!isUpperGRBand) {
            const wx0 = x1 + ux * s0, wz0 = z1 + uz * s0;
            const wx1 = x1 + ux * s1, wz1 = z1 + uz * s1;
            const pad = thick / 2 + 0.08;
            colliders.push({ floor: wallFloor, x0: Math.min(wx0,wx1)-pad, z0: Math.min(wz0,wz1)-pad, x1: Math.max(wx0,wx1)+pad, z1: Math.max(wz0,wz1)+pad, doorId });
          }
        } else if (op.type === 'arch') {
          // Cased architectural archway (always walkable — no collider!)
          addBox(wallGrp, s0 - 0.04, oy0, -thick/2 - 0.04, s0 + 0.08, oy1, thick/2 + 0.04, trimMat);
          addBox(wallGrp, s1 - 0.08, oy0, -thick/2 - 0.04, s1 + 0.04, oy1, thick/2 + 0.04, trimMat);
          if (state.options.archedHallway && oy1 >= oh - 0.2) {
            const corner = Math.min(0.85, ow * 0.22);
            const archM = mats.get(effTexIn, effHexIn, 1, 1, 'Arch_Spandrel');
            addBox(wallGrp, s0, oy1 - corner * 0.6, -thick/2, s0 + corner * 0.75, oy1, thick/2, archM);
            addBox(wallGrp, s1 - corner * 0.75, oy1 - corner * 0.6, -thick/2, s1, oy1, thick/2, archM);
          }
        }
      }
      cur = Math.max(cur, s1);
    }
    if (cur < len - 0.02) addSeg(cur, len, 0, maxH, true, true);
  };

  // =========================================================================
  // A. SITE / 55×100 DAYBREAK LOT + ORGANIC LANDSCAPING + FIREPIT
  // =========================================================================
  if (state.showSite && (forExport || state.level !== 'basement')) {
    const siteGrp = new THREE.Group(); siteGrp.name = 'Site_Daybreak_Lot'; root.add(siteGrp);
    const gy = -0.55;
    addBox(siteGrp, -14.0, gy - 0.4, -14.0, 58.0, gy, 98.0, mats.get('grass', '#688753', 14, 22, 'Lawn_Grass'), false, true);
    addBox(siteGrp, -14.0, gy - 0.08, 86.5, 58.0, gy + 0.05, 91.5, mats.get('concrete', '#d8d5cf', 10, 1, 'Sidewalk_Concrete'), false, true);
    addBox(siteGrp, 31.2, gy - 0.08, 77.8, 35.8, gy + 0.06, 86.6, mats.get('concrete', '#d8d5cf', 1, 2, 'FrontWalk_Concrete'), false, true);
    addBox(siteGrp, 13.2, gy - 0.08, -14.0, 45.2, gy + 0.06, 0.2, mats.get('concrete', '#c9c6c0', 5, 3, 'Driveway_Concrete'), false, true);

    // Mulch beds + organic sculpted ornamental shrubs (zero Minecraft cubes!)
    const mulchM = mats.get('concrete', '#4a3525', 4, 1, 'Landscape_Mulch');
    addBox(siteGrp, 4.5, gy - 0.02, 79.8, 26.2, gy + 0.09, 83.6, mulchM, false, true);
    addBox(siteGrp, 26.2, gy - 0.02, 77.8, 41.5, gy + 0.09, 80.6, mulchM, false, true);
    for (const [sx, sz, sr, sh] of [[7.2,81.4,1.35,1.65],[17.8,81.2,1.2,2.2],[24.6,81.3,1.25,1.7],[28.8,79.2,1.15,1.45],[38.5,79.2,1.35,1.65]]) {
      const shrub = buildExteriorShrub(mats, sr, sh);
      shrub.position.set(sx, gy + 0.06, sz);
      siteGrp.add(shrub);
    }

    // Private Courtyard & Optional 12×12 Pad + Cylindrical Stone Gas Firepit
    if (state.options.courtyardPadFirepit) {
      addBox(siteGrp, 28.5, gy, 30.8, 40.5, gy + 0.14, 42.8, mats.get('concrete', '#d6d3cd', 3, 3, 'Courtyard_Pad'), false, true);
      const pitStone = mats.get('brick', '#686560', 3, 1, 'Firepit_Stone');
      const pitBase = new THREE.Mesh(new THREE.CylinderGeometry(1.52, 1.58, 1.32, 24), pitStone);
      pitBase.position.set(34.5, gy + 0.80, 36.8); pitBase.castShadow = true; pitBase.receiveShadow = true; siteGrp.add(pitBase);
      const pitCap = new THREE.Mesh(new THREE.CylinderGeometry(1.66, 1.66, 0.16, 24), mats.get('quartz', '#bcb7ae', 1, 1, 'Firepit_Cap'));
      pitCap.position.set(34.5, gy + 1.50, 36.8); pitCap.castShadow = true; siteGrp.add(pitCap);
      const ember = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 0.96, 0.14, 18), mats.get('emissive', '#ff8c2e', 1, 1, 'Firepit_Embers', { emissiveIntensity: 2.2 }));
      ember.position.set(34.5, gy + 1.52, 36.8); siteGrp.add(ember);
    }

    // Perimeter Privacy Fences
    const fenceM = mats.get('siding', '#c5b8a3', 10, 1, 'Fence_Wood');
    addBox(siteGrp, -4.8, gy, -4.0, -4.45, gy + 5.4, 78.0, fenceM);
    addBox(siteGrp, 46.8, gy, 24.0, 47.15, gy + 5.4, 78.0, fenceM);
  }

  // =========================================================================
  // B. UNFINISHED 9'-0" BASEMENT + GARAGE-SIDE EXTERIOR WALK-DOWN ENTRY
  // =========================================================================
  if (showBsmt) {
    const bGrp = new THREE.Group(); bGrp.name = 'Basement_9ft_Unfinished'; root.add(bGrp);
    const y = Y_BSMT, h = H_BSMT;
    const concFloor = mats.get('concrete', '#c3c1bd', 6, 6, 'Basement_Slab');
    const concWallHex = '#9e9c98';

    addBox(bGrp, 0.0, y-0.45, 7.2, 13.4, y, 23.0, concFloor, false, true);
    addBox(bGrp, 0.0, y-0.45, 22.8, 23.2, y, 50.8, concFloor, false, true);
    addBox(bGrp, 23.0, y-0.45, 22.8, 41.0, y, 29.8, concFloor, false, true);
    addBox(bGrp, 0.0, y-0.45, 50.6, 41.0, y, 69.0, concFloor, false, true);
    addBox(bGrp, 0.0, y-0.45, 68.8, 25.8, y, 78.0, concFloor, false, true);
    addBox(bGrp, 5.8, y-0.45, 77.8, 25.8, y, 80.0, concFloor, false, true);

    if (!forExport && state.level === 'basement') {
      const unexM = mats.get('concrete', '#6c6a66', 4, 4, 'Unexcavated');
      addBox(bGrp, 13.4, y, 0.0, 44.8, y+2.2, 22.8, unexM);
      addBox(bGrp, 23.2, y, 43.0, 41.0, y+2.2, 50.8, unexM);
      addBox(bGrp, 25.8, y, 69.0, 41.0, y+2.2, 77.8, unexM);
    }

    addWall(bGrp, 0.35, 7.4, 13.4, 7.4, y, h, 0.7, [{ pos: 6.8, w: 4.0, sill: 4.8, h: 3.4, type: 'window' }], concWallHex, concWallHex, 'concrete', true, true, { id:'W-BSMT-N', label:'Basement North Wall', floor:'basement' });
    addWall(bGrp, 13.4, 7.4, 13.4, 22.8, y, h, 0.7, [], concWallHex, concWallHex, 'concrete', true, true, { id:'W-BSMT-NE', label:'Basement Garage Wall (North)', floor:'basement' });
    addWall(bGrp, 13.4, 22.8, 40.8, 22.8, y, h, 0.7, [], concWallHex, concWallHex, 'concrete', true, true, { id:'W-BSMT-GAR', label:'Basement Storage / Garage Wall', floor:'basement' });
    addWall(bGrp, 40.8, 22.8, 40.8, 29.8, y, h, 0.7, [], concWallHex, concWallHex, 'concrete', true, true, { id:'W-BSMT-STG-E', label:'Basement Storage East Wall', floor:'basement' });
    addWall(bGrp, 23.0, 29.8, 40.8, 29.8, y, h, 0.7, [], concWallHex, concWallHex, 'concrete', true, false, { id:'W-BSMT-STG-S', label:'Basement Storage South Wall', floor:'basement' });

    const bsmtEntryOps = state.options.garageSideBsmtEntry
      ? [{ pos: 2.6, w: 3.2, sill: 0.0, h: 6.8, type: 'extdoor', swing: -1, doorId: 'D_BSMT_EXT' }]
      : [{ pos: 5.5, w: 4.0, sill: 4.8, h: 3.4, type: 'window' }];
    addWall(bGrp, 23.0, 29.8, 23.0, 50.8, y, h, 0.7, bsmtEntryOps, concWallHex, concWallHex, 'concrete', true, true, { id:'W-BSMT-ENTRY', label:'Basement Garage-Side Entry Wall', floor:'basement' });
    addWall(bGrp, 23.0, 50.8, 40.8, 50.8, y, h, 0.7, [], concWallHex, concWallHex, 'concrete', true, true, { id:'W-BSMT-PATIO', label:'Basement Patio Wall', floor:'basement' });
    addWall(bGrp, 40.8, 50.8, 40.8, 68.8, y, h, 0.7, [{ pos: 12.5, w: 4.0, sill: 4.8, h: 3.4, type: 'window' }], concWallHex, concWallHex, 'concrete', true, true, { id:'W-BSMT-E', label:'Basement East Wall', floor:'basement' });
    addWall(bGrp, 25.8, 68.8, 40.8, 68.8, y, h, 0.7, [], concWallHex, concWallHex, 'concrete', true, false, { id:'W-BSMT-SE', label:'Basement South-East Wall', floor:'basement' });
    addWall(bGrp, 25.8, 68.8, 25.8, 79.8, y, h, 0.7, [], concWallHex, concWallHex, 'concrete', true, true, { id:'W-BSMT-FOY', label:'Basement Front-Right Wall', floor:'basement' });
    addWall(bGrp, 5.8, 79.8, 25.8, 79.8, y, h, 0.7, [], concWallHex, concWallHex, 'concrete', true, false, { id:'W-BSMT-S', label:'Basement Front Wall', floor:'basement' });
    addWall(bGrp, 5.8, 77.8, 5.8, 79.8, y, h, 0.7, [], concWallHex, concWallHex, 'concrete', true, false);
    addWall(bGrp, 0.35, 77.8, 5.8, 77.8, y, h, 0.7, [], concWallHex, concWallHex, 'concrete', true, false);
    addWall(bGrp, 0.35, 7.4, 0.35, 77.8, y, h, 0.7, [
      { pos: 25.5, w: 4.0, sill: 4.8, h: 3.4, type: 'window' },
      { pos: 57.0, w: 4.0, sill: 4.8, h: 3.4, type: 'window' }
    ], concWallHex, concWallHex, 'concrete', true, false, { id:'W-BSMT-W', label:'Basement West Wall', floor:'basement' });

    // Galvanized Metal Egress Window Wells (matching C-Basement.webp!)
    {
      const wellM = mats.get('steel', '#9ea4aa', 2, 1, 'Egress_Window_Well');
      const wellH = (!forExport && state.level === 'basement' && wallMode !== 'full') ? 4.3 : (h - 0.5);
      // North egress well (X=4.6..9.4, Z=4.8..7.1)
      addBox(bGrp, 4.6, y+4.2, 4.8, 9.4, y+4.4, 7.1, concFloor);
      addBox(bGrp, 4.5, y+4.2, 4.7, 9.5, y+wellH, 4.9, wellM);
      addBox(bGrp, 4.5, y+4.2, 4.7, 4.7, y+wellH, 7.1, wellM);
      addBox(bGrp, 9.3, y+4.2, 4.7, 9.5, y+wellH, 7.1, wellM);
      // West egress wells (Z=30.5..35.3 and Z=62.0..66.8)
      for (const wz of [32.9, 64.4]) {
        addBox(bGrp, -2.4, y+4.2, wz-2.3, 0.0, y+4.4, wz+2.3, concFloor);
        addBox(bGrp, -2.5, y+4.2, wz-2.4, -2.3, y+wellH, wz+2.4, wellM);
        addBox(bGrp, -2.5, y+4.2, wz-2.4, 0.0, y+wellH, wz-2.2, wellM);
        addBox(bGrp, -2.5, y+4.2, wz+2.2, 0.0, y+wellH, wz+2.4, wellM);
      }
      // East egress well (X=41.1..43.6, Z=61.0..65.6)
      addBox(bGrp, 41.1, y+4.2, 61.0, 43.5, y+4.4, 65.6, concFloor);
      addBox(bGrp, 43.4, y+4.2, 60.9, 43.6, y+wellH, 65.7, wellM);
      addBox(bGrp, 41.1, y+4.2, 60.9, 43.6, y+wellH, 61.1, wellM);
      addBox(bGrp, 41.1, y+4.2, 65.5, 43.6, y+wellH, 65.7, wellM);
    }

    // Exterior Garage-Side Concrete Walk-Down Basement Stairwell
    if (state.options.garageSideBsmtEntry) {
      const sx0 = 23.35, sx1 = 27.3;
      const cheekTop = (!forExport && state.level === 'basement' && wallMode !== 'full') ? (y + 4.3) : -0.35;
      const cwMat = mats.get('concrete', '#9e9c98', 2, 2, 'Stair_Retaining_Wall');
      addBox(bGrp, sx0, y - 0.35, 30.0, sx1, y, 34.4, concFloor);
      addBox(bGrp, sx1 - 0.45, y, 30.0, sx1, cheekTop, 42.6, cwMat);
      addBox(bGrp, sx0, y, 29.9, sx1, cheekTop, 30.35, cwMat);
      const steps = 13, rise = (-0.55 - y) / steps, run = (42.2 - 34.4) / steps;
      for (let i = 0; i < steps; i++) {
        addBox(bGrp, sx0, y, 34.4 + i*run, sx1 - 0.45, y + (i+1)*rise, 34.4 + (i+1)*run + 0.02, concFloor);
      }
      if (wallMode === 'full' || state.level !== 'basement') {
        for (const rz of [30.15, 36.2, 42.3]) addBox(bGrp, sx1-0.28, -0.35, rz, sx1-0.16, 2.8, rz+0.12, darkMet);
        addBox(bGrp, sx1-0.28, 2.68, 30.1, sx1-0.16, 2.82, 42.45, darkMet);
      }
    }

    // Steel Lally Columns, Overhead Steel I-Beam, Mechanicals & Interior Basement Stairs
    const colM = mats.get('blackmetal', '#3a3e44');
    for (const [px, pz] of [[13.2,30.0],[13.2,46.8],[13.2,60.0],[25.8,59.5],[18.2,68.8]]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, h - 0.6, 12), colM);
      post.position.set(px, y + (h - 0.6)/2, pz); post.castShadow = true; bGrp.add(post);
    }
    if (wallMode === 'full') {
      addBox(bGrp, 12.9, y+h-0.75, 22.8, 13.5, y+h, 69.0, colM);
      addBox(bGrp, 0.5, y+h-0.75, 50.5, 40.5, y+h, 51.1, colM);
    }
    // Dual Furnaces + Tankless Water Heater
    addBox(bGrp, 1.0, y, 43.2, 3.0, y+4.8, 45.2, mats.get('steel', '#8b9096'));
    addBox(bGrp, 1.2, y+4.8, 43.4, 2.8, y+h-0.2, 45.0, steelMat);
    addBox(bGrp, 1.0, y, 40.6, 2.6, y+4.6, 42.4, mats.get('steel', '#8b9096'));
    addBox(bGrp, 1.1, y+3.5, 38.4, 2.2, y+6.2, 39.8, ceramMat);

    // Interior Basement Stairs (X=3.6 at Y=-10 up to X=17.6 at Y=0)
    const bSteps = 16, bRise = (Y_MAIN - y) / bSteps, bRun = 14.0 / bSteps;
    const stairWood = mats.get('lvp', '#b9966c', 1, 1, 'Stair_Treads');
    for (let i = 0; i < bSteps; i++) {
      addBox(bGrp, 3.6 + i*bRun, y + (i+1)*bRise - 0.22, 47.05, 3.6 + (i+1)*bRun + 0.08, y + (i+1)*bRise, 50.35, stairWood);
    }
    addWall(bGrp, 3.0, 46.9, 18.0, 46.9, y, h, 0.35, [], '#c4aa8a');
    addWall(bGrp, 3.0, 50.6, 18.0, 50.6, y, h, 0.35, [], '#c4aa8a');

    if (showCeilings) {
      for (const [lx, lz] of [[12,60],[32,60],[14,34],[31,26],[8,16]]) addCanLight(bGrp, lx, y + h, lz);
    }

    if (state.options.ghostFutureBasement && !forExport) {
      const gh = Math.min(h, wallMode === 'full' ? 8.5 : 4.0);
      const gm = mats.get('flat', '#3b82f6', 1, 1, 'Future_Basement_Ghost', { transparent: true, opacity: 0.24 });
      addBox(bGrp, 0.7, y, 17.5, 13.0, y+gh, 17.8, gm, false, false);
      addBox(bGrp, 0.7, y, 22.8, 13.0, y+gh, 23.1, gm, false, false);
      addBox(bGrp, 13.0, y, 23.0, 13.3, y+gh, 37.8, gm, false, false);
      addBox(bGrp, 0.7, y, 37.8, 13.3, y+gh, 38.1, gm, false, false);
      addBox(bGrp, 25.6, y, 50.8, 25.9, y+gh, 68.8, gm, false, false);
      addBox(bGrp, 25.6, y, 58.0, 40.5, y+gh, 58.3, gm, false, false);
    }
  }

  // =========================================================================
  // C. MAIN FLOOR (9'-0" CEILING, 18'-1" 2-STORY GREAT ROOM, REAL MILLWORK)
  // =========================================================================
  if (showMain) {
    const mGrp = new THREE.Group(); mGrp.name = 'Main_Floor'; root.add(mGrp);
    const y = Y_MAIN, h = H_MAIN;
    const colH = (wallMode === 'full' || showRoof) ? h : (wallMode === 'cutaway' ? 4.1 : 1.4);

    // Subfloor structure (leaves open stairwell cutout at X=5.0..17.8, Z=47.0..50.6!)
    const subM = mats.get('drywall', '#dedbd5', 1, 1, 'Subfloor_Deck');
    addBox(mGrp, 0.0, y-0.95, 7.2, 13.4, y-0.02, 23.0, subM, false, true);
    addBox(mGrp, 0.0, y-0.95, 22.8, 23.2, y-0.02, 47.0, subM, false, true);
    addBox(mGrp, 0.0, y-0.95, 47.0, 5.0, y-0.02, 50.6, subM, false, true);
    addBox(mGrp, 17.8, y-0.95, 47.0, 23.2, y-0.02, 50.6, subM, false, true);
    addBox(mGrp, 23.0, y-0.95, 22.8, 41.0, y-0.02, 29.8, subM, false, true);
    addBox(mGrp, 0.0, y-0.95, 50.6, 41.0, y-0.02, 69.0, subM, false, true);
    addBox(mGrp, 0.0, y-0.95, 68.8, 25.8, y-0.02, 78.0, subM, false, true);
    addBox(mGrp, 5.8, y-0.95, 77.8, 25.8, y-0.02, 80.0, subM, false, true);

    // Finish Floors — True real-world tiling (6.3" wide-plank LVP, 12"×24" porcelain tile, fine plush residential carpet!)
    const fy = y + 0.02;
    const addFloorSlab = (x0, z0, x1, z1, kind, hex, name) => {
      const w = x1 - x0, d = z1 - z0;
      const sx = kind === 'lvp' ? 6.5 : (kind === 'tile' ? 4.0 : 2.2);
      const sy = kind === 'lvp' ? 4.2 : (kind === 'tile' ? 4.0 : 2.2);
      addBox(mGrp, x0, y-0.02, z0, x1, fy, z1, mats.get(kind, hex, Math.max(0.5, w / sx), Math.max(0.5, d / sy), name), false, true);
    };
    addFloorSlab(0.5,  50.6, 40.8, 68.8, 'lvp',    lvpHex,    'Floor_Main_LVP');
    addFloorSlab(2.8,  47.0, 5.0,  50.6, 'lvp',    lvpHex,    'Floor_Main_LVP');
    addFloorSlab(0.5,  68.8, 7.2,  77.8, 'lvp',    lvpHex,    'Floor_Main_LVP');
    addFloorSlab(18.2, 68.8, 25.8, 79.8, 'lvp',    lvpHex,    'Floor_Main_LVP');
    addFloorSlab(18.0, 23.0, 23.0, 50.8, 'lvp',    lvpHex,    'Floor_Main_LVP');
    addFloorSlab(12.4, 41.2, 18.0, 46.8, 'lvp',    lvpHex,    'Floor_Main_LVP');
    addFloorSlab(23.0, 23.0, 40.8, 29.6, 'lvp',    lvpHex,    'Floor_Main_LVP');
    addFloorSlab(0.5,  23.0, 18.0, 37.8, 'carpet', crpHex,    'Floor_Carpet');
    addFloorSlab(0.5,  38.0, 12.4, 46.8, 'carpet', crpHex,    'Floor_Carpet');
    addFloorSlab(7.2,  68.8, 18.2, 79.8, 'carpet', crpHex,    'Floor_Carpet');
    addFloorSlab(0.5,  7.4,  13.2, 22.8, 'tile',   '#f3f1ed', 'Floor_OwnerBath_Tile');

    // 3-Car Garage Concrete Slab + Mudroom Steps (sits cleanly above -0.55 exterior grade!)
    const gy = y - 0.45;
    const garConc = mats.get('concrete', '#c8c6c2', 6, 5, 'Garage_Slab');
    addBox(mGrp, 13.4, gy-0.35, 0.0, 44.8, gy, 22.8, garConc, false, true);
    addBox(mGrp, 23.6, gy, 21.3, 26.8, gy+0.22, 22.6, garConc);
    addBox(mGrp, 23.6, gy+0.22, 21.9, 26.8, y-0.02, 22.6, garConc);

    // Covered Patio & Front Covered Porch + Sleek Craftsman Bracketed Columns
    const patioConc = mats.get('concrete', '#d8d5cf', 4.5, 2.5, 'Patio_Concrete');
    addBox(mGrp, 23.0, y-0.55, 43.0, 41.0, y-0.04, 50.8, patioConc, false, true);
    addBox(mGrp, 40.2, y-0.04, 43.1, 40.75, y+colH, 43.65, trimMat);
    if (wallMode === 'full' || showRoof) addBox(mGrp, 23.2, y+h-0.58, 43.15, 40.85, y+h, 43.72, trimMat);

    addBox(mGrp, 25.8, y-0.55, 68.8, 41.0, y-0.04, 77.8, patioConc, false, true);
    addBox(mGrp, 31.2, y-0.55, 77.8, 35.8, y-0.28, 78.9, patioConc, false, true);
    for (const cx of [26.3, 33.4, 40.4]) {
      // Refined 5.5" full-height white Craftsman porch posts with slim base collar & sleek 45° knee braces!
      addBox(mGrp, cx-0.29, y-0.04, 77.05, cx+0.29, y+0.42, 77.63, trimMat);
      addBox(mGrp, cx-0.23, y+0.42, 77.11, cx+0.23, y+colH, 77.57, trimMat);
      if (wallMode === 'full' || showRoof) {
        const addBrace = (dirX) => {
          const br = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.17, 0.20), trimMat);
          br.position.set(cx + dirX * 0.58, y + h - 1.24, 77.34);
          br.rotation.z = dirX * (Math.PI / 4);
          br.castShadow = true; mGrp.add(br);
        };
        if (cx > 27.0) addBrace(-1);
        if (cx < 39.5) addBrace(1);
      }
    }
    if (wallMode === 'full' || showRoof) addBox(mGrp, 25.8, y+h-0.68, 77.06, 41.0, y+h, 77.64, trimMat);

    // Main Floor Exterior Walls
    addWall(mGrp, 0.25, 7.4, 0.25, 22.8, y, h, 0.55, [], wallHex, sidHex, 'siding', true, false, { id:'W-OBATH-W', label:"Owner's Bath West Wall", floor:'main' });
    addWall(mGrp, 0.25, 22.8, 0.25, 37.9, y, h, 0.55, [
      { pos: 5.1, w: 3.4, sill: 2.5, h: 5.0, type: 'window' },
      { pos: 10.1, w: 3.4, sill: 2.5, h: 5.0, type: 'window' },
    ], wallHex, sidHex, 'siding', true, false, { id:'W-OWNER-HEAD', label:"Owner's Suite Headboard Wall", floor:'main' });
    addWall(mGrp, 0.25, 37.9, 0.25, 50.8, y, h, 0.55, [], wallHex, sidHex, 'siding', true, false, { id:'W-WIC-W', label:"Owner's WIC West Wall", floor:'main' });
    addWall(mGrp, 0.25, 50.8, 0.25, 77.8, y, h, 0.55, [
      { pos: 4.6, w: 3.4, sill: 3.4, h: 4.0, type: 'window' },
      { pos: 14.1, w: 3.4, sill: 3.4, h: 4.0, type: 'window' },
    ], wallHex, sidHex, 'siding', true, false, { id:'W-KITCH-W', label:'Kitchen Range Wall', floor:'main' });

    addWall(mGrp, 0.25, 7.4, 13.4, 7.4, y, h, 0.55, [{ pos: 8.5, w: 3.8, sill: 4.6, h: 2.8, type: 'window' }], wallHex, sidHex, 'siding', true, true, { id:'W-OBATH-N', label:"Owner's Bath Tub/Shower Wall", floor:'main' });
    addWall(mGrp, 13.4, 0.25, 13.4, 22.8, y-0.65, h+0.65, 0.55, [], '#e4e2dd', sidHex, 'siding', true, false);
    addWall(mGrp, 13.4, 0.25, 44.8, 0.25, y-0.65, h+0.65, 0.55, [
      { pos: 10.0, w: 16.0, sill: 0.0, h: 8.0, type: 'garage', doorId: 'DG_DOUBLE' },
      { pos: 25.0, w: 9.0,  sill: 0.0, h: 8.0, type: 'garage', doorId: 'DG_SINGLE' },
    ], '#e4e2dd', sidHex, 'siding', true, true);
    addWall(mGrp, 44.8, 0.25, 44.8, 22.8, y-0.65, h+0.65, 0.55, [{ pos: 16.5, w: 3.0, sill: 0.0, h: 6.8, type: 'door', swing: -1, doorId: 'D_GAR_MAN' }], '#e4e2dd', sidHex, 'siding', true, true);
    addWall(mGrp, 40.8, 22.8, 44.8, 22.8, y-0.65, h+0.65, 0.55, [], '#e4e2dd', sidHex, 'siding', true, false);
    addWall(mGrp, 13.4, 22.8, 40.8, 22.8, y, h, 0.55, [{ pos: 11.8, w: 3.0, sill: 0.0, h: 6.8, type: 'door', swing: -1, doorId: 'D_GAR_MUD' }], wallHex, '#e4e2dd', 'drywall', false, false, { id:'W-MUD-N', label:'Mudroom & Laundry Back Wall', floor:'main' });

    addWall(mGrp, 40.8, 22.8, 40.8, 29.8, y, h, 0.55, [], wallHex, sidHex, 'siding', true, true, { id:'W-LAUN-E', label:'Laundry East Wall', floor:'main' });
    addWall(mGrp, 23.0, 29.8, 40.8, 29.8, y, h, 0.55, [
      { pos: 3.8, w: 3.2, sill: 2.6, h: 4.8, type: 'window' },
      { pos: 12.2, w: 4.0, sill: 2.6, h: 4.8, type: 'window' },
    ], wallHex, sidHex, 'siding', true, false, { id:'W-MUD-S', label:'Mudroom & Laundry Courtyard Wall', floor:'main' });
    addWall(mGrp, 23.0, 29.8, 23.0, 50.8, y, h, 0.55, [
      { pos: 4.5, w: 3.2, sill: 2.2, h: 5.5, type: 'window' },
      { pos: 10.5, w: 3.2, sill: 2.2, h: 5.5, type: 'window' },
      { pos: 18.0, w: 3.2, sill: 0.0, h: 7.2, type: 'extdoor', swing: -1, doorId: 'D_PATIO_EXT' },
    ], wallHex, sidHex, 'siding', true, true, { id:'W-HALL-E', label:'Gallery Hallway Courtyard Wall', floor:'main' });

    const isTwoStoryGR = (forExport || state.level === 'all') && (wallMode === 'full' || showRoof);
    const grBaseH = isTwoStoryGR ? 10.0 : h;
    addWall(mGrp, 23.0, 50.8, 40.8, 50.8, y, grBaseH, 0.55, [
      { pos: 6.5, w: 4.6, sill: 2.0, h: 5.6, type: 'window' },
      { pos: 13.0, w: 4.6, sill: 2.0, h: 5.6, type: 'window' },
    ], wallHex, sidHex, 'siding', true, true, { id:'W-GR-N', label:'Great Room Patio Wall', floor:'main' });
    addWall(mGrp, 40.8, 50.8, 40.8, 68.8, y, grBaseH, 0.55, [
      { pos: 3.5, w: 3.2, sill: 2.2, h: 5.5, type: 'window' },
      { pos: 14.5, w: 3.2, sill: 2.2, h: 5.5, type: 'window' },
    ], wallHex, sidHex, 'siding', true, true, { id:'W-GR-FP', label:'Great Room Fireplace Wall', floor:'main' });
    addWall(mGrp, 25.8, 68.8, 40.8, 68.8, y, grBaseH, 0.55, [
      { pos: 4.2, w: 3.6, sill: 2.0, h: 5.8, type: 'window' },
      { pos: 10.8, w: 3.6, sill: 2.0, h: 5.8, type: 'window' },
    ], wallHex, sidHex, 'siding', true, false, { id:'W-GR-S', label:'Great Room Front Porch Wall', floor:'main' });

    if (isTwoStoryGR) {
      addWall(mGrp, 23.0, 50.8, 40.8, 50.8, Y_SEC, H_SEC + 0.08, 0.55, [
        { pos: 6.5, w: 3.6, sill: 2.2, h: 4.0, type: 'window' },
        { pos: 13.0, w: 3.6, sill: 2.2, h: 4.0, type: 'window' },
      ], wallHex, sidHex, 'siding', true, true, { id:'W-GR-N', label:'Great Room Patio Wall', floor:'main' });
      addWall(mGrp, 40.8, 50.8, 40.8, 68.8, Y_SEC, H_SEC + 0.08, 0.55, [
        { pos: 3.5, w: 3.0, sill: 2.2, h: 4.0, type: 'window' },
        { pos: 14.5, w: 3.0, sill: 2.2, h: 4.0, type: 'window' },
      ], wallHex, sidHex, 'siding', true, true, { id:'W-GR-FP', label:'Great Room Fireplace Wall', floor:'main' });
      addWall(mGrp, 25.8, 68.8, 40.8, 68.8, Y_SEC, H_SEC + 0.08, 0.55, [
        { pos: 4.2, w: 2.8, sill: 2.2, h: 3.5, type: 'window' },
        { pos: 10.8, w: 2.8, sill: 2.2, h: 3.5, type: 'window' },
      ], wallHex, sidHex, 'siding', true, false, { id:'W-GR-S', label:'Great Room Front Porch Wall', floor:'main' });

      if (state.options.greatRoomBeams) {
        const beamM = mats.get('lvp', '#' + new THREE.Color(lvpHex).multiplyScalar(0.75).getHexString(), 3, 1, 'GreatRoom_Wood_Beams');
        // Sleek 6.5"×5.5" architectural ceiling beams (true residential proportions!)
        for (const bz of [54.2, 59.8, 65.4]) addBox(mGrp, 25.8, H_GREAT - 0.54, bz - 0.23, 40.6, H_GREAT, bz + 0.23, beamM);
        // Sculpted Matte Black Ceiling Fan suspended from 18'-1" ceiling
        const downrod = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 3.4, 10), darkMet);
        downrod.position.set(33.25, H_GREAT - 1.7, 59.75); mGrp.add(downrod);
        const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.35, 0.28, 18), darkMet);
        hub.position.set(33.25, H_GREAT - 3.45, 59.75); mGrp.add(hub);
        for (let b = 0; b < 5; b++) {
          const blade = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.035, 0.34), darkMet);
          const ba = (b / 5) * Math.PI * 2;
          blade.position.set(33.25 + Math.cos(ba) * 1.30, H_GREAT - 3.48, 59.75 + Math.sin(ba) * 1.30);
          blade.rotation.y = -ba;
          mGrp.add(blade);
        }
      }
    }

    // Great Room Fireplace Bump-In (Slim 1'-0" projection, finely layered stacked ledgestone, crisp 3.8" mantel & 2.5" hearth!)
    if (state.options.fireplaceBumpIn) {
      const fpH = isTwoStoryGR ? H_GREAT : (wallMode === 'full' ? h : (wallMode === 'cutaway' ? 4.1 : 1.4));
      const fpOv = state.wallOverrides['W-GR-FP:A'] || state.wallOverrides['W-GR-FP:B'] || state.wallOverrides['W-GR-FP'];
      const chHex = fpOv && fpOv.color ? fpOv.color : wallHex;
      const stoneM = mats.get('brick', '#9a8c7c', 2.0, 3.6, 'Fireplace_Ledgestone');
      addBox(mGrp, 39.45, y, 57.3, 40.5, y + Math.min(fpH, 4.95), 62.3, stoneM);
      if (fpH > 4.95) addBox(mGrp, 39.50, y+4.95, 57.35, 40.5, y+fpH, 62.25, mats.get('drywall', chHex, 1, 2, 'Fireplace_Chimney'));
      if (fpH > 4.6) addBox(mGrp, 38.98, y+4.64, 57.05, 40.5, y+4.96, 62.55, trimMat);
      addBox(mGrp, 39.15, y, 57.1, 40.5, y+0.22, 62.5, mats.get('quartz', '#c6c0b6', 1.5, 2.5, 'Fireplace_Hearth'));
      addBox(mGrp, 39.38, y+0.92, 58.35, 39.62, y+3.18, 61.25, darkMet);
      addBox(mGrp, 39.35, y+1.16, 58.70, 39.42, y+2.22, 60.90, mats.get('emissive', '#ff9d3b', 1, 1, 'Fireplace_Flame', { emissiveIntensity: 2.3 }), false, false);
    }

    // Front Brick Bay & Foyer Entry Door (hinged on South jamb swinging West into Foyer per C-Main.webp!)
    addWall(mGrp, 25.8, 68.8, 25.8, 79.8, y, isTwoStoryGR ? 10.6 : h, 0.55, [{ pos: 5.8, w: 3.4, sill: 0.0, h: 7.2, type: 'extdoor', hinge: 'end', swing: 1, doorId: 'D_FRONT_ENTRY' }], wallHex, brkHex, 'brick', true, true, { id:'W-FOY-E', label:'Foyer Entry Door Wall', floor:'main' });
    addWall(mGrp, 5.8, 79.8, 25.8, 79.8, y, isTwoStoryGR ? 10.0 : h, 0.55, [
      { pos: 4.2, w: 3.2, sill: 2.0, h: 5.8, type: 'window' },
      { pos: 7.8, w: 3.2, sill: 2.0, h: 5.8, type: 'window' },
      { pos: 16.0, w: 2.2, sill: 2.6, h: 4.8, type: 'window' },
    ], wallHex, brkHex, 'brick', true, false, { id:'W-FLEX-S', label:'Flex & Foyer Front Wall', floor:'main' });
    addWall(mGrp, 5.8, 77.8, 5.8, 79.8, y, isTwoStoryGR ? 10.0 : h, 0.55, [], wallHex, brkHex, 'brick', true, false);
    addWall(mGrp, 0.25, 77.8, 7.2, 77.8, y, isTwoStoryGR ? 10.0 : h, 0.55, [
      { pos: 3.85, w: 2.3, sill: 2.8, h: 4.6, type: 'window' }
    ], wallHex, sidHex, 'siding', true, false, { id:'W-PANTRY-S', label:"Butler's Pantry Window Wall", floor:'main' });

    // Main Floor Interior Walls (Enlarged Butler's Pantry w/ FULL-HEIGHT open doorway wall + Flex Room + aligned Stairwell)
    addWall(mGrp, 7.2, 68.8, 7.2, 79.8, y, h, 0.4, [], wallHex, null, 'drywall', false, false, { id:'W-FLEX-W', label:"Flex / Butler's Pantry Shared Wall", floor:'main' });
    addWall(mGrp, 7.2, 68.8, 18.2, 68.8, y, h, 0.4, [], wallHex, null, 'drywall', false, false, { id:'W-FLEX-N', label:'Kitchen Built-In Fridge & Cabinet Wall', floor:'main' });
    addWall(mGrp, 18.2, 68.8, 18.2, 79.8, y, h, 0.4, [
      { pos: 5.5, w: 5.4, sill: 0.0, h: 7.2, type: state.options.flexFrenchDoors ? 'french' : 'arch', doorId: 'DF_FLEX_FOY' }
    ], wallHex, null, 'drywall', false, false, { id:'W-FLEX-FOY', label:'Flex ↔ Foyer Entry Wall', floor:'main' });

    // Full-Height Split Wall from Kitchen to Butler's Pantry at Z=68.8 with crisp 3'-0" open cased doorway (X=3.1..6.1, no door!)
    addWall(mGrp, 0.25, 68.8, 7.2, 68.8, y, h, 0.4, [
      { pos: 4.35, w: 3.0, sill: 0.0, h: 7.8, type: 'arch' }
    ], wallHex, null, 'drywall', false, false, { id:'W-BUTLER-N', label:"Kitchen / Butler's Pantry Doorway Wall", floor:'main' });

    // North Kitchen / Stairwell Wall: solid behind West counter (X=0.25..2.85), aligned stairwell doorway (X=2.85..6.35), flush to Dining (X=6.35..18.0)!
    addWall(mGrp, 0.5, 46.8, 18.0, 46.8, y, h, 0.4, [], wallHex);
    addWall(mGrp, 2.85, 46.8, 2.85, 50.6, y, h, 0.35, [], wallHex);
    addWall(mGrp, 0.25, 50.6, 18.0, 50.6, y, h, 0.4, [
      { pos: 4.35, w: 3.5, sill: 0.0, h: 8.0, type: 'arch' }
    ], wallHex, null, 'drywall', false, false, { id:'W-KITCH-N', label:'Kitchen & Dining North Stair Wall', floor:'main' });

    // Main-to-2nd Staircase: Step 1 IS the full bottom landing platform (X=2.85..6.35), then 15 adjusted treads climb X=6.35..17.8 to 2nd floor!
    const mSteps = 16, mRise = (Y_SEC - y) / mSteps, mRun = (17.8 - 6.35) / (mSteps - 1);
    const mStairM = mats.get('lvp', lvpHex, 1, 1, 'Main_Stair_Treads');
    // Step 1: Raised bottom landing platform (walk up from kitchen onto platform, then turn East up stairs!)
    addBox(mGrp, 2.88, y + mRise - 0.16, 47.02, 6.38, y + mRise, 50.42, mStairM);
    addBox(mGrp, 2.88, y, 47.02, 6.35, y + mRise - 0.16, 50.36, trimMat, false, true);
    // Remaining 15 treads rising East from X=6.35 to X=17.8
    for (let i = 1; i < mSteps; i++) {
      const tx0 = 6.35 + (i - 1) * mRun;
      const tx1 = 6.35 + i * mRun;
      addBox(mGrp, tx0, y + (i + 1) * mRise - 0.18, 47.02, tx1 + 0.08, y + (i + 1) * mRise, 50.36, mStairM);
      addBox(mGrp, tx0, y + i * mRise, 47.02, tx0 + 0.08, y + (i + 1) * mRise - 0.16, 50.36, trimMat, false, true);
    }
    // Framed modern black-and-white art on North stairwell landing wall (visible through stairwell opening!)
    if (wallMode === 'full' || showRoof) {
      addBox(mGrp, 3.85, y + 4.35, 47.00, 5.65, y + 6.35, 47.10, darkMet);
      addBox(mGrp, 3.96, y + 4.46, 47.04, 5.54, y + 6.24, 47.12, mats.get('drywall', '#f5f3ef', 1, 1, 'Stair_Art_Mat'));
      addBox(mGrp, 4.32, y + 4.82, 47.08, 5.18, y + 5.88, 47.14, mats.get('drywall', '#485057', 1, 1, 'Stair_Art_Print'));
    }

    addWall(mGrp, 0.5, 37.9, 18.0, 37.9, y, h, 0.4, [
      { pos: 3.2, w: 2.8, sill: 0.0, h: 6.8, type: 'door', swing: -1, doorId: 'D_WIC' },
      { pos: 13.3, w: 2.2, sill: 0.0, h: 6.8, type: 'door', swing: -1, doorId: 'D_OWNER_LINEN' }
    ], wallHex, null, 'drywall', false, false, { id:'W-OWNER-S', label:"Owner's Suite South Wall", floor:'main' });
    addWall(mGrp, 12.4, 37.9, 12.4, 46.8, y, h, 0.35, [], wallHex);
    addWall(mGrp, 15.0, 37.9, 15.0, 41.2, y, h, 0.35, [], wallHex);
    addWall(mGrp, 12.4, 41.2, 18.0, 41.2, y, h, 0.35, [], wallHex);
    addWall(mGrp, 18.0, 37.9, 18.0, 46.8, y, h, 0.4, [{ pos: 6.0, w: 2.6, sill: 0.0, h: 6.8, type: 'door', hinge: 'end', swing: 1, doorId: 'D_PWDR' }], wallHex, null, 'drywall', false, false, { id:'W-HALL-W', label:'Gallery Hallway West Wall', floor:'main' });
    addWall(mGrp, 18.0, 23.0, 18.0, 37.9, y, h, 0.4, [{ pos: 12.8, w: 3.0, sill: 0.0, h: 6.8, type: 'door', hinge: 'end', swing: 1, doorId: 'D_OWNER_ENTRY' }], wallHex, null, 'drywall', false, false, { id:'W-OWNER-E', label:"Owner's Suite TV Wall", floor:'main' });
    addWall(mGrp, 0.5, 22.8, 13.4, 22.8, y, h, 0.4, [{ pos: 4.5, w: 3.0, sill: 0.0, h: 6.8, type: state.options.archedHallway ? 'arch' : 'door', swing: 1, doorId: 'D_OWNER_BATH' }], wallHex, null, 'drywall', false, false, { id:'W-OWNER-N', label:"Owner's Suite / Bath Wall", floor:'main' });
    addWall(mGrp, 3.9, 7.4, 3.9, 14.0, y, h, 0.35, [], wallHex);
    addWall(mGrp, 0.5, 14.0, 3.9, 14.0, y, h, 0.35, [{ pos: 1.7, w: 2.4, sill: 0.0, h: 6.8, type: 'door', swing: -1, doorId: 'D_OBATH_WC' }], wallHex);
    addWall(mGrp, 0.5, 17.8, 3.0, 17.8, y, h, 0.35, [], wallHex);
    addWall(mGrp, 3.0, 17.8, 3.0, 22.8, y, h, 0.35, [{ pos: 2.5, w: 2.4, sill: 0.0, h: 6.8, type: 'door', swing: 1, doorId: 'D_OBATH_LINEN' }], wallHex);

    if (!state.options.removeHallCloset) {
      addWall(mGrp, 18.0, 25.5, 23.0, 25.5, y, h, 0.35, [{ pos: 2.5, w: 3.2, sill: 0.0, h: 6.8, type: 'closet', swing: 1, doorId: 'D_HALL_CLOSET' }], wallHex);
    }
    addWall(mGrp, 23.0, 23.0, 23.0, 29.8, y, h, 0.4, [{ pos: 4.2, w: 3.6, sill: 0.0, h: 7.4, type: 'arch' }], wallHex);
    addWall(mGrp, 30.1, 23.0, 30.1, 29.8, y, h, 0.35, [{ pos: 4.8, w: 3.2, sill: 0.0, h: 7.4, type: state.options.archedHallway ? 'arch' : 'door', swing: 1, doorId: 'D_LAUNDRY' }], wallHex);
    if (state.options.archedHallway) {
      addWall(mGrp, 18.0, 50.8, 23.0, 50.8, y, h, 0.45, [{ pos: 2.5, w: 4.1, sill: 0.0, h: 7.6, type: 'arch' }], wallHex);
    }

    // ---- DESIGNER KITCHEN MILLWORK, MODEL-HOME BUTLER'S PANTRY, BUILT-IN FRIDGE WALL & ISLAND ----
    const fixGrp = new THREE.Group(); fixGrp.name = 'Main_Fixtures'; mGrp.add(fixGrp);
    const cntMat = mats.get('quartz', cntHex, 2, 2, 'Countertop_Quartz');
    const bksMat = mats.get('tile', '#f7f5f0', 18, 2.2, 'Kitchen_Backsplash_Tile');

    const CAB_KITCH_RANGE  = { id: 'CAB_KITCH_RANGE',  label: 'Kitchen Range Wall Cabinets',            floor: 'main' };
    const CAB_KITCH_FRIDGE = { id: 'CAB_KITCH_FRIDGE', label: 'Fridge & South Pantry Wall Cabinets',    floor: 'main' };
    const CAB_KITCH_ISLAND = { id: 'CAB_KITCH_ISLAND', label: 'Kitchen Island Cabinets',                floor: 'main', defaultKey: 'islandCabinets' };
    const CAB_BUTLER_WEST  = { id: 'CAB_BUTLER_WEST',  label: "Butler's Pantry Oven & Drawer Cabinets", floor: 'main' };
    const CAB_BUTLER_EAST  = { id: 'CAB_BUTLER_EAST',  label: "Butler's Pantry Tall Double Cabinet",    floor: 'main' };

    // 1. West Kitchen Counter (true 24" base cabs, 25.5" 3cm quartz slab; ends cleanly at North side of full-height Butler's Pantry wall Z=68.60)
    addShakerCab(fixGrp, 0.55, y, 50.85, 2.55, y+2.90, 58.2, cabHex, '+x', CAB_KITCH_RANGE);
    addBox(fixGrp, 0.55, y+2.90, 50.85, 2.67, y+3.00, 58.2, cntMat);
    addShakerCab(fixGrp, 0.55, y, 61.0, 2.55, y+2.90, 68.60, cabHex, '+x', CAB_KITCH_RANGE);
    addBox(fixGrp, 0.55, y+2.90, 61.0, 2.67, y+3.00, 68.60, cntMat);

    // Subway tile backsplash CLIPPED CLEANLY AROUND BOTH WEST WINDOWS (Win1 Z=53.7..57.1, Win2 Z=63.2..66.6, sill=3.40!)
    {
      const bksLow = y + Math.min(wallMode === 'low' ? 3.2 : 3.36, 3.36);
      const bksFull = y + Math.min(wallMode === 'low' ? 3.2 : 4.65, 4.65);
      const bksRange = y + Math.min(wallMode === 'low' ? 3.2 : (state.options.chefKitchen ? 5.30 : 4.85), 5.30);
      // 4" low sill backsplash strip continuously below window sills (Y=3.00..3.36)
      addBox(fixGrp, 0.53, y+3.00, 50.85, 0.59, bksLow, 68.60, bksMat, false, true);
      // Full-height tile ONLY on solid wall zones outside windows (never covers window glass or trim!)
      if (bksFull > bksLow + 0.02) {
        addBox(fixGrp, 0.53, bksLow, 50.85, 0.59, bksFull, 53.55, bksMat, false, true);
        addBox(fixGrp, 0.53, bksLow, 57.25, 0.59, bksRange, 63.05, bksMat, false, true);
        addBox(fixGrp, 0.53, bksLow, 66.75, 0.59, bksFull, 68.60, bksMat, false, true);
      }
    }

    // Slide-in 30" Stainless Gas Range with cooktop grates, glass oven window & stainless handle
    addBox(fixGrp, 0.58, y, 58.3, 2.68, y+3.00, 60.9, steelMat);
    addBox(fixGrp, 0.72, y+3.00, 58.48, 2.55, y+3.06, 60.72, darkMet);
    addBox(fixGrp, 2.66, y+0.85, 58.62, 2.72, y+2.25, 60.58, mats.get('glass', '#181c22', 1, 1, 'Oven_Glass', { opacity: 0.90 }));
    addBox(fixGrp, 2.72, y+2.42, 58.55, 2.80, y+2.48, 60.65, steelMat);

    if (wallMode === 'full' || showRoof) {
      // No upper cabinets on West Kitchen window wall — clean open windows flanking sleek stainless range hood!
      if (state.options.chefKitchen) {
        addBox(fixGrp, 0.55, y+5.30, 58.2, 2.05, y+5.88, 61.0, steelMat);
        addBox(fixGrp, 0.55, y+5.88, 59.08, 1.42, y+h, 60.12, steelMat);
      } else {
        addBox(fixGrp, 0.55, y+4.85, 58.3, 1.65, y+6.15, 60.9, steelMat);
      }
      // Sculpted Matte-Black Acadia Island Pendants (centered directly over slimmer island at X=8.18)
      for (const pz of [56.7, 59.9]) {
        const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, h - 6.25, 8), darkMet);
        rod.position.set(8.18, y + 6.25 + (h - 6.25)/2, pz); fixGrp.add(rod);
        const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.42, 0.54, 22, 1, true), darkMet);
        shade.material.side = THREE.DoubleSide;
        shade.position.set(8.18, y + 5.98, pz); shade.castShadow = true; fixGrp.add(shade);
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 10), warmLens);
        bulb.position.set(8.18, y + 5.79, pz); fixGrp.add(bulb);
      }
      // Dining Room Modern 6-Globe Chandelier (refined ring & 3.5" warm globes centered at X=18.6, Z=58.4!)
      const drod = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, h - 6.35, 10), darkMet);
      drod.position.set(18.6, y + 6.35 + (h - 6.35)/2, 58.4); fixGrp.add(drod);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.22, 0.028, 10, 28), darkMet);
      ring.rotation.x = Math.PI / 2; ring.position.set(18.6, y + 6.35, 58.4); fixGrp.add(ring);
      for (let g = 0; g < 6; g++) {
        const ga = (g / 6) * Math.PI * 2;
        const globe = new THREE.Mesh(new THREE.SphereGeometry(0.135, 12, 8), warmLens);
        globe.position.set(18.6 + Math.cos(ga) * 1.22, y + 6.49, 58.4 + Math.sin(ga) * 1.22);
        fixGrp.add(globe);
      }
    }

    // 2. MODEL-HOME BUTLER'S PANTRY (X=0.55..7.00, Z=69.0..77.5): Built-in Wall Oven Tower + Lower Drawer Banks + Prep Sink + East Tall Double Cabinet!
    {
      const pTallH = wallMode === 'low' ? 1.4 : (wallMode === 'cutaway' ? 4.1 : 8.35);
      // 2A. West Wall Oven Tower (Z=69.05..71.75): Lower drawer cabinet + Built-in Stainless Wall Oven + Upper Shaker cabinet
      addShakerCab(fixGrp, 0.55, y, 69.05, 2.55, y + Math.min(pTallH, 2.62), 71.75, cabHex, '+x', CAB_BUTLER_WEST, { drawers: true, drawerRows: 2, bays: 1 });
      if (pTallH > 2.7) {
        const ovenTop = Math.min(pTallH, 4.95);
        // Side/back oven tower enclosure tagged to CAB_BUTLER_WEST
        const ovenCabM = mats.get('cabinet', resolveCabHex(CAB_BUTLER_WEST, cabHex), 1, 1, 'Cabinet_Shaker');
        const ovenEnc = new THREE.Group(); ovenEnc.userData.cabinetCluster = CAB_BUTLER_WEST; fixGrp.add(ovenEnc);
        addBox(ovenEnc, 0.55, y + 2.62, 69.05, 2.55, y + ovenTop, 69.18, ovenCabM);
        addBox(ovenEnc, 0.55, y + 2.62, 71.62, 2.55, y + ovenTop, 71.75, ovenCabM);
        // Stainless Built-In Wall Oven face, dark viewing glass, control bar & sleek handle
        addBox(fixGrp, 0.62, y + 2.62, 69.18, 2.58, y + ovenTop, 71.62, steelMat);
        if (ovenTop > 3.8) {
          addBox(fixGrp, 2.56, y + 2.95, 69.42, 2.62, y + Math.min(ovenTop - 0.55, 4.30), 71.38, mats.get('glass', '#181c22', 1, 1, 'Oven_Glass', { opacity: 0.92 }));
          addBox(fixGrp, 2.56, y + Math.min(ovenTop - 0.42, 4.48), 69.30, 2.61, y + ovenTop - 0.08, 71.50, darkMet);
          addBox(fixGrp, 2.62, y + Math.min(ovenTop - 0.50, 4.38), 69.45, 2.71, y + Math.min(ovenTop - 0.44, 4.44), 71.35, steelMat);
        }
      }
      if (wallMode === 'full' || showRoof) {
        addShakerCab(fixGrp, 0.55, y + 4.95, 69.05, 2.55, y + 8.35, 71.75, cabHex, '+x', CAB_BUTLER_WEST, { base: false, toeKick: false, bays: 2 });
        addBox(fixGrp, 0.55, y + 8.35, 69.02, 2.58, y + 8.54, 71.78, trimMat);
      }

      // 2B. West Lower Drawer-Bank Base Cabinets + 3cm Quartz + Subway Tile Backsplash + Undermount Prep Sink (Z=71.75..77.45)
      addShakerCab(fixGrp, 0.55, y, 71.75, 2.55, y + 2.90, 77.45, cabHex, '+x', CAB_BUTLER_WEST, { drawers: true, drawerRows: 3, bays: 2 });
      addBox(fixGrp, 0.55, y + 2.90, 71.75, 2.67, y + 3.00, 77.45, cntMat);
      addBox(fixGrp, 0.53, y + 3.00, 71.75, 0.59, y + Math.min(wallMode === 'low' ? 3.2 : 4.65, 4.65), 77.45, bksMat, false, true);
      // Butler's Pantry Undermount Prep Sink & Matte-Black Gooseneck Faucet (Z=74.8..76.4)
      addBox(fixGrp, 1.05, y + 2.92, 74.8, 2.20, y + 3.02, 76.4, darkMet);
      const pFaucet = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.84, y + 3.00, 75.6),
        new THREE.Vector3(0.84, y + 3.82, 75.6),
        new THREE.Vector3(1.06, y + 4.02, 75.6),
        new THREE.Vector3(1.26, y + 3.80, 75.6),
      ]);
      fixGrp.add(new THREE.Mesh(new THREE.TubeGeometry(pFaucet, 12, 0.022, 8, false), darkMet));

      // Floating oak display shelves & pendant light in Butler's Pantry
      if (wallMode === 'full' || showRoof) {
        for (const sy of [4.65, 5.85, 7.05]) addBox(fixGrp, 0.55, y + sy, 72.0, 1.45, y + sy + 0.08, 77.2, mats.get('lvp', lvpHex, 1, 1, 'Pantry_Shelf'));
        const prod = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.85, 8), darkMet);
        prod.position.set(4.15, y + h - 0.92, 73.4); fixGrp.add(prod);
        const pshade = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.36, 0.52, 18, 1, true), mats.get('glass', '#fff8eb', 1, 1, 'Pantry_Pendant_Glass', { opacity: 0.45 }));
        pshade.material.side = THREE.DoubleSide; pshade.position.set(4.15, y + h - 1.98, 73.4); fixGrp.add(pshade);
        const pbulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 8), warmLens);
        pbulb.position.set(4.15, y + h - 2.00, 73.4); fixGrp.add(pbulb);
      }

      // 2C. East Wall Tall Floor-to-Ceiling Double Shaker Pantry Cabinet (X=5.65..7.00, Z=71.5..76.8, facing West -x!)
      addShakerCab(fixGrp, 5.65, y, 71.5, 7.00, y + pTallH, 76.8, cabHex, '-x', CAB_BUTLER_EAST, { tallSplit: true, bays: 2 });
      if (wallMode === 'full' || showRoof) {
        addBox(fixGrp, 5.60, y + 8.35, 71.45, 7.02, y + 8.54, 76.85, trimMat);
      }
      colliders.push({ floor: 'main', x0: 5.60, z0: 71.40, x1: 7.05, z1: 76.90, doorId: null });
    }

    // 3. South Kitchen Wall of Built-In Shaker Cabinets + Counter-Depth Refrigerator MOVED TO WEST (LEFT) END (X=7.35..17.75, Z=66.60..68.60)
    {
      const wallCabH = wallMode === 'low' ? 1.4 : (wallMode === 'cutaway' ? 4.1 : 8.35);
      const frH = wallMode === 'low' ? 1.4 : (wallMode === 'cutaway' ? 4.1 : 6.0);
      const frCabM = mats.get('cabinet', resolveCabHex(CAB_KITCH_FRIDGE, cabHex), 1, 1, 'Cabinet_Shaker');

      // WEST / LEFT END (X=7.35..10.75): Counter-Depth Stainless French-Door Refrigerator right next to kitchen cooking area!
      const frEnc = new THREE.Group(); frEnc.userData.cabinetCluster = CAB_KITCH_FRIDGE; fixGrp.add(frEnc);
      addBox(frEnc, 7.35, y, 66.60, 7.47, y + wallCabH, 68.60, frCabM);
      addBox(frEnc, 10.63, y, 66.60, 10.75, y + wallCabH, 68.60, frCabM);
      addBox(fixGrp, 7.47, y, 66.60, 10.63, y + frH, 68.60, steelMat);
      if (frH > 3.5) {
        addBox(fixGrp, 9.03, y + 2.0, 66.56, 9.07, y + frH, 66.60, darkMet, false, false);
        addBox(fixGrp, 8.83, y + 3.05, 66.48, 8.88, y + 5.0, 66.58, steelMat);
        addBox(fixGrp, 9.22, y + 3.05, 66.48, 9.27, y + 5.0, 66.58, steelMat);
        addBox(fixGrp, 7.47, y + 1.98, 66.56, 10.63, y + 2.02, 66.60, darkMet, false, false);
        addBox(fixGrp, 8.05, y + 1.62, 66.48, 10.05, y + 1.67, 66.58, steelMat);
      }
      if (wallMode === 'full' || showRoof) {
        addShakerCab(fixGrp, 7.42, y + 6.05, 66.60, 10.68, y + 8.35, 68.60, cabHex, '-z', CAB_KITCH_FRIDGE, { base: false, toeKick: false, bays: 2 });
      }
      // CENTER & EAST (X=10.75..17.75): Twin Floor-to-Ceiling Tall Shaker Pantry Cabinets
      addShakerCab(fixGrp, 10.75, y, 66.60, 14.25, y + wallCabH, 68.60, cabHex, '-z', CAB_KITCH_FRIDGE, { tallSplit: true, bays: 2 });
      addShakerCab(fixGrp, 14.28, y, 66.60, 17.75, y + wallCabH, 68.60, cabHex, '-z', CAB_KITCH_FRIDGE, { tallSplit: true, bays: 2 });
      // Clean crown molding top cap in full height
      if (wallMode === 'full' || showRoof) {
        addBox(fixGrp, 7.30, y + 8.35, 66.55, 17.80, y + 8.54, 68.62, trimMat);
      }
      colliders.push({ floor: 'main', x0: 7.30, z0: 66.50, x1: 17.80, z1: 68.65, doorId: null });
    }

    // 4. Blueprint-Proportional Kitchen Island (3'-4" x 7'-2" 3cm quartz slab, 2'-3" base + 12" seating overhang, sleek gooseneck faucet!)
    addShakerCab(fixGrp, 6.60, y, 54.8, 8.85, y+2.90, 61.8, islHex, '-x', CAB_KITCH_ISLAND);
    addBox(fixGrp, 6.50, y+2.90, 54.7, 9.85, y+3.00, 61.9, cntMat);
    addBox(fixGrp, 7.05, y+2.92, 57.0, 8.45, y+3.02, 59.4, darkMet);
    const faucetCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(8.65, y+3.00, 58.2),
      new THREE.Vector3(8.65, y+3.92, 58.2),
      new THREE.Vector3(8.44, y+4.14, 58.2),
      new THREE.Vector3(8.22, y+3.90, 58.2),
    ]);
    fixGrp.add(new THREE.Mesh(new THREE.TubeGeometry(faucetCurve, 14, 0.025, 8, false), darkMet));

    // ---- OWNER'S BATH SPA SUITE (SCULPTED FREESTANDING OVAL TUB, FRAMELESS GLASS SHOWER, MIRRORS & SCONCES) ----
    addBox(fixGrp, 4.1, y, 7.7, 9.3, y+0.20, 13.8, mats.get('tile', '#eae7e1', 4.5, 4.5, 'Shower_Floor_Tile'), false, true);
    const shwrH = wallMode === 'low' ? 1.4 : (wallMode === 'cutaway' ? 4.0 : 7.4);
    addBox(fixGrp, 4.1, y+0.20, 13.68, 9.3, y+shwrH, 13.76, shwrGlass, false, false);
    addBox(fixGrp, 4.1, y+0.20, 13.66, 4.15, y+shwrH, 13.78, darkMet);
    addBox(fixGrp, 9.25, y+0.20, 13.66, 9.3, y+shwrH, 13.78, darkMet);
    if (shwrH > 6.5) {
      // Sleek matte black rain showerhead
      addBox(fixGrp, 6.67, y+7.0, 7.7, 6.73, y+7.06, 8.75, darkMet);
      const rain = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.05, 18), darkMet);
      rain.position.set(6.7, y+6.96, 8.75); fixGrp.add(rain);
    }

    // Sculpted Elliptical Freestanding Soaking Tub via LatheGeometry!
    const tubPts = [
      new THREE.Vector2(0.0, 0.0), new THREE.Vector2(0.88, 0.0), new THREE.Vector2(1.02, 0.45),
      new THREE.Vector2(1.16, 1.35), new THREE.Vector2(1.22, 1.92), new THREE.Vector2(1.10, 1.96),
      new THREE.Vector2(1.04, 1.86), new THREE.Vector2(0.92, 0.35), new THREE.Vector2(0.0, 0.35)
    ];
    const tubMesh = new THREE.Mesh(new THREE.LatheGeometry(tubPts, 28), ceramMat);
    tubMesh.scale.set(1.05, 1.0, 1.98);
    tubMesh.position.set(11.3, y, 10.8);
    tubMesh.castShadow = true; tubMesh.receiveShadow = true;
    fixGrp.add(tubMesh);
    // Sleek floor-mounted matte black tub filler
    const fillerCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(12.65, y, 10.8), new THREE.Vector3(12.65, y+2.42, 10.8), new THREE.Vector3(12.28, y+2.54, 10.8), new THREE.Vector3(12.08, y+2.34, 10.8)
    ]);
    fixGrp.add(new THREE.Mesh(new THREE.TubeGeometry(fillerCurve, 12, 0.032, 8, false), darkMet));

    // Double Vanity (true 21" bath depth + 3cm Quartz + Porcelain Undermount Sinks + Slim Framed Mirrors + Designer Sconces)
    addShakerCab(fixGrp, 11.40, y, 14.2, 13.15, y+2.84, 22.4, cabHex, '-x', { id: 'CAB_OWNER_BATH', label: "Owner's Bath Double Vanity", floor: 'main' });
    addBox(fixGrp, 11.32, y+2.84, 14.12, 13.20, y+2.95, 22.48, cntMat);
    for (const sz of [16.4, 20.2]) {
      const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.38, 0.12, 18), ceramMat);
      bowl.scale.set(1.0, 1.0, 1.32); bowl.position.set(12.18, y+2.93, sz); fixGrp.add(bowl);
      addBox(fixGrp, 12.74, y+2.95, sz-0.024, 12.80, y+3.36, sz+0.024, darkMet);
      addBox(fixGrp, 12.46, y+3.30, sz-0.022, 12.80, y+3.36, sz+0.022, darkMet);
      if (wallMode === 'full' || showRoof) {
        addBox(fixGrp, 13.06, y+3.72, sz-1.12, 13.14, y+6.45, sz+1.12, darkMet);
        addBox(fixGrp, 13.02, y+3.80, sz-1.04, 13.08, y+6.37, sz+1.04, mirrorMat, false, false);
        addBox(fixGrp, 13.04, y+6.72, sz-0.55, 13.14, y+6.82, sz+0.55, darkMet);
        for (const ox of [-0.36, 0.36]) {
          const sconce = new THREE.Mesh(new THREE.SphereGeometry(0.115, 12, 8), warmLens);
          sconce.position.set(12.92, y+6.88, sz + ox); fixGrp.add(sconce);
        }
      }
    }
    // Smooth Sculpted Toilets (Owner's Bath + Powder)
    const addToilet = (tx, tz, rotY) => {
      const tg = new THREE.Group(); tg.position.set(tx, y, tz); tg.rotation.y = rotY;
      const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.44, 1.32, 18), ceramMat);
      bowl.scale.set(1.0, 1.0, 1.32); bowl.position.set(0, 0.66, 0.42); bowl.castShadow = true; tg.add(bowl);
      addBox(tg, -0.50, 1.28, -0.50, 0.50, 2.42, 0.12, ceramMat);
      fixGrp.add(tg);
    };
    addToilet(2.15, 8.6, 0);
    addToilet(15.55, 45.8, Math.PI);

    // Owner's W.I.C. Built-In Wrap-Around Closet Shelving & Hanging Rods + Linen Shelves
    {
      const shelfM = mats.get('trim', '#f2efe9', 1, 1, 'Closet_Shelf');
      const maxS = (wallMode === 'full' || showRoof) ? 7.2 : (wallMode === 'cutaway' ? 3.9 : 1.3);
      if (maxS >= 5.5) {
        addBox(fixGrp, 0.55, y+5.5, 38.2, 1.75, y+5.59, 46.5, shelfM);
        addBox(fixGrp, 0.55, y+5.5, 45.3, 12.15, y+5.59, 46.5, shelfM);
        addBox(fixGrp, 10.95, y+5.5, 38.2, 12.15, y+5.59, 46.5, shelfM);
        addBox(fixGrp, 1.35, y+5.14, 38.4, 1.40, y+5.20, 45.2, darkMet);
        addBox(fixGrp, 1.4, y+5.14, 45.55, 11.2, y+5.20, 45.60, darkMet);
        addBox(fixGrp, 11.24, y+5.14, 38.4, 11.30, y+5.20, 45.2, darkMet);
      }
      for (const sy of [1.4, 2.7, 4.0, 5.3, 6.6]) {
        if (sy > maxS) break;
        addBox(fixGrp, 0.55, y+sy, 18.0, 2.65, y+sy+0.08, 22.5, shelfM);
        addBox(fixGrp, 12.6, y+sy, 38.2, 14.8, y+sy+0.08, 41.0, shelfM);
      }
    }

    // Powder Vanity (true 18" sleek depth + 3cm Quartz + Porcelain Sink + Slim Faucet + Framed Mirror & Twin Sconce)
    addShakerCab(fixGrp, 12.60, y, 42.2, 14.05, y+2.80, 44.5, cabHex, '+x', { id: 'CAB_POWDER', label: 'Powder Room Vanity', floor: 'main' });
    addBox(fixGrp, 12.60, y+2.80, 42.12, 14.12, y+2.91, 44.58, cntMat);
    {
      const pBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.40, 0.34, 0.12, 18), ceramMat);
      pBowl.scale.set(1.0, 1.0, 1.28); pBowl.position.set(13.45, y+2.89, 43.35); fixGrp.add(pBowl);
      addBox(fixGrp, 12.88, y+2.91, 43.325, 12.94, y+3.28, 43.375, darkMet);
      addBox(fixGrp, 12.88, y+3.23, 43.325, 13.22, y+3.29, 43.375, darkMet);
      if (wallMode === 'full' || showRoof) {
        addBox(fixGrp, 12.58, y+3.62, 42.46, 12.66, y+6.18, 44.24, darkMet);
        addBox(fixGrp, 12.64, y+3.70, 42.54, 12.70, y+6.10, 44.16, mirrorMat, false, false);
        addBox(fixGrp, 12.58, y+6.45, 42.85, 12.68, y+6.55, 43.85, darkMet);
        for (const oz of [-0.32, 0.32]) {
          const pSconce = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 8), warmLens);
          pSconce.position.set(12.80, y+6.60, 43.35 + oz); fixGrp.add(pSconce);
        }
      }
    }

    // Mudroom Built-In Bench w/ Cubbies & Coat Hooks + Laundry Cabinets & Front-Load Washer/Dryer!
    const mudWood = mats.get('lvp', '#9e7c58', 1, 1, 'Mudroom_Bench');
    addBox(fixGrp, 26.8, y, 23.1, 29.9, y+1.55, 24.85, mudWood);
    const CAB_LAUNDRY = { id: 'CAB_LAUNDRY', label: 'Laundry Room Cabinets', floor: 'main' };
    if (wallMode === 'full' || showRoof) {
      addBox(fixGrp, 26.8, y+1.55, 23.08, 29.9, y+6.75, 23.18, trimMat);
      addBox(fixGrp, 26.8, y+5.85, 23.1, 29.9, y+6.85, 24.35, trimMat);
      for (const hx of [27.35, 28.0, 28.65, 29.3]) {
        addBox(fixGrp, hx-0.035, y+4.4, 23.18, hx+0.035, y+4.64, 23.34, darkMet);
      }
      // Upper Shaker Laundry Cabinets above counter + washer/dryer!
      addShakerCab(fixGrp, 30.4, y+5.0, 23.1, 39.3, y+7.85, 24.25, cabHex, '+z', CAB_LAUNDRY, { base: false, toeKick: false });
    }
    addShakerCab(fixGrp, 30.4, y, 23.1, 33.4, y+2.90, 25.3, cabHex, '+z', CAB_LAUNDRY);
    addBox(fixGrp, 30.32, y+2.90, 23.1, 33.48, y+3.01, 25.38, cntMat);
    // Front-Load Washer & Dryer with recessed circular glass porthole doors & dark control panels
    for (const wx of [35.1, 38.0]) {
      addBox(fixGrp, wx-1.3, y, 23.2, wx+1.3, y+3.2, 25.8, ceramMat);
      addBox(fixGrp, wx-1.26, y+2.68, 25.76, wx+1.26, y+3.14, 25.86, darkMet);
      const drumRim = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.82, 0.14, 22), darkMet);
      drumRim.rotation.x = Math.PI / 2; drumRim.position.set(wx, y+1.45, 25.80); fixGrp.add(drumRim);
      const drumGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.64, 0.18, 20), mats.get('glass', '#1f2833', 1, 1, 'Washer_Glass', { opacity: 0.78 }));
      drumGlass.rotation.x = Math.PI / 2; drumGlass.position.set(wx, y+1.45, 25.82); fixGrp.add(drumGlass);
    }

    // Main Floor Ceilings + Recessed Ceiling Can Lights (shown in Walkthrough, Roof & GLB export!)
    if (showCeilings) {
      const ceilM = mats.get('drywall', '#faf9f6', 4, 4, 'Ceiling_White');
      // Ceiling over Owner's Wing, Mudroom, Laundry, Garage, Kitchen, Dining, Foyer, Flex (leaves 2-story Great Room OPEN above!)
      addBox(mGrp, 0.3, y+h, 7.4, 13.4, y+h+0.25, 22.8, ceilM, false, true);
      addBox(mGrp, 0.3, y+h, 22.8, 40.8, y+h+0.25, 29.8, ceilM, false, true);
      addBox(mGrp, 0.3, y+h, 29.8, 23.0, y+h+0.25, 46.8, ceilM, false, true);
      addBox(mGrp, 0.3, y+h, 50.6, 25.8, y+h+0.25, 68.8, ceilM, false, true);
      addBox(mGrp, 0.3, y+h, 68.8, 25.8, y+h+0.25, 79.8, ceilM, false, true);
      addBox(mGrp, 13.4, y+h, 0.3, 44.8, y+h+0.25, 22.8, ceilM, false, true);
      // 2-Story Great Room Ceiling at 18'-1"!
      addBox(mGrp, 25.8, y+H_GREAT, 50.8, 40.8, y+H_GREAT+0.25, 68.8, ceilM, false, true);
      // Recessed Can Lights across Main Floor
      for (const [lx, lz] of [[5.2,56],[5.2,64],[18.2,55],[18.2,65],[22.0,74],[12.0,74],[9.5,30],[7.0,16],[20.5,38],[26.5,26.5],[35.0,26.5]]) {
        addCanLight(mGrp, lx, y + h, lz);
      }
      for (const [lx, lz] of [[29.5,55],[37.0,55],[29.5,64.5],[37.0,64.5]]) {
        addCanLight(mGrp, lx, y + H_GREAT, lz);
      }
    }
  }

  // =========================================================================
  // D. SECOND FLOOR (8'-0" CEILINGS, LOFT OVERLOOKING 2-STORY GREAT ROOM)
  // =========================================================================
  if (showSec) {
    const sGrp = new THREE.Group(); sGrp.name = 'Second_Floor'; root.add(sGrp);
    const y = Y_SEC, h = H_SEC;
    const subM = mats.get('drywall', '#e2dfd9', 1, 1, 'Second_Subfloor');
    addBox(sGrp, 0.0, y-0.95, 35.5, 23.2, y-0.02, 47.0, subM, false, true);
    addBox(sGrp, 0.0, y-0.95, 47.0, 4.2, y-0.02, 50.8, subM, false, true);
    addBox(sGrp, 17.8, y-0.95, 47.0, 23.2, y-0.02, 50.8, subM, false, true);
    addBox(sGrp, 0.0, y-0.95, 50.6, 25.8, y-0.02, 69.0, subM, false, true);
    addBox(sGrp, 0.0, y-0.95, 68.8, 18.6, y-0.02, 78.0, subM, false, true);
    addBox(sGrp, 5.8, y-0.95, 77.8, 18.6, y-0.02, 80.0, subM, false, true);

    const fy = y + 0.02;
    const add2FFloorSlab = (x0, z0, x1, z1, kind, hex, name) => {
      const w = x1 - x0, d = z1 - z0;
      const sx = kind === 'tile' ? 4.0 : 2.2;
      const sy = kind === 'tile' ? 4.0 : 2.2;
      addBox(sGrp, x0, y-0.02, z0, x1, fy, z1, mats.get(kind, hex, Math.max(0.5, w / sx), Math.max(0.5, d / sy), name), false, true);
    };
    add2FFloorSlab(5.9,  35.7, 22.8, 46.8, 'carpet', crpHex,    'Floor_2F_Carpet');
    add2FFloorSlab(17.8, 46.8, 23.0, 50.8, 'carpet', crpHex,    'Floor_2F_Carpet');
    add2FFloorSlab(0.5,  50.8, 25.7, 68.8, 'carpet', crpHex,    'Floor_2F_Carpet');
    add2FFloorSlab(5.9,  68.8, 18.3, 79.8, 'carpet', crpHex,    'Floor_2F_Carpet');
    add2FFloorSlab(0.5,  35.7, 5.8,  46.8, 'tile',   '#f3f1ed', 'Floor_Bath_Tile');
    add2FFloorSlab(0.5,  62.6, 5.8,  77.6, 'tile',   '#f3f1ed', 'Floor_Bath_Tile');

    addWall(sGrp, 0.25, 35.5, 23.0, 35.5, y, h, 0.55, [{ pos: 18.5, w: 3.4, sill: 2.2, h: 4.5, type: 'window' }], wallHex, sidHex, 'siding', true, true, { id:'W-BED4-N', label:'Bedroom 4 North Wall', floor:'second' });
    addWall(sGrp, 23.0, 35.5, 23.0, 50.8, y, h, 0.55, [
      { pos: 4.5, w: 3.0, sill: 2.2, h: 4.5, type: 'window' },
      { pos: 8.8, w: 3.0, sill: 2.2, h: 4.5, type: 'window' },
    ], wallHex, sidHex, 'siding', true, true, { id:'W-BED4-E', label:'Bedroom 4 East Wall', floor:'second' });
    addWall(sGrp, 0.25, 35.5, 0.25, 77.8, y, h, 0.55, [
      { pos: 4.8,  w: 2.2, sill: 3.8, h: 2.8, type: 'window' },
      { pos: 21.0, w: 3.4, sill: 2.2, h: 4.5, type: 'window' },
      { pos: 35.5, w: 2.2, sill: 3.8, h: 2.8, type: 'window' },
    ], wallHex, sidHex, 'siding', true, false, { id:'W-2F-W', label:'2nd Floor West Wall (Bath 3/Bed 3/Bath 2)', floor:'second' });
    addWall(sGrp, 0.25, 77.8, 5.8, 77.8, y, h, 0.55, [], wallHex, sidHex, 'siding', true, false);
    addWall(sGrp, 5.8, 77.8, 5.8, 79.8, y, h, 0.55, [], wallHex, brkHex, 'brick', true, false);
    addWall(sGrp, 5.8, 79.8, 18.4, 79.8, y, h, 0.55, [
      { pos: 4.2, w: 3.2, sill: 2.0, h: 4.8, type: 'window' },
      { pos: 7.8, w: 3.2, sill: 2.0, h: 4.8, type: 'window' },
    ], wallHex, brkHex, 'brick', true, false, { id:'W-BED2-S', label:'Bedroom 2 Front Brick Wall', floor:'second' });
    addWall(sGrp, 18.4, 68.8, 18.4, 79.8, y, h, 0.55, [
      { pos: 5.8, w: 3.0, sill: 2.2, h: 4.5, type: 'window' }
    ], wallHex, brkHex, 'brick', true, true, { id:'W-BED2-E', label:'Bedroom 2 East Wall', floor:'second' });
    addWall(sGrp, 18.4, 68.8, 25.8, 68.8, y, h, 0.55, [], wallHex, sidHex, 'siding', true, false, { id:'W-LOFT-S', label:'Loft Homework Wall', floor:'second' });

    if (!forExport && state.level === 'second') {
      addWall(sGrp, 23.0, 50.8, 40.8, 50.8, y, h, 0.55, [{ pos:6.5,w:3.6,sill:2.2,h:4.0,type:'window'},{ pos:13.0,w:3.6,sill:2.2,h:4.0,type:'window'}], wallHex, sidHex, 'siding', true, true);
      addWall(sGrp, 40.8, 50.8, 40.8, 68.8, y, h, 0.55, [{ pos:3.5,w:3.0,sill:2.2,h:4.0,type:'window'},{ pos:14.5,w:3.0,sill:2.2,h:4.0,type:'window'}], wallHex, sidHex, 'siding', true, true);
      addWall(sGrp, 25.8, 68.8, 40.8, 68.8, y, h, 0.55, [{ pos:4.2,w:2.8,sill:2.2,h:3.4,type:'window'},{ pos:10.8,w:2.8,sill:2.2,h:3.4,type:'window'}], wallHex, sidHex, 'siding', true, false);
    }

    // Loft Overlook Railing / Pony Wall (+ Collider so you don't walk off the 2nd floor!)
    if (state.options.openLoftRailing) {
      addBox(sGrp, 25.55, y, 50.8, 25.85, y+0.18, 68.6, mats.get('lvp', lvpHex));
      addBox(sGrp, 25.62, y+3.12, 50.8, 25.78, y+3.26, 68.6, darkMet);
      for (let rz = 51.0; rz <= 68.5; rz += 0.9) addBox(sGrp, 25.67, y+0.18, rz, 25.73, y+3.12, rz+0.05, darkMet);
    } else {
      addBox(sGrp, 25.4, y, 50.8, 25.85, y+3.15, 68.6, mats.get('drywall', wallHex));
      addBox(sGrp, 25.32, y+3.15, 50.8, 25.93, y+3.27, 68.6, trimMat);
    }
    colliders.push({ floor: 'second', x0: 25.3, z0: 50.6, x1: 26.0, z1: 68.8, doorId: null });
    addBox(sGrp, 14.5, y, 50.45, 18.0, y+3.15, 50.75, mats.get('drywall', wallHex));

    // Bath 3 & Bedroom 4 walls (Bath 3 door hinged on South side; Bed 4 door hinged on East side; Bed 4 double closet doors!)
    addWall(sGrp, 5.8, 35.7, 5.8, 46.8, y, h, 0.35, [{ pos: 9.2, w: 2.6, sill: 0.0, h: 6.8, type: 'door', hinge: 'end', swing: 1, doorId: 'D_BATH3' }], wallHex);
    addWall(sGrp, 8.3, 35.7, 8.3, 43.5, y, h, 0.35, [{ pos: 4.0, w: 4.2, sill: 0.0, h: 6.8, type: 'closet', swing: -1, doorId: 'D_BED4_CL' }], wallHex);
    addWall(sGrp, 5.8, 43.5, 8.3, 43.5, y, h, 0.35, [], wallHex);
    addWall(sGrp, 0.5, 46.8, 22.8, 46.8, y, h, 0.4, [{ pos: 20.5, w: 2.8, sill: 0.0, h: 6.8, type: 'door', hinge: 'end', swing: -1, doorId: 'D_BED4' }], wallHex, null, 'drywall', false, false, { id:'W-BED4-S', label:'Bedroom 4 South Wall', floor:'second' });

    // Bedroom 3 & Loft walls (Bed 3 door swings North INTO Bed 3 hinged on East jamb; double closet doors!)
    addWall(sGrp, 0.5, 50.6, 14.5, 50.6, y, h, 0.4, [], wallHex);
    addWall(sGrp, 14.5, 50.6, 14.5, 62.6, y, h, 0.35, [], wallHex, null, 'drywall', false, false, { id:'W-LOFT-W', label:'Loft Accent Wall (West)', floor:'second' });
    addWall(sGrp, 11.5, 50.6, 11.5, 60.0, y, h, 0.35, [{ pos: 4.6, w: 4.0, sill: 0.0, h: 6.8, type: 'closet', swing: 1, doorId: 'D_BED3_CL' }], wallHex);
    addWall(sGrp, 0.5, 62.6, 14.5, 62.6, y, h, 0.4, [{ pos: 9.5, w: 2.8, sill: 0.0, h: 6.8, type: 'door', hinge: 'end', swing: -1, doorId: 'D_BED3' }], wallHex);

    // Bath 2 & Bedroom 2 walls (Bed 2 door swings South INTO Bed 2; East closet wall enclosed at X=18.4 + double closet doors!)
    addWall(sGrp, 5.8, 62.6, 5.8, 77.6, y, h, 0.35, [{ pos: 2.2, w: 2.6, sill: 0.0, h: 6.8, type: 'door', swing: -1, doorId: 'D_BATH2' }], wallHex, null, 'drywall', false, false, { id:'W-BED2-W', label:'Bedroom 2 West Wall', floor:'second' });
    addWall(sGrp, 5.8, 66.2, 18.4, 66.2, y, h, 0.35, [{ pos: 1.5, w: 2.8, sill: 0.0, h: 6.8, type: 'door', swing: -1, doorId: 'D_BED2' }], wallHex);
    addWall(sGrp, 8.8, 66.2, 8.8, 69.0, y, h, 0.35, [], wallHex);
    addWall(sGrp, 18.4, 66.2, 18.4, 69.0, y, h, 0.35, [], wallHex);
    addWall(sGrp, 8.8, 69.0, 18.4, 69.0, y, h, 0.35, [{ pos: 4.8, w: 5.0, sill: 0.0, h: 6.8, type: 'closet', swing: 1, doorId: 'D_BED2_CL' }], wallHex);

    const cntMat = mats.get('quartz', cntHex, 2, 2, 'Countertop_Quartz');
    if (state.options.homeworkStation) {
      // Built-in Loft Homework Desk w/ left & right drawer banks, center knee-well, floating wood shelves & desk chair!
      const CAB_LOFT_DESK = { id: 'CAB_LOFT_DESK', label: 'Loft Homework Station Cabinets', floor: 'second' };
      addShakerCab(sGrp, 18.6, y, 66.7, 20.1, y+2.45, 68.5, cabHex, '-z', CAB_LOFT_DESK, { drawers: true, drawerRows: 3, bays: 1 });
      addShakerCab(sGrp, 23.8, y, 66.7, 25.3, y+2.45, 68.5, cabHex, '-z', CAB_LOFT_DESK, { drawers: true, drawerRows: 3, bays: 1 });
      addBox(sGrp, 18.52, y+2.45, 66.62, 25.38, y+2.56, 68.58, cntMat);
      if (wallMode === 'full' || showRoof) {
        const hwShelfM = mats.get('lvp', lvpHex, 1, 1, 'Homework_Shelf');
        addBox(sGrp, 19.0, y+4.4, 67.62, 25.0, y+4.50, 68.52, hwShelfM);
        addBox(sGrp, 19.0, y+5.7, 67.62, 25.0, y+5.80, 68.52, hwShelfM);
      }
      // Tucked-in sleek modern desk chair
      const chairM = mats.get('flat', '#4b5563', 1, 1, 'Desk_Chair_Seat');
      addBox(sGrp, 21.15, y+1.48, 65.15, 22.75, y+1.64, 66.55, chairM);
      addBox(sGrp, 21.22, y+1.64, 65.15, 22.68, y+2.82, 65.32, chairM);
      for (const [lx, lz] of [[21.28,65.28],[22.62,65.28],[21.28,66.42],[22.62,66.42]]) {
        addBox(sGrp, lx-0.04, y, lz-0.04, lx+0.04, y+1.48, lz+0.04, darkMet);
      }
    }

    // 2nd Floor Bedroom Closet Shelving & Hanging Rods (Bed 2, Bed 3, Bed 4)
    if (wallMode === 'full' || showRoof) {
      const shelfM = mats.get('trim', '#f2efe9', 1, 1, 'Closet_Shelf');
      addBox(sGrp, 9.0, y+5.5, 66.45, 18.15, y+5.59, 67.55, shelfM);
      addBox(sGrp, 9.1, y+5.14, 67.05, 18.05, y+5.20, 67.11, darkMet);
      addBox(sGrp, 13.0, y+5.5, 50.85, 14.28, y+5.59, 59.75, shelfM);
      addBox(sGrp, 13.45, y+5.14, 50.95, 13.51, y+5.20, 59.65, darkMet);
      addBox(sGrp, 6.02, y+5.5, 35.9, 7.25, y+5.59, 43.25, shelfM);
      addBox(sGrp, 6.72, y+5.14, 36.0, 6.78, y+5.20, 43.15, darkMet);
    }

    // Helper: 2nd Floor Bathroom Fixtures (Sculpted Toilet, Single Vanity w/ 3cm Quartz & Twin Sconce, Crisp Tiled Tub/Shower!)
    const add2FToilet = (tx, tz, rotY) => {
      const tg = new THREE.Group(); tg.position.set(tx, y, tz); tg.rotation.y = rotY;
      const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.44, 1.32, 18), ceramMat);
      bowl.scale.set(1.0, 1.0, 1.32); bowl.position.set(0, 0.66, 0.42); bowl.castShadow = true; tg.add(bowl);
      addBox(tg, -0.50, 1.28, -0.50, 0.50, 2.42, 0.12, ceramMat);
      sGrp.add(tg);
    };
    const add2FSingleVanity = (z0, z1, clusterMeta) => {
      const midZ = (z0 + z1) / 2;
      addShakerCab(sGrp, 0.58, y, z0, 2.22, y + 2.80, z1, cabHex, '+x', clusterMeta);
      addBox(sGrp, 0.58, y + 2.80, z0 - 0.06, 2.30, y + 2.91, z1 + 0.06, cntMat);
      const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.36, 0.12, 18), ceramMat);
      bowl.scale.set(1.0, 1.0, 1.28); bowl.position.set(1.45, y + 2.89, midZ); sGrp.add(bowl);
      addBox(sGrp, 0.88, y + 2.91, midZ - 0.024, 0.94, y + 3.30, midZ + 0.024, darkMet);
      addBox(sGrp, 0.88, y + 3.24, midZ - 0.022, 1.22, y + 3.30, midZ + 0.022, darkMet);
      if (wallMode === 'full' || showRoof) {
        addBox(sGrp, 0.56, y + 3.62, midZ - 1.00, 0.64, y + 6.16, midZ + 1.00, darkMet);
        addBox(sGrp, 0.62, y + 3.70, midZ - 0.92, 0.68, y + 6.08, midZ + 0.92, mirrorMat, false, false);
        addBox(sGrp, 0.56, y + 6.42, midZ - 0.50, 0.66, y + 6.52, midZ + 0.50, darkMet);
        for (const oz of [-0.32, 0.32]) {
          const sconce = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 8), warmLens);
          sconce.position.set(0.78, y + 6.58, midZ + oz); sGrp.add(sconce);
        }
      }
    };
    const add2FTubShower = (z0, z1, openSide) => {
      // 5'-0" Alcove Tub/Shower Combo spanning X=0.6..5.6 along the short bathroom wall!
      const tubH = 1.52;
      const shwrH = wallMode === 'low' ? 1.4 : (wallMode === 'cutaway' ? 4.0 : 7.0);
      const tubTileM = mats.get('tile', '#f0ede7', 3.5, 4.0, 'Bath_Tub_Tile');
      addBox(sGrp, 0.6, y, z0, 5.6, y + 0.24, z1, ceramMat);
      addBox(sGrp, 0.6, y, z0, 0.88, y + tubH, z1, ceramMat);
      addBox(sGrp, 5.32, y, z0, 5.6, y + tubH, z1, ceramMat);
      addBox(sGrp, 0.6, y, z0, 5.6, y + tubH, z0 + 0.24, ceramMat);
      addBox(sGrp, 0.6, y, z1 - 0.24, 5.6, y + tubH, z1, ceramMat);
      if (shwrH > tubH) {
        const backZ = openSide === '+z' ? z0 : z1;
        addBox(sGrp, 0.6, y + tubH, backZ - 0.04, 5.6, y + shwrH, backZ + 0.04, tubTileM, false, true);
        addBox(sGrp, 0.58, y + tubH, z0, 0.65, y + shwrH, z1, tubTileM, false, true);
        addBox(sGrp, 5.55, y + tubH, z0, 5.62, y + shwrH, z1, tubTileM, false, true);
        const frontZ = openSide === '+z' ? (z1 - 0.14) : (z0 + 0.14);
        addBox(sGrp, 0.62, y + tubH, frontZ - 0.03, 3.2, y + shwrH, frontZ + 0.03, shwrGlass, false, false);
        addBox(sGrp, 0.62, y + tubH, frontZ - 0.045, 0.68, y + shwrH, frontZ + 0.045, darkMet);
        addBox(sGrp, 3.16, y + tubH, frontZ - 0.045, 3.22, y + shwrH, frontZ + 0.045, darkMet);
        const midZ = (z0 + z1) / 2;
        addBox(sGrp, 0.64, y + 2.02, midZ - 0.035, 1.10, y + 2.10, midZ + 0.035, darkMet);
        if (shwrH > 6.0) {
          addBox(sGrp, 0.64, y + 6.35, midZ - 0.025, 1.20, y + 6.41, midZ + 0.025, darkMet);
          const head = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.06, 14), darkMet);
          head.position.set(1.20, y + 6.30, midZ); sGrp.add(head);
        }
      }
    };

    // Bath 3 (North-West 2nd Floor): Shower/Tub along North short wall + Toilet + Single Vanity + Tall Linen Cabinet (per C-Second.webp!)
    const bathLinH = wallMode === 'low' ? 1.4 : (wallMode === 'cutaway' ? 4.0 : 7.4);
    const CAB_BATH3 = { id: 'CAB_BATH3', label: 'Bath 3 Vanity & Linen Cabinet', floor: 'second' };
    const CAB_BATH2 = { id: 'CAB_BATH2', label: 'Bath 2 Vanity & Linen Cabinet', floor: 'second' };
    add2FTubShower(35.8, 38.7, '+z');
    add2FToilet(1.25, 40.3, Math.PI / 2);
    add2FSingleVanity(42.0, 45.1, CAB_BATH3);
    addShakerCab(sGrp, 0.58, y, 45.25, 2.22, y + bathLinH, 46.55, cabHex, '+x', CAB_BATH3, { tallSplit: true, bays: 1 });

    // Bath 2 (South-West 2nd Floor): Single Vanity + Tall Linen Cabinet + Toilet + Shower/Tub along South short wall (per C-Second.webp!)
    add2FSingleVanity(63.4, 66.8, CAB_BATH2);
    addShakerCab(sGrp, 0.58, y, 67.2, 2.22, y + bathLinH, 69.3, cabHex, '+x', CAB_BATH2, { tallSplit: true, bays: 1 });
    add2FToilet(1.25, 71.2, Math.PI / 2);
    add2FTubShower(74.6, 77.5, '-z');

    if (showCeilings) {
      const ceilM = mats.get('drywall', '#faf9f6', 4, 4, 'Ceiling_White');
      addBox(sGrp, 0.3, y+h, 35.5, 23.0, y+h+0.25, 50.8, ceilM, false, true);
      addBox(sGrp, 0.3, y+h, 50.8, 25.8, y+h+0.25, 69.0, ceilM, false, true);
      addBox(sGrp, 0.3, y+h, 69.0, 18.6, y+h+0.25, 79.8, ceilM, false, true);
      for (const [lx, lz] of [[20,58],[12,74],[6,56],[15,41],[3.2,41.5],[3.2,68.5]]) addCanLight(sGrp, lx, y + h, lz);
    }
  }

  // =========================================================================
  // E. SIGNATURE KIMBER ELEVATION C ROOF & FRONT ARCHITECTURAL FACADE
  // =========================================================================
  if (showRoof) {
    const rGrp = new THREE.Group(); rGrp.name = 'Exterior_Roof_Facade'; root.add(rGrp);
    const roofM = mats.get('shingle', '#45464a', 10, 5.5, 'Roof_Shingles');
    const sidM  = mats.get('siding', sidHex, 4.5, 3.2, 'Gable_Siding');
    const brkM  = mats.get('brick', brkHex, 4.0, 3.2, 'Gable_Brick');

    const addQuadMesh = (p0, p1, p2, p3, mat) => {
      const geo = new THREE.BufferGeometry();
      const verts = new Float32Array([...p0, ...p1, ...p2, ...p0, ...p2, ...p3]);
      const uvs = new Float32Array([0,0, 1,0, 1,1, 0,0, 1,1, 0,1]);
      geo.setAttribute('position', new THREE.BufferAttribute(verts, 3));
      geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
      geo.computeVertexNormals();
      const m = new THREE.Mesh(geo, mat);
      m.material.side = THREE.DoubleSide;
      m.castShadow = true; m.receiveShadow = true;
      rGrp.add(m);
    };
    const addTriMesh = (p0, p1, p2, mat) => {
      const geo = new THREE.BufferGeometry();
      const verts = new Float32Array([...p0, ...p1, ...p2]);
      const uvs = new Float32Array([0,0, 1,0, 0.5,1]);
      geo.setAttribute('position', new THREE.BufferAttribute(verts, 3));
      geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
      geo.computeVertexNormals();
      const m = new THREE.Mesh(geo, mat);
      m.material.side = THREE.DoubleSide;
      m.castShadow = true; m.receiveShadow = true;
      rGrp.add(m);
    };
    const addGable = (x0, x1, z0, z1, eaveY, ridgeY, alongZ, gMat) => {
      const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
      if (alongZ) {
        addQuadMesh([x0,eaveY,z1],[mx,ridgeY,z1],[mx,ridgeY,z0],[x0,eaveY,z0], roofM);
        addQuadMesh([mx,ridgeY,z1],[x1,eaveY,z1],[x1,eaveY,z0],[mx,ridgeY,z0], roofM);
        addTriMesh([x0,eaveY,z1],[x1,eaveY,z1],[mx,ridgeY,z1], gMat);
        addTriMesh([x1,eaveY,z0],[x0,eaveY,z0],[mx,ridgeY,z0], gMat);
      } else {
        addQuadMesh([x0,eaveY,z1],[x1,eaveY,z1],[x1,ridgeY,mz],[x0,ridgeY,mz], roofM);
        addQuadMesh([x1,eaveY,z0],[x0,eaveY,z0],[x0,ridgeY,mz],[x1,ridgeY,mz], roofM);
        addTriMesh([x1,eaveY,z1],[x1,eaveY,z0],[x1,ridgeY,mz], gMat);
        addTriMesh([x0,eaveY,z0],[x0,eaveY,z1],[x0,ridgeY,mz], gMat);
      }
    };

    // Signature Kimber C 2-story white box window surround + corbels + standing-seam eyebrow + dark wood shutters
    addBox(rGrp, 8.0, 1.5, 80.05, 8.45, 17.3, 80.55, trimMat);
    addBox(rGrp, 15.15, 1.5, 80.05, 15.6, 17.3, 80.55, trimMat);
    addBox(rGrp, 11.65, 1.5, 80.05, 11.95, 17.3, 80.45, trimMat);
    addBox(rGrp, 7.8, 1.4, 80.05, 15.8, 2.0, 80.65, trimMat);
    for (const bx of [8.55, 11.8, 15.05]) addBox(rGrp, bx - 0.22, 0.92, 80.05, bx + 0.22, 1.42, 80.52, trimMat);
    addBox(rGrp, 8.0, 7.8, 80.05, 15.6, 12.0, 80.38, sidM);
    addBox(rGrp, 8.0, 7.7, 80.05, 15.6, 8.15, 80.52, trimMat);
    addBox(rGrp, 8.0, 11.75, 80.05, 15.6, 12.15, 80.52, trimMat);
    addBox(rGrp, 7.7, 16.9, 80.05, 15.9, 17.45, 80.95, mats.get('steel', '#adb4bc'));
    addBox(rGrp, 3.8, 2.0, 78.08, 5.4, 7.6, 78.22, mats.get('lvp', '#453831'));
    addBox(rGrp, 3.8, 12.0, 78.08, 5.4, 16.6, 78.22, mats.get('lvp', '#453831'));

    addGable(-0.8, 41.8, 49.8, 69.8, 18.1, 26.8, false, sidM);
    addGable(5.0, 19.2, 62.0, 81.0, 18.1, 27.6, true, brkM);
    addQuadMesh([18.4,18.1,80.4],[26.2,10.6,80.4],[26.2,10.6,68.8],[18.4,18.1,68.8], roofM);
    addTriMesh([18.4,10.6,80.1],[26.0,10.6,80.1],[18.4,18.1,80.1], brkM);
    addQuadMesh([25.4,9.2,78.5],[41.6,9.2,78.5],[41.6,11.4,68.8],[25.4,11.4,68.8], roofM);
    addTriMesh([41.0,9.2,78.0],[41.0,9.2,68.8],[41.0,11.4,68.8], sidM);
    addGable(-0.6, 23.6, 34.8, 51.5, 18.1, 25.2, true, sidM);
    addQuadMesh([22.8,9.2,42.4],[41.5,9.2,42.4],[41.5,10.8,51.0],[22.8,10.8,51.0], roofM);
    addGable(-0.6, 23.4, 6.6, 36.0, 9.2, 16.5, true, sidM);
    addGable(12.8, 45.6, -0.6, 30.6, 9.2, 17.5, false, sidM);
  }

  // =========================================================================
  // F. DESIGNER FURNITURE & ORGANIC BOTANICALS
  // =========================================================================
  const furnMeshes = [];
  if (state.showFurniture) {
    const fGrp = new THREE.Group(); fGrp.name = 'Furniture_And_Decor'; root.add(fGrp);
    for (const f of state.furniture) {
      if (f.floor === 'main' && !showMain) continue;
      if (f.floor === 'second' && !showSec) continue;
      if (f.floor === 'basement' && !showBsmt) continue;
      const fy = (f.floor === 'main' ? Y_MAIN : f.floor === 'second' ? Y_SEC : Y_BSMT) + 0.02;
      const itemGrp = buildFurnitureItem(f, mats, wallMode, showRoof, !forExport && f.id === state.selectedFurnId);
      itemGrp.position.y = fy;
      fGrp.add(itemGrp);
      furnMeshes.push(itemGrp);
    }
  }

  // =========================================================================
  // G. 3D ARCHITECTURAL REDLINES (FREEHAND & STRAIGHT) & SURFACE COMMENT POLES
  // =========================================================================
  if (state.showMarkups && !forExport) {
    const mupGrp = new THREE.Group(); mupGrp.name = 'Markup_Layer'; root.add(mupGrp);
    const redSolid   = mats.get('flat', '#dc2626', 1, 1, 'Redline_Solid');
    const redSel     = mats.get('flat', '#f97316', 1, 1, 'Redline_Selected');
    const redAddr    = mats.get('flat', '#16a34a', 1, 1, 'Redline_Addressed');
    const redRib     = mats.get('flat', '#ef4444', 1, 1, 'Redline_Ribbon', { transparent: true, opacity: 0.28 });
    const greenRib   = mats.get('flat', '#16a34a', 1, 1, 'Redline_Ribbon_Addr', { transparent: true, opacity: 0.22 });
    const pinAmber   = mats.get('flat', '#d97706', 1, 1, 'Comment_Pin');
    const pinGreen   = mats.get('flat', '#16a34a', 1, 1, 'Comment_Pin_Addr');
    const filterMode = state.markupFilter || 'all';
    const passesFilter = (item) => {
      if (filterMode === 'open') return !item.addressed;
      if (filterMode === 'addressed') return !!item.addressed;
      return true;
    };

    const drawRL = (rl) => {
      if (!passesFilter(rl)) return;
      if (rl.floor === 'main' && !showMain) return;
      if (rl.floor === 'second' && !showSec) return;
      if (rl.floor === 'basement' && !showBsmt) return;
      const fy = (rl.floor === 'main' ? Y_MAIN : rl.floor === 'second' ? Y_SEC : Y_BSMT) + 0.08;
      const isAddr = !!rl.addressed;
      const colM = rl.id === state.selectedRedlineId ? redSel : (isAddr ? redAddr : redSolid);
      const ribM = isAddr ? greenRib : redRib;

      // Support both freehand polyline points[] AND legacy 2-point { x1, z1, x2, z2 } redlines!
      const rawPts = Array.isArray(rl.points) && rl.points.length >= 2
        ? rl.points.map(pt => new THREE.Vector3(pt.x, (pt.y !== undefined ? pt.y : fy) + 0.06, pt.z))
        : [new THREE.Vector3(rl.x1, fy, rl.z1), new THREE.Vector3(rl.x2, fy, rl.z2)];

      // Smooth 3D tube along the drawn path
      if (rawPts.length >= 2) {
        const curve = new THREE.CatmullRomCurve3(rawPts, false, 'centripetal', 0.25);
        const segs = Math.min(220, Math.max(8, rawPts.length * 4));
        const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, segs, 0.11, 8, false), colM);
        mupGrp.add(tube);
        // Crisp endpoint pins
        for (const ep of [rawPts[0], rawPts[rawPts.length - 1]]) {
          const cap = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), colM);
          cap.position.copy(ep); mupGrp.add(cap);
        }
        // Optional translucent 3D wall ribbon along each segment
        if (state.redlineRibbon) {
          const ribH = wallMode === 'low' ? 1.4 : 2.8;
          for (let i = 0; i < rawPts.length - 1; i++) {
            const a = rawPts[i], b = rawPts[i + 1];
            const dx = b.x - a.x, dz = b.z - a.z, segLen = Math.hypot(dx, dz);
            if (segLen < 0.05) continue;
            const rib = new THREE.Mesh(new THREE.BoxGeometry(segLen, ribH, 0.10), ribM);
            rib.position.set((a.x + b.x) / 2, (a.y + b.y) / 2 + ribH / 2, (a.z + b.z) / 2);
            rib.rotation.y = -Math.atan2(dz, dx);
            mupGrp.add(rib);
          }
        }
      }
    };
    for (const rl of state.redlines) drawRL(rl);

    // Comment poles anchored directly ON the exact 3D clicked surface (cabinet, fridge, countertop, door, wall, floor!)
    for (const p of state.pins) {
      if (!passesFilter(p)) continue;
      if (p.floor === 'main' && !showMain) continue;
      if (p.floor === 'second' && !showSec) continue;
      if (p.floor === 'basement' && !showBsmt) continue;
      const fy = p.floor === 'main' ? Y_MAIN : p.floor === 'second' ? Y_SEC : Y_BSMT;
      const py = (typeof p.y === 'number' && !Number.isNaN(p.y)) ? p.y : fy;
      const pMat = p.addressed ? pinGreen : pinAmber;
      // Contact disc right on the clicked object surface
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.22, 0.06, 14), pMat);
      base.position.set(p.x, py + 0.03, p.z); mupGrp.add(base);
      // Pole rising 1.35' directly above the exact surface hit point
      const stemH = 1.35;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, stemH, 10), pMat);
      stem.position.set(p.x, py + stemH / 2, p.z); mupGrp.add(stem);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 10), pMat);
      head.position.set(p.x, py + stemH + 0.16, p.z); mupGrp.add(head);
    }
  }

  return { root, pickableWallMeshes, interactiveDoors, colliders, furnMeshes, floorDimGroup };
}
