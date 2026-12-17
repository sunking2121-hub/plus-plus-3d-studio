import * as THREE from 'three';

/**
 * Official-inspired Plus-Plus color palette with Traditional Chinese names.
 */
export const BRICK_COLORS = {
  black: { hex: '#23272e', label: '黑色', border: '#0f1115' },
  red: { hex: '#d92638', label: '紅色', border: '#9b1523' },
  yellow: { hex: '#f5c518', label: '黃色', border: '#c59907' },
  white: { hex: '#f4f6f8', label: '白色', border: '#cbd2d9' },
  cream: { hex: '#f2e8cf', label: '米色', border: '#c9bc9c' },
  peach: { hex: '#f3c6a5', label: '膚色', border: '#d29c76' },
  green: { hex: '#209e54', label: '綠色', border: '#14723b' },
  darkGreen: { hex: '#115e38', label: '深綠色', border: '#083b22' },
  blue: { hex: '#2574d8', label: '藍色', border: '#17509c' },
  purple: { hex: '#7b2cbf', label: '紫色', border: '#521985' },
  orange: { hex: '#f07124', label: '橘色', border: '#be500f' },
  brown: { hex: '#7c4d2b', label: '棕色', border: '#54321a' },
  gray: { hex: '#8b95a1', label: '灰色', border: '#616a75' },
  pink: { hex: '#eb6b9e', label: '粉紅色', border: '#b84372' },
};

let sharedGeometry = null;
let sharedEdgesGeometry = null;
let sharedBaseplateGeom = null;
let sharedBaseplateEdges = null;
let sharedHubGeom = null;
let sharedHubEdges = null;
const materialCache = new Map();
const stripedMaterialCache = new Map();
const edgeMaterialCache = new Map();

function getBaseplateGeometry() {
  if (sharedBaseplateGeom) return sharedBaseplateGeom;
  const outer = new THREE.Shape();
  outer.absarc(0, 0, 5.2, 0, Math.PI * 2, false);
  const hole = new THREE.Path();
  hole.absarc(0, 0, 2.0, 0, Math.PI * 2, true);
  outer.holes.push(hole);
  const geom = new THREE.ExtrudeGeometry(outer, {
    depth: 0.75,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.06,
    bevelSegments: 2,
    curveSegments: 32,
  });
  geom.rotateX(Math.PI / 2);
  geom.translate(0, 0.375, 0);
  sharedBaseplateGeom = geom;
  sharedBaseplateEdges = new THREE.EdgesGeometry(geom, 30);
  return sharedBaseplateGeom;
}

function getHubGeometry() {
  if (sharedHubGeom) return sharedHubGeom;
  const outer = new THREE.Shape();
  outer.absarc(0, 0, 2.05, 0, Math.PI * 2, false);
  const hole = new THREE.Path();
  hole.moveTo(-0.55, -0.55);
  hole.lineTo(0.55, -0.55);
  hole.lineTo(0.55, 0.55);
  hole.lineTo(-0.55, 0.55);
  hole.closePath();
  outer.holes.push(hole);
  const geom = new THREE.ExtrudeGeometry(outer, {
    depth: 0.55,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.04,
    bevelSegments: 2,
    curveSegments: 24,
  });
  geom.rotateX(Math.PI / 2);
  geom.translate(0, 0.275, 0);
  sharedHubGeom = geom;
  sharedHubEdges = new THREE.EdgesGeometry(geom, 30);
  return sharedHubGeom;
}

/**
 * Builds and caches the extruded 5x3x1 Plus-Plus (++) geometry centered at origin.
 * Unit grid: 1 unit = 1 stud/slot width (real life ~4mm).
 */
export function getPlusPlusGeometry() {
  if (sharedGeometry) return sharedGeometry;

  const shape = new THREE.Shape();
  // 20-vertex counter-clockwise double-cross (++) silhouette
  shape.moveTo(-2.5, -0.5);
  shape.lineTo(-1.5, -0.5);
  shape.lineTo(-1.5, -1.5);
  shape.lineTo(-0.5, -1.5);
  shape.lineTo(-0.5, -0.5);
  shape.lineTo(0.5, -0.5);
  shape.lineTo(0.5, -1.5);
  shape.lineTo(1.5, -1.5);
  shape.lineTo(1.5, -0.5);
  shape.lineTo(2.5, -0.5);
  shape.lineTo(2.5, 0.5);
  shape.lineTo(1.5, 0.5);
  shape.lineTo(1.5, 1.5);
  shape.lineTo(0.5, 1.5);
  shape.lineTo(0.5, 0.5);
  shape.lineTo(-0.5, 0.5);
  shape.lineTo(-0.5, 1.5);
  shape.lineTo(-1.5, 1.5);
  shape.lineTo(-1.5, 0.5);
  shape.lineTo(-2.5, 0.5);
  shape.closePath();

  const extrudeDepth = 0.88;
  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: extrudeDepth,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.035,
    bevelSegments: 2,
    curveSegments: 1,
  });

  // Center along Z so brick occupies [-0.49, +0.49]
  geom.translate(0, 0, -extrudeDepth / 2);
  geom.computeVertexNormals();

  sharedGeometry = geom;
  return sharedGeometry;
}

function getBrickMaterial(colorKey, striped = false) {
  const cache = striped ? stripedMaterialCache : materialCache;
  if (cache.has(colorKey)) {
    return cache.get(colorKey);
  }
  const palette = BRICK_COLORS[colorKey] || BRICK_COLORS.red;

  if (!striped) {
    const mat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(palette.hex),
      roughness: 0.42,
      metalness: 0.02,
    });
    cache.set(colorKey, mat);
    return mat;
  }

  // Create diagonal hatched stripe texture matching Plus-Plus 3D step highlight
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = palette.hex;
  ctx.fillRect(0, 0, 128, 128);

  const isLight =
    colorKey === 'white' || colorKey === 'cream' || colorKey === 'yellow';
  ctx.strokeStyle = isLight
    ? 'rgba(45, 52, 64, 0.36)'
    : 'rgba(255, 255, 255, 0.58)';
  ctx.lineWidth = 10;

  for (let i = -128; i < 256; i += 24) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 128, 128);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(0.35, 0.35);
  tex.colorSpace = THREE.SRGBColorSpace;

  const mat = new THREE.MeshStandardMaterial({
    map: tex,
    roughness: 0.4,
    metalness: 0.02,
  });
  cache.set(colorKey, mat);
  return mat;
}

/**
 * Creates a single 3D Plus-Plus brick mesh with subtle edge lines so
 * adjacent same-color pieces remain easy for kids to distinguish.
 *
 * Orientation convention (before rotation):
 * - Length (5 units) along X
 * - Height (3 units) along Y
 * - Thickness (1 unit) along Z
 */
export function createPlusPlusMesh(piece, options = {}) {
  const { striped = false } = options;
  let geom;
  if (piece.shape === 'baseplate') {
    geom = getBaseplateGeometry();
  } else if (piece.shape === 'hub') {
    geom = getHubGeometry();
  } else {
    geom = getPlusPlusGeometry();
  }

  const baseMat = getBrickMaterial(piece.color, striped);
  // Clone material per mesh only when highlighting/opacity animation is needed
  const mat = baseMat.clone();

  const mesh = new THREE.Mesh(geom, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;

  mesh.position.set(piece.pos[0], piece.pos[1], piece.pos[2]);

  if (piece.rot) {
    // rot in degrees [rx, ry, rz]
    mesh.rotation.set(
      THREE.MathUtils.degToRad(piece.rot[0] || 0),
      THREE.MathUtils.degToRad(piece.rot[1] || 0),
      THREE.MathUtils.degToRad(piece.rot[2] || 0)
    );
  }

  mesh.userData = {
    piece,
    basePos: new THREE.Vector3(piece.pos[0], piece.pos[1], piece.pos[2]),
    baseColorHex: (BRICK_COLORS[piece.color] || BRICK_COLORS.red).hex,
  };

  return mesh;
}

/**
 * Draws a crisp 2D Plus-Plus (++) icon onto a Canvas 2D context.
 * Used for both UI badges and high-res printable JPG exports.
 */
export function drawPlusPlusIcon2D(ctx, cx, cy, scale, colorKey) {
  const palette = BRICK_COLORS[colorKey] || BRICK_COLORS.red;
  const pts = [
    [-2.5, -0.5],
    [-1.5, -0.5],
    [-1.5, -1.5],
    [-0.5, -1.5],
    [-0.5, -0.5],
    [0.5, -0.5],
    [0.5, -1.5],
    [1.5, -1.5],
    [1.5, -0.5],
    [2.5, -0.5],
    [2.5, 0.5],
    [1.5, 0.5],
    [1.5, 1.5],
    [0.5, 1.5],
    [0.5, 0.5],
    [-0.5, 0.5],
    [-0.5, 1.5],
    [-1.5, 1.5],
    [-1.5, 0.5],
    [-2.5, 0.5],
  ];

  ctx.save();
  ctx.translate(cx, cy);
  ctx.beginPath();
  pts.forEach(([x, y], i) => {
    if (i === 0) ctx.moveTo(x * scale, y * scale);
    else ctx.lineTo(x * scale, y * scale);
  });
  ctx.closePath();

  ctx.fillStyle = palette.hex;
  ctx.fill();
  ctx.lineWidth = Math.max(1.2, scale * 0.22);
  ctx.strokeStyle = palette.border;
  ctx.stroke();
  ctx.restore();
}

/**
 * Generates an inline SVG string for a Plus-Plus brick icon (for HTML UI).
 */
export function getPlusPlusSvg(colorKey, width = 44) {
  const palette = BRICK_COLORS[colorKey] || BRICK_COLORS.red;
  const height = Math.round((width * 3) / 5);
  return `<svg width="${width}" height="${height}" viewBox="-2.7 -1.7 5.4 3.4" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <polygon points="-2.5,-0.5 -1.5,-0.5 -1.5,-1.5 -0.5,-1.5 -0.5,-0.5 0.5,-0.5 0.5,-1.5 1.5,-1.5 1.5,-0.5 2.5,-0.5 2.5,0.5 1.5,0.5 1.5,1.5 0.5,1.5 0.5,0.5 -0.5,0.5 -0.5,1.5 -1.5,1.5 -1.5,0.5 -2.5,0.5"
      fill="${palette.hex}" stroke="${palette.border}" stroke-width="0.22" stroke-linejoin="round" />
  </svg>`;
}
