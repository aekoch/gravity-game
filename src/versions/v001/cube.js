import * as THREE from 'three';

// Face indices in Three.js BoxGeometry:
// 0: +X (right), 1: -X (left), 2: +Y (top), 3: -Y (bottom), 4: +Z (front), 5: -Z (back)

export const FACE_NAMES = {
  0: 'Right',
  1: 'Left',
  2: 'Top',
  3: 'Bottom',
  4: 'Front',
  5: 'Back',
};

const FACE_COLORS = {
  0: 0xe74c3c, // right - red
  1: 0x9b59b6, // left - purple
  2: 0x2ecc71, // top - green
  3: 0x7f8c8d, // bottom - gray
  4: 0x3498db, // front - blue
  5: 0xf1c40f, // back - yellow
};

// World positions for each face (where player stands)
export const FACE_POSITIONS = {
  0: new THREE.Vector3(1.3, 0, 0),   // right
  1: new THREE.Vector3(-1.3, 0, 0),  // left
  2: new THREE.Vector3(0, 1.3, 0),   // top
  3: new THREE.Vector3(0, -1.3, 0),  // bottom
  4: new THREE.Vector3(0, 0, 1.3),   // front
  5: new THREE.Vector3(0, 0, -1.3),  // back
};

// Neighbor mapping based on camera view (looking from +X+Y+Z corner)
// Arrows are relative to screen direction when looking at that face
const FACE_NEIGHBORS = {
  2: { up: 5, down: 4, left: 1, right: 0 },   // top - visible
  3: { up: 4, down: 5, left: 1, right: 0 },   // bottom
  0: { up: 2, down: 3, left: 4, right: 5 },   // right - visible
  1: { up: 2, down: 3, left: 5, right: 4 },   // left
  4: { up: 2, down: 3, left: 0, right: 1 },   // front - visible
  5: { up: 2, down: 3, left: 1, right: 0 },   // back
};

export function createCube() {
  const geometry = new THREE.BoxGeometry(2, 2, 2);

  // Create materials for each face with some transparency to see player behind
  const materials = [
    new THREE.MeshStandardMaterial({ color: FACE_COLORS[0], transparent: true, opacity: 0.9 }),
    new THREE.MeshStandardMaterial({ color: FACE_COLORS[1], transparent: true, opacity: 0.9 }),
    new THREE.MeshStandardMaterial({ color: FACE_COLORS[2], transparent: true, opacity: 0.9 }),
    new THREE.MeshStandardMaterial({ color: FACE_COLORS[3], transparent: true, opacity: 0.9 }),
    new THREE.MeshStandardMaterial({ color: FACE_COLORS[4], transparent: true, opacity: 0.9 }),
    new THREE.MeshStandardMaterial({ color: FACE_COLORS[5], transparent: true, opacity: 0.9 }),
  ];

  const cube = new THREE.Mesh(geometry, materials);

  // Add edges for clarity
  const edges = new THREE.EdgesGeometry(geometry);
  const line = new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: 0xffffff }));
  cube.add(line);

  return cube;
}

export function getFacePosition(faceIndex) {
  return FACE_POSITIONS[faceIndex].clone();
}

export function getNeighborFace(currentFace, direction) {
  const neighbors = FACE_NEIGHBORS[currentFace];
  return neighbors ? neighbors[direction] : null;
}
