import * as THREE from 'three';

const MAX_BALLS = 200;
const CUBE_HALF_SIZE = 1;
const BOUNCE_DAMPING = 0.6;
const SPAWN_DISTANCE = 6;
const SPAWN_RATE = 30; // balls per second

export function createBallSystem() {
  const geometry = new THREE.SphereGeometry(0.06, 6, 6);
  const material = new THREE.MeshStandardMaterial({
    color: 0x00ffff,
    emissive: 0x004444,
  });

  const mesh = new THREE.InstancedMesh(geometry, material, MAX_BALLS);

  // Initialize with no visible balls
  const balls = [];
  const dummy = new THREE.Object3D();
  dummy.scale.set(0, 0, 0); // Hidden initially

  for (let i = 0; i < MAX_BALLS; i++) {
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
  }

  mesh.instanceMatrix.needsUpdate = true;

  return {
    mesh,
    balls,           // Circular buffer of active balls
    nextIndex: 0,    // Next index in circular buffer
    spawnAccum: 0,   // Accumulated time for spawning
    dummy: new THREE.Object3D(),
  };
}

function spawnBall(system, gravity) {
  const { balls, dummy, mesh } = system;

  // Get spawn position (opposite to gravity direction)
  const gravityDir = gravity.clone().normalize();
  const spawnPos = gravityDir.clone().multiplyScalar(-SPAWN_DISTANCE);

  // Add randomness perpendicular to gravity
  const perpX = new THREE.Vector3(1, 0, 0);
  const perpZ = new THREE.Vector3(0, 0, 1);
  if (Math.abs(gravityDir.y) < 0.9) {
    perpX.crossVectors(gravityDir, new THREE.Vector3(0, 1, 0)).normalize();
    perpZ.crossVectors(gravityDir, perpX).normalize();
  } else {
    perpX.crossVectors(gravityDir, new THREE.Vector3(1, 0, 0)).normalize();
    perpZ.crossVectors(gravityDir, perpX).normalize();
  }

  spawnPos.add(perpX.multiplyScalar((Math.random() - 0.5) * 8));
  spawnPos.add(perpZ.multiplyScalar((Math.random() - 0.5) * 8));

  const ball = {
    position: spawnPos,
    velocity: new THREE.Vector3(
      (Math.random() - 0.5) * 0.5,
      (Math.random() - 0.5) * 0.5,
      (Math.random() - 0.5) * 0.5
    ),
    index: system.nextIndex,
  };

  // Circular buffer: replace oldest ball if at max
  if (balls.length >= MAX_BALLS) {
    balls[system.nextIndex] = ball;
  } else {
    balls.push(ball);
  }

  system.nextIndex = (system.nextIndex + 1) % MAX_BALLS;

  return ball;
}

export function updateBalls(system, gravity, deltaTime) {
  const { mesh, balls, dummy } = system;

  // Spawn new balls continuously
  system.spawnAccum += deltaTime;
  const spawnInterval = 1 / SPAWN_RATE;

  while (system.spawnAccum >= spawnInterval) {
    system.spawnAccum -= spawnInterval;
    spawnBall(system, gravity);
  }

  // Update all active balls
  for (let i = 0; i < balls.length; i++) {
    const ball = balls[i];
    const pos = ball.position;
    const vel = ball.velocity;

    // Apply gravity
    vel.x += gravity.x * deltaTime;
    vel.y += gravity.y * deltaTime;
    vel.z += gravity.z * deltaTime;

    // Update position
    pos.x += vel.x * deltaTime;
    pos.y += vel.y * deltaTime;
    pos.z += vel.z * deltaTime;

    // Bounce off cube faces
    if (pos.x > CUBE_HALF_SIZE) {
      pos.x = CUBE_HALF_SIZE;
      vel.x *= -BOUNCE_DAMPING;
    }
    if (pos.x < -CUBE_HALF_SIZE) {
      pos.x = -CUBE_HALF_SIZE;
      vel.x *= -BOUNCE_DAMPING;
    }
    if (pos.y > CUBE_HALF_SIZE) {
      pos.y = CUBE_HALF_SIZE;
      vel.y *= -BOUNCE_DAMPING;
    }
    if (pos.y < -CUBE_HALF_SIZE) {
      pos.y = -CUBE_HALF_SIZE;
      vel.y *= -BOUNCE_DAMPING;
    }
    if (pos.z > CUBE_HALF_SIZE) {
      pos.z = CUBE_HALF_SIZE;
      vel.z *= -BOUNCE_DAMPING;
    }
    if (pos.z < -CUBE_HALF_SIZE) {
      pos.z = -CUBE_HALF_SIZE;
      vel.z *= -BOUNCE_DAMPING;
    }

    // Update instance matrix
    dummy.position.copy(pos);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    mesh.setMatrixAt(ball.index, dummy.matrix);
  }

  // Hide unused ball slots
  dummy.scale.set(0, 0, 0);
  dummy.updateMatrix();
  for (let i = balls.length; i < MAX_BALLS; i++) {
    mesh.setMatrixAt(i, dummy.matrix);
  }

  mesh.instanceMatrix.needsUpdate = true;
}
