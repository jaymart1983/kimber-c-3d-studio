import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { createArtworkTexture } from './pbrTextures.js?v=8';

export const CATALOG = [
  { group: 'decor', type: 'wallart',   label: 'Framed Wall Art',  w: 4.0, d: 0.25, h: 2.8, elev: 4.8, defaultColor: '#5d737e' },
  { group: 'decor', type: 'mirror',    label: 'Arch Mirror',      w: 2.5, d: 0.2,  h: 3.8, elev: 3.3, defaultColor: '#2a2d34' },
  { group: 'decor', type: 'floorlamp', label: 'Arc Floor Lamp',   w: 1.4, d: 1.4,  h: 6.1, defaultColor: '#c9a66b' },
  { group: 'decor', type: 'console',   label: 'Entry Console',    w: 4.4, d: 1.4,  h: 2.7, defaultColor: '#8d6e53' },
  { group: 'decor', type: 'curtain',   label: 'Window Curtains',  w: 4.4, d: 0.5,  h: 7.8, defaultColor: '#ece8df' },
  { group: 'decor', type: 'ottoman',   label: 'Round Ottoman',    w: 2.6, d: 2.6,  h: 1.5, defaultColor: '#c7b8a1' },
  { group: 'decor', type: 'plant',     label: 'Fiddle-Leaf Tree', w: 2.2, d: 2.2,  h: 5.8, defaultColor: '#3f6a45' },
  { group: 'decor', type: 'rug',       label: 'Woven Area Rug',   w: 8.5, d: 10.5, h: 0.06, defaultColor: '#dfd8cc' },
  { group: 'furn',  type: 'sectional', label: 'L-Sectional Sofa', w: 9.0, d: 6.2,  h: 2.9, defaultColor: '#dfd9cf' },
  { group: 'furn',  type: 'sofa',      label: '3-Seat Sofa',      w: 7.2, d: 3.0,  h: 2.8, defaultColor: '#cbc3b7' },
  { group: 'furn',  type: 'chair',     label: 'Lounge Chair',     w: 2.7, d: 2.7,  h: 2.8, defaultColor: '#8fa096' },
  { group: 'furn',  type: 'coffee',    label: 'Oak Coffee Table', w: 4.2, d: 2.4,  h: 1.4, defaultColor: '#a6825c' },
  { group: 'furn',  type: 'tvconsole', label: 'Media Console/TV', w: 6.4, d: 1.6,  h: 5.2, defaultColor: '#7a5d43' },
  { group: 'furn',  type: 'dining',    label: 'Dining Table (6)', w: 6.8, d: 3.4,  h: 2.6, defaultColor: '#9c7853' },
  { group: 'furn',  type: 'stool',     label: 'Island Bar Stool', w: 1.4, d: 1.4,  h: 2.9, defaultColor: '#8d6e53' },
  { group: 'furn',  type: 'kingbed',   label: 'King Bed + Tables',w: 6.6, d: 7.0,  h: 4.0, defaultColor: '#e5dfd5' },
  { group: 'furn',  type: 'queenbed',  label: 'Queen Bed Set',    w: 5.3, d: 6.8,  h: 3.8, defaultColor: '#d9d2c7' },
  { group: 'furn',  type: 'desk',      label: 'Office Desk Set',  w: 5.2, d: 2.6,  h: 2.6, defaultColor: '#997754' },
  { group: 'furn',  type: 'bookshelf', label: 'Built-In Bookcase',w: 4.4, d: 1.2,  h: 6.5, defaultColor: '#edeae3' },
  { group: 'furn',  type: 'patioset',  label: 'Patio Lounge Set', w: 6.0, d: 4.6,  h: 2.5, defaultColor: '#697278' },
  { group: 'furn',  type: 'car',       label: 'SUV / Vehicle',    w: 6.2, d: 15.0, h: 5.2, defaultColor: '#4e5d6c' },
  { group: 'furn',  type: 'workbench', label: 'Garage Workbench', w: 6.0, d: 2.4,  h: 3.1, defaultColor: '#8c694a' },
  { group: 'furn',  type: 'shelving',  label: 'Storage Shelving', w: 4.8, d: 1.6,  h: 6.5, defaultColor: '#5c636b' },
  { group: 'furn',  type: 'gymrack',   label: 'Basement Gym Rack',w: 4.6, d: 4.2,  h: 7.2, defaultColor: '#2f3237' },
];

export function getDefaultFurniture() {
  return [
    { id: 1,  floor: 'main', type: 'rug',       x: 33.2, z: 59.8, rot: 0,   color: '#e3dcd1' },
    { id: 2,  floor: 'main', type: 'sectional', x: 31.8, z: 59.6, rot: 270, color: '#e8e2d7' },
    { id: 3,  floor: 'main', type: 'coffee',    x: 34.4, z: 59.6, rot: 90,  color: '#a9855e' },
    { id: 4,  floor: 'main', type: 'wallart',   x: 39.40,z: 59.8, rot: 90,  color: '#5d737e' },
    { id: 5,  floor: 'main', type: 'plant',     x: 38.4, z: 52.8, rot: 0,   color: '#3f6a45' },
    { id: 6,  floor: 'main', type: 'floorlamp', x: 27.6, z: 52.8, rot: 0,   color: '#c9a66b' },
    { id: 7,  floor: 'main', type: 'dining',    x: 18.6, z: 58.4, rot: 90,  color: '#9c7853' },
    { id: 8,  floor: 'main', type: 'stool',     x: 11.4, z: 55.4, rot: 90,  color: '#735840' },
    { id: 9,  floor: 'main', type: 'stool',     x: 11.4, z: 57.3, rot: 90,  color: '#735840' },
    { id: 10, floor: 'main', type: 'stool',     x: 11.4, z: 59.2, rot: 90,  color: '#735840' },
    { id: 11, floor: 'main', type: 'stool',     x: 11.4, z: 61.1, rot: 90,  color: '#735840' },
    { id: 12, floor: 'main', type: 'desk',      x: 11.8, z: 74.8, rot: 0,   color: '#997754' },
    { id: 13, floor: 'main', type: 'bookshelf', x: 11.8, z: 69.6, rot: 0,   color: '#edeae3' },
    { id: 14, floor: 'main', type: 'chair',     x: 8.0,  z: 77.0, rot: 225, color: '#6e8075' },
    { id: 15, floor: 'main', type: 'console',   x: 20.8, z: 79.0, rot: 180, color: '#8d6e53' },
    { id: 16, floor: 'main', type: 'kingbed',   x: 4.3,  z: 30.4, rot: 270, color: '#e6e0d6' },
    { id: 17, floor: 'main', type: 'tvconsole', x: 16.9, z: 30.4, rot: 90,  color: '#7a5d43' },
    { id: 18, floor: 'main', type: 'patioset',  x: 32.8, z: 46.8, rot: 180, color: '#697278' },
    { id: 19, floor: 'main', type: 'car',       x: 21.0, z: 10.5, rot: 0,   color: '#52606e' },
    { id: 20, floor: 'main', type: 'car',       x: 38.2, z: 10.5, rot: 0,   color: '#8f969e' },
    { id: 21, floor: 'second', type: 'sofa',    x: 16.5, z: 58.2, rot: 270, color: '#cbc3b7' },
    { id: 22, floor: 'second', type: 'coffee',  x: 20.8, z: 58.2, rot: 90,  color: '#a6825c' },
    { id: 23, floor: 'second', type: 'queenbed',x: 12.2, z: 75.8, rot: 180, color: '#dcd5ca' },
    { id: 24, floor: 'second', type: 'queenbed',x: 4.0,  z: 56.2, rot: 270, color: '#d4dce0' },
    { id: 25, floor: 'second', type: 'queenbed',x: 15.8, z: 39.2, rot: 0,   color: '#d8d0c5' },
    { id: 26, floor: 'basement', type: 'shelving', x: 26.5, z: 24.0, rot: 0, color: '#5c636b' },
    { id: 27, floor: 'basement', type: 'shelving', x: 32.0, z: 24.0, rot: 0, color: '#5c636b' },
  ];
}

const artTexCache = new Map();
function getArtMaterial(accentHex) {
  if (!artTexCache.has(accentHex)) {
    const tex = createArtworkTexture(accentHex);
    artTexCache.set(accentHex, new THREE.MeshStandardMaterial({
      name: `Artwork_${accentHex}`,
      map: tex,
      roughness: 0.72,
      metalness: 0.0
    }));
  }
  return artTexCache.get(accentHex);
}

// Helper to tint hex color slightly darker or lighter
function shiftHex(hex, factor) {
  const c = new THREE.Color(hex);
  c.multiplyScalar(factor);
  return '#' + c.getHexString();
}

// Organic multi-leaf Fiddle-Leaf Fig / Olive Tree (no blocky Minecraft cubes or plain spheres!)
export function buildOrganicPlant(mats, leafHex = '#3f6a45', potHex = '#e6e1d9', scale = 1.0) {
  const g = new THREE.Group();
  g.name = 'Organic_Plant';

  // Sculpted tapered ceramic planter via LatheGeometry
  const potPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.46, 0.0),
    new THREE.Vector2(0.56, 0.45),
    new THREE.Vector2(0.64, 1.15),
    new THREE.Vector2(0.60, 1.38),
    new THREE.Vector2(0.52, 1.38),
    new THREE.Vector2(0.52, 1.15),
  ];
  const potGeo = new THREE.LatheGeometry(potPts, 20);
  const pot = new THREE.Mesh(potGeo, mats.get('ceramic', potHex, 1, 1, 'Planter_Ceramic'));
  pot.castShadow = true; pot.receiveShadow = true;
  g.add(pot);

  // Dark potting soil disc
  const soil = new THREE.Mesh(
    new THREE.CylinderGeometry(0.52, 0.50, 0.08, 16),
    mats.get('flat', '#3d3026', 1, 1, 'Soil', { roughness: 0.96 })
  );
  soil.position.y = 1.24;
  g.add(soil);

  // Natural curving multi-stem woody branches
  const woodMat = mats.get('lvp', '#6b5139', 1, 1, 'Plant_Stem');
  const leafMat1 = mats.get('flat', leafHex, 1, 1, 'Foliage_Dark', { roughness: 0.52 });
  const leafMat2 = mats.get('flat', shiftHex(leafHex, 1.22), 1, 1, 'Foliage_Light', { roughness: 0.48 });

  // Custom curved leaf blade geometry (broad fiddle-leaf silhouette)
  const leafShape = new THREE.Shape();
  leafShape.moveTo(0, 0);
  leafShape.bezierCurveTo(0.28, 0.14, 0.42, 0.55, 0.24, 0.92);
  leafShape.bezierCurveTo(0.10, 1.10, -0.10, 1.10, -0.24, 0.92);
  leafShape.bezierCurveTo(-0.42, 0.55, -0.28, 0.14, 0, 0);
  const leafGeo = new THREE.ShapeGeometry(leafShape, 6);
  leafGeo.rotateX(-Math.PI * 0.32);

  const stems = [
    { topX: 0.0,   topY: 4.5, topZ: 0.0,   r: 0.065, leaves: 16 },
    { topX: 0.32,  topY: 3.7, topZ: 0.24,  r: 0.048, leaves: 11 },
    { topX: -0.28, topY: 3.4, topZ: -0.22, r: 0.045, leaves: 10 },
  ];
  stems.forEach((st, si) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 1.2, 0),
      new THREE.Vector3(st.topX * 0.45, (1.2 + st.topY) * 0.52, st.topZ * 0.45),
      new THREE.Vector3(st.topX, st.topY, st.topZ)
    ]);
    const stemMesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 10, st.r, 8, false), woodMat);
    stemMesh.castShadow = true;
    g.add(stemMesh);

    for (let i = 0; i < st.leaves; i++) {
      const t = 0.42 + (i / st.leaves) * 0.58;
      const pt = curve.getPoint(t);
      const lf = new THREE.Mesh(leafGeo, (i + si) % 2 === 0 ? leafMat1 : leafMat2);
      lf.material.side = THREE.DoubleSide;
      lf.position.copy(pt);
      lf.rotation.y = i * 2.39996 + si * 1.1; // Golden angle botanical spiral!
      lf.rotation.z = (i % 3 - 1) * 0.22;
      const sc = 0.65 + (1 - Math.abs(t - 0.75)) * 0.55;
      lf.scale.setScalar(sc);
      lf.castShadow = true;
      g.add(lf);
    }
  });

  g.scale.setScalar(scale);
  return g;
}

// Organic exterior ornamental shrub cluster (multi-layered foliage tufts, not boxes!)
export function buildExteriorShrub(mats, radius = 1.25, height = 1.55) {
  const g = new THREE.Group();
  const darkMat = mats.get('grass', '#3c5c36', 2, 2, 'Shrub_Dark');
  const midMat  = mats.get('grass', '#4e7443', 2, 2, 'Shrub_Mid');
  const tipMat  = mats.get('grass', '#628a52', 2, 2, 'Shrub_Light');
  const geo = new THREE.IcosahedronGeometry(1, 2);

  const tufts = [
    [0, 0.46, 0, 0.92, 0.52, 0.88, darkMat],
    [0.42, 0.42, 0.28, 0.64, 0.44, 0.62, midMat],
    [-0.44, 0.40, 0.22, 0.62, 0.42, 0.58, midMat],
    [0.12, 0.44, -0.42, 0.66, 0.45, 0.60, darkMat],
    [-0.18, 0.72, -0.05, 0.56, 0.38, 0.56, tipMat],
    [0.24, 0.68, 0.14, 0.48, 0.34, 0.48, tipMat],
  ];
  for (const [x, y, z, sx, sy, sz, mat] of tufts) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x * radius, y * height, z * radius);
    m.scale.set(sx * radius, sy * height, sz * radius);
    m.castShadow = true; m.receiveShadow = true;
    g.add(m);
  }
  return g;
}

export function buildFurnitureItem(item, mats, wallMode, showRoof, isSelected) {
  const cat = CATALOG.find(c => c.type === item.type) || CATALOG[0];
  const g = new THREE.Group();
  g.name = `Furn_${item.type}_${item.id}`;
  g.userData.furnId = item.id;

  const fabricMat  = mats.get('carpet', item.color, 4, 4, `Upholstery_${item.type}`);
  const fabricDark = mats.get('carpet', shiftHex(item.color, 0.86), 4, 4, `UpholsteryDark_${item.type}`);
  const fabricLit  = mats.get('carpet', shiftHex(item.color, 1.08), 4, 4, `UpholsteryLight_${item.type}`);
  const woodMat    = mats.get('lvp', item.color, 2.5, 2.5, `Wood_${item.type}`);
  const oakMat     = mats.get('lvp', '#9e7c58', 2.5, 2.5, 'Natural_Oak');
  const darkMet    = mats.get('blackmetal', '#1f2125');
  const brassMat   = mats.get('steel', '#c8a96c');
  const pillowMat  = mats.get('carpet', '#f5f2eb', 4, 4, 'Linen_Pillow');
  const accentPil  = mats.get('carpet', '#9e8f7e', 4, 4, 'Taupe_Pillow');
  const linenShade = mats.get('emissive', '#fff2d8', 1, 1, 'Lamp_Linen_Shade', { emissiveIntensity: 0.48 });

  const addRounded = (w, h, d, x, y, z, mat, rad = 0.12, segs = 3) => {
    const geo = new RoundedBoxGeometry(w, h, d, segs, Math.min(rad, w * 0.4, h * 0.4, d * 0.4));
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y + h / 2, z);
    m.castShadow = true; m.receiveShadow = true;
    g.add(m);
    return m;
  };
  const addCyl = (rT, rB, h, x, y, z, mat, segs = 18) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rT, rB, h, segs), mat);
    m.position.set(x, y + h / 2, z);
    m.castShadow = true; m.receiveShadow = true;
    g.add(m);
    return m;
  };
  const addShadowPad = (w, d, y = 0.012, opacity = 0.55) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mats.getContactShadowMaterial(opacity));
    m.rotation.x = -Math.PI / 2;
    m.position.y = y;
    g.add(m);
  };

  if (isSelected) {
    const ring = new THREE.Mesh(
      new THREE.BoxGeometry(cat.w + 0.5, 0.06, cat.d + 0.5),
      mats.get('flat', '#2563eb', 1, 1, 'Selection_Highlight', { transparent: true, opacity: 0.35 })
    );
    ring.position.y = (cat.elev || 0.03);
    g.add(ring);
  }

  switch (item.type) {
    case 'wallart': {
      const ey = (wallMode === 'cutaway' && !showRoof) ? 1.7 : 5.30;
      addRounded(3.8, 2.6, 0.09, 0, ey, 0, oakMat, 0.02, 2);
      const matBoard = new THREE.Mesh(new THREE.BoxGeometry(3.62, 2.42, 0.105), mats.get('trim', '#f6f3ed'));
      matBoard.position.set(0, ey + 1.3, 0);
      g.add(matBoard);
      const canvasMesh = new THREE.Mesh(new THREE.BoxGeometry(3.15, 2.02, 0.12), getArtMaterial(item.color));
      canvasMesh.position.set(0, ey + 1.3, 0);
      g.add(canvasMesh);
      break;
    }
    case 'mirror': {
      const ey = (wallMode === 'cutaway' && !showRoof) ? 1.5 : 3.3;
      addRounded(2.55, 3.85, 0.12, 0, ey, 0, darkMet, 0.05, 2);
      const glass = new THREE.Mesh(new THREE.BoxGeometry(2.3, 3.6, 0.14), mats.get('mirror'));
      glass.position.set(0, ey + 1.92, 0.02);
      g.add(glass);
      break;
    }
    case 'floorlamp': {
      addShadowPad(1.8, 1.8, 0.015, 0.45);
      addCyl(0.55, 0.62, 0.10, 0, 0, 0, item.color === '#c9a66b' ? brassMat : darkMet, 20);
      addCyl(0.045, 0.055, 5.1, 0, 0.10, 0, item.color === '#c9a66b' ? brassMat : darkMet, 12);
      const shade = new THREE.Mesh(
        new THREE.CylinderGeometry(0.54, 0.78, 1.15, 24, 1, true),
        linenShade
      );
      shade.material.side = THREE.DoubleSide;
      shade.position.set(0, 5.45, 0);
      shade.castShadow = true;
      g.add(shade);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), mats.get('emissive', '#fff5dc', 1, 1, 'Bulb', { emissiveIntensity: 2.2 }));
      bulb.position.set(0, 5.35, 0);
      g.add(bulb);
      break;
    }
    case 'console': {
      addShadowPad(5.0, 2.0, 0.015, 0.5);
      addRounded(4.4, 0.18, 1.35, 0, 2.52, 0, woodMat, 0.04, 2);
      addRounded(0.22, 2.52, 1.18, -1.9, 0, 0, woodMat, 0.03, 2);
      addRounded(0.22, 2.52, 1.18,  1.9, 0, 0, woodMat, 0.03, 2);
      addRounded(3.9, 0.12, 1.05, 0, 0.68, 0, woodMat, 0.03, 2);
      // Lathe-turned sculptural vase
      const vasePts = [new THREE.Vector2(0,0), new THREE.Vector2(0.22,0), new THREE.Vector2(0.32,0.32), new THREE.Vector2(0.24,0.68), new THREE.Vector2(0.13,0.88), new THREE.Vector2(0.16,0.96)];
      const vase = new THREE.Mesh(new THREE.LatheGeometry(vasePts, 18), mats.get('ceramic', '#f2ede4'));
      vase.position.set(-1.15, 2.70, 0); vase.castShadow = true; g.add(vase);
      // Table lamp
      addCyl(0.16, 0.25, 0.55, 1.15, 2.70, 0, mats.get('ceramic', '#d9d1c5'), 16);
      addCyl(0.32, 0.44, 0.68, 1.15, 3.22, 0, linenShade, 18);
      break;
    }
    case 'curtain': {
      const ch = (wallMode === 'cutaway' && !showRoof) ? 3.8 : 7.8;
      // Pleated drapery panels (4 soft sinusoidal cylinders per side)
      for (const side of [-1, 1]) {
        for (let p = 0; p < 4; p++) {
          const px = side * (1.55 + p * 0.22);
          addCyl(0.14, 0.16, ch, px, 0.08, (p % 2 === 0 ? 0.06 : -0.06), fabricMat, 10);
        }
      }
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 5.0, 10), darkMet);
      rod.rotation.z = Math.PI / 2;
      rod.position.set(0, ch + 0.12, 0);
      g.add(rod);
      break;
    }
    case 'ottoman': {
      addShadowPad(3.1, 3.1, 0.015, 0.55);
      addCyl(1.18, 1.14, 0.18, 0, 0, 0, oakMat, 24);
      addCyl(1.30, 1.32, 1.18, 0, 0.18, 0, fabricMat, 24);
      const top = new THREE.Mesh(new THREE.SphereGeometry(1.30, 24, 10, 0, Math.PI * 2, 0, Math.PI * 0.35), fabricMat);
      top.scale.set(1, 0.25, 1);
      top.position.y = 1.24;
      top.castShadow = true; top.receiveShadow = true;
      g.add(top);
      break;
    }
    case 'plant': {
      addShadowPad(2.4, 2.4, 0.015, 0.45);
      g.add(buildOrganicPlant(mats, item.color, '#e6e0d6', 1.0));
      break;
    }
    case 'rug': {
      const rug = addRounded(8.6, 0.045, 10.6, 0, 0.0, 0, fabricMat, 0.02, 2);
      rug.castShadow = false;
      // Subtle woven border band
      const inner = addRounded(7.6, 0.052, 9.6, 0, 0.0, 0, fabricLit, 0.02, 1);
      inner.castShadow = false;
      break;
    }
    case 'sectional': {
      addShadowPad(10.0, 7.2, 0.015, 0.60);
      // Tapered wood feet
      for (const [lx, lz] of [[-4.2,-2.8],[4.2,-2.8],[-4.2,2.8],[-1.8,2.8],[4.2,-0.3]]) {
        addCyl(0.09, 0.06, 0.26, lx, 0, lz, oakMat, 10);
      }
      // Base frame + soft rounded seat cushions (3 main + 1 chaise!)
      addRounded(9.0, 0.55, 3.1, 0, 0.24, -1.55, fabricDark, 0.10, 3);
      addRounded(3.1, 0.55, 3.2, -2.95, 0.24, 1.50, fabricDark, 0.10, 3);
      for (const cx of [-2.95, 0.0, 2.95]) {
        addRounded(2.88, 0.62, 2.85, cx, 0.78, -1.45, fabricMat, 0.22, 4);
      }
      addRounded(2.90, 0.62, 3.15, -2.95, 0.78, 1.50, fabricMat, 0.22, 4); // Chaise cushion
      // Rounded backrest + 3 plush back pillows
      addRounded(9.0, 1.65, 0.68, 0, 0.78, -2.76, fabricDark, 0.14, 3);
      for (const cx of [-2.85, 0.0, 2.85]) {
        addRounded(2.72, 1.18, 0.56, cx, 1.38, -2.26, fabricLit, 0.24, 4);
      }
      // Rounded armrests
      addRounded(0.62, 1.25, 6.2, -4.22, 0.78, 0.0, fabricDark, 0.16, 3);
      addRounded(0.62, 1.25, 3.1,  4.22, 0.78, -1.55, fabricDark, 0.16, 3);
      // Angled designer throw pillows
      const p1 = addRounded(1.25, 1.05, 0.36, -3.45, 1.38, -1.78, accentPil, 0.16, 3);
      p1.rotation.set(-0.22, 0.38, 0.08);
      const p2 = addRounded(1.25, 1.05, 0.36, 3.45, 1.38, -1.78, pillowMat, 0.16, 3);
      p2.rotation.set(-0.22, -0.35, -0.06);
      const p3 = addRounded(1.15, 0.95, 0.34, 0.55, 1.38, -1.85, accentPil, 0.15, 3);
      p3.rotation.set(-0.20, -0.14, 0.04);
      break;
    }
    case 'sofa': {
      addShadowPad(8.0, 3.6, 0.015, 0.55);
      for (const [lx, lz] of [[-3.3,-1.2],[3.3,-1.2],[-3.3,1.2],[3.3,1.2]]) addCyl(0.08, 0.055, 0.28, lx, 0, lz, oakMat, 10);
      addRounded(7.2, 0.52, 2.9, 0, 0.26, 0, fabricDark, 0.10, 3);
      for (const cx of [-2.15, 0, 2.15]) {
        addRounded(2.08, 0.58, 2.6, cx, 0.78, 0.08, fabricMat, 0.20, 4);
        addRounded(2.02, 1.08, 0.52, cx, 1.34, -0.78, fabricLit, 0.22, 4);
      }
      addRounded(7.2, 1.55, 0.62, 0, 0.78, -1.16, fabricDark, 0.14, 3);
      addRounded(0.58, 1.18, 2.9, -3.32, 0.78, 0, fabricDark, 0.15, 3);
      addRounded(0.58, 1.18, 2.9,  3.32, 0.78, 0, fabricDark, 0.15, 3);
      const sp1 = addRounded(1.15, 0.95, 0.32, -2.55, 1.35, -0.32, pillowMat, 0.15, 3); sp1.rotation.set(-0.2, 0.32, 0.06);
      const sp2 = addRounded(1.15, 0.95, 0.32,  2.55, 1.35, -0.32, accentPil, 0.15, 3); sp2.rotation.set(-0.2, -0.32, -0.06);
      break;
    }
    case 'chair': {
      addShadowPad(3.2, 3.2, 0.015, 0.50);
      for (const [lx, lz] of [[-1.05,-1.05],[1.05,-1.05],[-1.05,1.05],[1.05,1.05]]) addCyl(0.07, 0.05, 0.35, lx, 0, lz, oakMat, 10);
      addRounded(2.6, 0.50, 2.5, 0, 0.34, 0, fabricDark, 0.12, 3);
      addRounded(2.0, 0.52, 2.2, 0, 0.82, 0.10, fabricMat, 0.18, 4);
      addRounded(2.5, 1.48, 0.56, 0, 0.84, -1.02, fabricDark, 0.16, 3);
      addRounded(0.42, 1.05, 2.4, -1.1, 0.84, 0, fabricDark, 0.14, 3);
      addRounded(0.42, 1.05, 2.4,  1.1, 0.84, 0, fabricDark, 0.14, 3);
      break;
    }
    case 'coffee': {
      addShadowPad(4.8, 3.0, 0.015, 0.50);
      addRounded(4.2, 0.20, 2.4, 0, 1.18, 0, woodMat, 0.06, 3);
      addRounded(3.8, 0.12, 2.0, 0, 0.36, 0, woodMat, 0.04, 2);
      for (const [lx, lz] of [[-1.85,-0.95],[1.85,-0.95],[-1.85,0.95],[1.85,0.95]]) {
        addCyl(0.085, 0.07, 1.22, lx, 0, lz, woodMat, 12);
      }
      // Styled coffee table book stack + ceramic bowl
      addRounded(0.95, 0.14, 0.72, -0.85, 1.38, 0.15, mats.get('trim', '#eae5dc'), 0.02, 2);
      addCyl(0.42, 0.24, 0.24, 0.75, 1.38, -0.1, mats.get('ceramic', '#f5f2eb'), 18);
      break;
    }
    case 'tvconsole': {
      addShadowPad(7.0, 2.1, 0.015, 0.55);
      addRounded(6.4, 1.65, 1.5, 0, 0.28, 0, woodMat, 0.05, 2);
      for (const [lx, lz] of [[-2.9,-0.55],[2.9,-0.55],[-2.9,0.55],[2.9,0.55]]) addCyl(0.07, 0.05, 0.28, lx, 0, lz, darkMet, 10);
      // Ultra-slim flatscreen TV with glossy glass screen
      addRounded(5.4, 3.0, 0.12, 0, 2.35, -0.25, darkMet, 0.03, 2);
      const screen = new THREE.Mesh(new THREE.BoxGeometry(5.22, 2.82, 0.14), mats.get('glass', '#15191f', 1, 1, 'TV_Screen', { opacity: 0.94 }));
      screen.position.set(0, 3.85, -0.23);
      g.add(screen);
      break;
    }
    case 'dining': {
      addShadowPad(7.6, 5.6, 0.015, 0.45);
      addRounded(6.8, 0.18, 3.3, 0, 2.38, 0, woodMat, 0.06, 3);
      // Architectural tapered trestle legs
      for (const lx of [-2.45, 2.45]) {
        addCyl(0.14, 0.11, 2.4, lx, 0, -1.05, woodMat, 12);
        addCyl(0.14, 0.11, 2.4, lx, 0,  1.05, woodMat, 12);
        addRounded(0.18, 0.16, 2.2, lx, 0.45, 0, woodMat, 0.04, 2);
      }
      // 6 sculpted upholstered dining chairs
      for (const cx of [-2.05, 0, 2.05]) {
        for (const side of [-1, 1]) {
          const cz = side * 2.15;
          addRounded(1.48, 0.22, 1.45, cx, 1.38, cz, pillowMat, 0.08, 3);
          addRounded(1.42, 1.25, 0.22, cx, 1.56, cz + side * 0.65, pillowMat, 0.09, 3);
          for (const [lx, lz] of [[-0.58,-0.58],[0.58,-0.58],[-0.58,0.58],[0.58,0.58]]) {
            addCyl(0.055, 0.04, 1.42, cx + lx, 0, cz + lz, oakMat, 8);
          }
        }
      }
      // Centerpiece ceramic bowl on table
      addCyl(0.48, 0.26, 0.28, 0, 2.56, 0, mats.get('ceramic', '#f4f0e8'), 18);
      break;
    }
    case 'stool': {
      addShadowPad(1.8, 1.8, 0.015, 0.45);
      addRounded(1.38, 0.24, 1.35, 0, 2.02, 0, fabricMat, 0.10, 3);
      addRounded(1.34, 0.68, 0.20, 0, 2.22, -0.58, fabricDark, 0.08, 3);
      for (const [lx, lz] of [[-0.5,-0.5],[0.5,-0.5],[-0.5,0.5],[0.5,0.5]]) {
        addCyl(0.055, 0.04, 2.05, lx, 0, lz, darkMet, 8);
      }
      addRounded(1.02, 0.06, 0.06, 0, 0.68, 0.48, darkMet, 0.02, 1);
      break;
    }
    case 'kingbed': {
      addShadowPad(10.5, 7.6, 0.015, 0.55);
      addRounded(6.6, 0.72, 7.0, 0, 0.22, 0, oakMat, 0.08, 2); // Platform bed frame
      addRounded(6.35, 1.05, 6.75, 0, 0.88, 0.06, pillowMat, 0.22, 4); // Plush mattress
      addRounded(6.48, 0.46, 5.15, 0, 1.56, 0.78, fabricMat, 0.18, 4); // Draped duvet
      addRounded(6.52, 0.24, 1.85, 0, 1.84, 2.38, fabricDark, 0.10, 3); // Foot throw blanket
      addRounded(6.8, 3.85, 0.38, 0, 0.22, -3.38, fabricDark, 0.12, 3); // Upholstered headboard
      // Layered sleeping & euro pillows
      for (const px of [-1.55, 1.55]) {
        const bp = addRounded(2.45, 0.95, 0.45, px, 1.88, -2.82, pillowMat, 0.20, 4); bp.rotation.x = -0.22;
        const fp = addRounded(2.15, 0.72, 0.36, px, 1.86, -2.30, accentPil, 0.16, 3); fp.rotation.x = -0.28;
      }
      // Matching oak nightstands + warm ceramic bedside lamps
      for (const nx of [-4.45, 4.45]) {
        addRounded(1.85, 1.75, 1.55, nx, 0.22, -2.45, oakMat, 0.06, 2);
        addCyl(0.18, 0.24, 0.48, nx, 1.97, -2.45, mats.get('ceramic', '#ece7df'), 14);
        addCyl(0.32, 0.44, 0.65, nx, 2.42, -2.45, linenShade, 16);
      }
      break;
    }
    case 'queenbed': {
      addShadowPad(7.8, 7.2, 0.015, 0.55);
      addRounded(5.3, 0.68, 6.8, 0, 0.22, 0, oakMat, 0.08, 2);
      addRounded(5.05, 0.98, 6.55, 0, 0.84, 0.06, pillowMat, 0.20, 4);
      addRounded(5.18, 0.42, 4.9, 0, 1.48, 0.72, fabricMat, 0.16, 4);
      addRounded(5.5, 3.55, 0.34, 0, 0.22, -3.28, fabricDark, 0.12, 3);
      for (const px of [-1.2, 1.2]) {
        const bp = addRounded(1.95, 0.82, 0.42, px, 1.78, -2.72, pillowMat, 0.18, 4); bp.rotation.x = -0.22;
      }
      addRounded(1.55, 1.68, 1.45, 3.55, 0.22, -2.35, oakMat, 0.06, 2);
      addCyl(0.28, 0.38, 0.62, 3.55, 2.25, -2.35, linenShade, 14);
      break;
    }
    case 'desk': {
      addShadowPad(5.8, 4.4, 0.015, 0.45);
      addRounded(5.2, 0.18, 2.5, 0, 2.38, 0, woodMat, 0.05, 2);
      addRounded(0.55, 2.38, 2.25, -2.2, 0, 0, woodMat, 0.04, 2);
      addRounded(0.55, 2.38, 2.25,  2.2, 0, 0, woodMat, 0.04, 2);
      // Slim monitor + stand
      addCyl(0.06, 0.08, 0.52, 0, 2.56, -0.58, darkMet, 10);
      addRounded(2.35, 1.32, 0.08, 0, 2.95, -0.52, darkMet, 0.03, 2);
      // Ergonomic office chair
      addCyl(0.08, 0.08, 1.25, 0, 0.12, 1.78, darkMet, 10);
      addCyl(0.75, 0.75, 0.08, 0, 0.04, 1.78, darkMet, 12);
      addRounded(1.75, 0.26, 1.65, 0, 1.35, 1.78, fabricDark, 0.10, 3);
      addRounded(1.68, 1.42, 0.24, 0, 1.56, 2.48, fabricDark, 0.10, 3);
      break;
    }
    case 'bookshelf': {
      addShadowPad(4.8, 1.6, 0.015, 0.50);
      const cabMat = mats.get('cabinet', item.color);
      addRounded(4.4, 6.5, 1.18, 0, 0, 0, cabMat, 0.04, 2);
      for (const sy of [1.2, 2.45, 3.7, 4.95]) {
        addRounded(4.05, 0.12, 1.05, 0, sy, 0.08, oakMat, 0.02, 2);
        // Stylized books & ceramic accent on shelves
        addRounded(0.75, 0.78, 0.58, -1.25, sy + 0.12, 0.08, mats.get('flat', '#5f6f79'), 0.03, 1);
        addCyl(0.20, 0.24, 0.55, 1.1, sy + 0.12, 0.08, mats.get('ceramic', '#ebe6dc'), 12);
      }
      break;
    }
    case 'patioset': {
      addShadowPad(6.6, 5.2, 0.015, 0.50);
      addRounded(5.8, 0.85, 2.4, 0, 0.28, -1.4, fabricDark, 0.12, 3);
      addRounded(5.5, 0.45, 2.2, 0, 0.88, -1.3, pillowMat, 0.14, 3);
      addRounded(5.8, 1.15, 0.50, 0, 1.10, -2.38, fabricDark, 0.12, 3);
      addRounded(3.5, 0.20, 1.85, 0, 1.15, 1.4, oakMat, 0.06, 2);
      for (const [lx, lz] of [[-1.5,0.7],[1.5,0.7],[-1.5,2.1],[1.5,2.1]]) addCyl(0.08, 0.06, 1.15, lx, 0, lz, darkMet, 8);
      break;
    }
    case 'car': {
      addShadowPad(7.2, 16.0, 0.02, 0.65);
      const paint = mats.get('cabinet', item.color, 1, 1, 'Vehicle_Paint');
      addRounded(6.2, 2.1, 14.8, 0, 0.82, 0, paint, 0.38, 4);
      addRounded(5.4, 2.0, 8.2, 0, 2.75, -0.5, paint, 0.45, 4);
      addRounded(5.52, 1.38, 7.1, 0, 2.95, -0.5, mats.get('glass', '#1a232e', 1, 1, 'Car_Glass', { opacity: 0.82 }), 0.22, 3);
      for (const wx of [-2.95, 2.95]) for (const wz of [-4.5, 4.5]) {
        const w = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.12, 0.68, 20), darkMet);
        w.rotation.z = Math.PI / 2;
        w.position.set(wx, 1.12, wz);
        w.castShadow = true;
        g.add(w);
        const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.72, 16), mats.get('steel'));
        rim.rotation.z = Math.PI / 2;
        rim.position.set(wx, 1.12, wz);
        g.add(rim);
      }
      break;
    }
    case 'workbench': {
      addRounded(6.0, 0.24, 2.4, 0, 2.86, 0, woodMat, 0.04, 2);
      for (const [lx, lz] of [[-2.75,-0.95],[2.75,-0.95],[-2.75,0.95],[2.75,0.95]]) addRounded(0.22, 2.86, 0.22, lx, 0, lz, darkMet, 0.02, 1);
      addRounded(5.6, 0.12, 2.0, 0, 0.88, 0, woodMat, 0.02, 1);
      break;
    }
    case 'shelving': {
      const m = mats.get('blackmetal', item.color);
      for (const px of [-2.3, 2.3]) for (const pz of [-0.75, 0.75]) addRounded(0.14, 6.5, 0.14, px, 0, pz, m, 0.02, 1);
      for (const sy of [0.7, 2.3, 3.9, 5.5]) addRounded(4.75, 0.12, 1.55, 0, sy, 0, oakMat, 0.02, 1);
      break;
    }
    case 'gymrack': {
      const m = mats.get('blackmetal', item.color);
      for (const px of [-2.0, 2.0]) for (const pz of [-1.8, 1.8]) addRounded(0.22, 7.2, 0.22, px, 0, pz, m, 0.03, 1);
      addRounded(4.2, 0.22, 0.22, 0, 7.0, -1.8, m, 0.03, 1);
      addRounded(4.2, 0.22, 0.22, 0, 7.0,  1.8, m, 0.03, 1);
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 6.8, 12), mats.get('steel'));
      bar.rotation.z = Math.PI / 2; bar.position.set(0, 4.2, -1.6); g.add(bar);
      addRounded(1.25, 0.32, 3.9, 0, 1.22, 0.25, mats.get('flat', '#24262b'), 0.08, 2);
      break;
    }
  }

  g.position.set(item.x, 0, item.z);
  g.rotation.y = -(item.rot || 0) * Math.PI / 180;
  if (item.scale && item.scale !== 1) g.scale.setScalar(item.scale);
  return g;
}
