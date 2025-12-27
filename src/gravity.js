import * as THREE from 'three';

const GRAVITY_STRENGTH = 12;

// Gravity vectors pointing TOWARD each face
const GRAVITY_VECTORS = {
  0: new THREE.Vector3(GRAVITY_STRENGTH, 0, 0),    // toward right
  1: new THREE.Vector3(-GRAVITY_STRENGTH, 0, 0),   // toward left
  2: new THREE.Vector3(0, GRAVITY_STRENGTH, 0),    // toward top
  3: new THREE.Vector3(0, -GRAVITY_STRENGTH, 0),   // toward bottom
  4: new THREE.Vector3(0, 0, GRAVITY_STRENGTH),    // toward front
  5: new THREE.Vector3(0, 0, -GRAVITY_STRENGTH),   // toward back
};

export function createGravitySystem() {
  return {
    currentFace: 3,  // Start with gravity toward bottom (normal gravity)
    timer: 0,
    interval: 4,     // Change gravity every 4 seconds
    vector: GRAVITY_VECTORS[3].clone(),
  };
}

export function updateGravity(system, deltaTime) {
  system.timer += deltaTime;

  if (system.timer >= system.interval) {
    system.timer = 0;

    // Pick a new random face (different from current)
    let newFace;
    do {
      newFace = Math.floor(Math.random() * 6);
    } while (newFace === system.currentFace);

    system.currentFace = newFace;
    system.vector.copy(GRAVITY_VECTORS[newFace]);
  }
}

export function getGravityVector(system) {
  return system.vector;
}

export function getGravityTargetFace(system) {
  return system.currentFace;
}

export function getTimeUntilChange(system) {
  return system.interval - system.timer;
}
