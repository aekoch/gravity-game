import * as THREE from 'three';
import { getFacePosition } from './cube.js';

export function createPlayer() {
  // Larger, more visible player
  const geometry = new THREE.SphereGeometry(0.25, 16, 16);
  const material = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xffffff,
    emissiveIntensity: 0.3,
  });
  const player = new THREE.Mesh(geometry, material);
  return player;
}

export function movePlayerToFace(player, faceIndex) {
  const position = getFacePosition(faceIndex);
  player.position.copy(position);
}
