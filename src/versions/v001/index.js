import * as THREE from 'three';
import { createCube, getNeighborFace, FACE_NAMES } from './cube.js';
import { createPlayer, movePlayerToFace } from './player.js';
import { createBallSystem, updateBalls } from './balls.js';
import { createGravitySystem, updateGravity, getGravityVector, getGravityTargetFace, getTimeUntilChange } from './gravity.js';

let scene, camera, renderer, clock;
let cube, player, ballSystem, gravitySystem;
let currentFace, gameOver, score;
let animationId = null;
let onExitCallback = null;
let keydownHandler = null;
let resizeHandler = null;
let infoDiv = null;

export function init(onExit) {
  onExitCallback = onExit;

  // Scene setup
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x1a1a2e);

  // Camera - fixed isometric view
  camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.set(6, 6, 6);
  camera.lookAt(0, 0, 0);

  // Renderer
  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(window.devicePixelRatio);
  document.body.appendChild(renderer.domElement);

  // Lighting
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
  scene.add(ambientLight);

  const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
  directionalLight.position.set(5, 10, 5);
  scene.add(directionalLight);

  // Create game objects
  cube = createCube();
  scene.add(cube);

  player = createPlayer();
  scene.add(player);

  ballSystem = createBallSystem();
  scene.add(ballSystem.mesh);

  gravitySystem = createGravitySystem();

  // Game state
  currentFace = 2; // Start on top face
  gameOver = false;
  score = 0;

  movePlayerToFace(player, currentFace);

  // UI elements
  infoDiv = document.createElement('div');
  infoDiv.id = 'info-v001';
  infoDiv.style.cssText = 'position:absolute;top:10px;left:10px;color:white;font-family:monospace;font-size:16px;pointer-events:none;text-shadow:1px 1px 2px black;';
  document.body.appendChild(infoDiv);

  // Input handling
  keydownHandler = (e) => {
    // ESC to return to menu
    if (e.code === 'Escape') {
      cleanup();
      if (onExitCallback) onExitCallback();
      return;
    }

    // Prevent arrow key scrolling
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
    }

    // Restart on space if game over
    if (e.code === 'Space' && gameOver) {
      restartGame();
      return;
    }

    if (gameOver) return;

    const direction = {
      'ArrowUp': 'up',
      'ArrowDown': 'down',
      'ArrowLeft': 'left',
      'ArrowRight': 'right'
    }[e.key];

    if (direction) {
      const nextFace = getNeighborFace(currentFace, direction);
      if (nextFace !== null) {
        currentFace = nextFace;
        movePlayerToFace(player, currentFace);
      }
    }
  };
  window.addEventListener('keydown', keydownHandler);

  // Handle window resize
  resizeHandler = () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  };
  window.addEventListener('resize', resizeHandler);

  // Start game loop
  clock = new THREE.Clock();
  animate();
}

function restartGame() {
  gameOver = false;
  score = 0;
  currentFace = 2;
  movePlayerToFace(player, currentFace);
  gravitySystem.timer = 0;
  gravitySystem.currentFace = 3; // Reset to normal gravity (down)
}

function updateUI() {
  const timeLeft = getTimeUntilChange(gravitySystem).toFixed(1);
  const gravityFace = FACE_NAMES[getGravityTargetFace(gravitySystem)];
  const playerFace = FACE_NAMES[currentFace];

  if (gameOver) {
    infoDiv.innerHTML = `<span style="color: #e74c3c; font-size: 24px;">GAME OVER</span><br>` +
      `Score: ${score}<br>` +
      `<span style="font-size: 12px;">Press SPACE to restart | ESC for menu</span>`;
  } else {
    infoDiv.innerHTML = `Time: ${timeLeft}s | Gravity: ${gravityFace} | You: ${playerFace} | Score: ${score}<br>` +
      `<span style="font-size: 12px;">ESC for menu</span>`;
  }
}

function animate() {
  animationId = requestAnimationFrame(animate);

  const deltaTime = Math.min(clock.getDelta(), 0.1); // Cap delta time

  if (!gameOver) {
    // Check for gravity change
    const oldGravityFace = getGravityTargetFace(gravitySystem);
    updateGravity(gravitySystem, deltaTime);
    const newGravityFace = getGravityTargetFace(gravitySystem);

    // If gravity just changed, check loss condition
    if (oldGravityFace !== newGravityFace) {
      if (currentFace === newGravityFace) {
        // Player is on the face gravity is now pulling toward - they lose!
        gameOver = true;
      } else {
        // Survived! Add score
        score++;
      }
    }

    // Update balls with current gravity
    const gravity = getGravityVector(gravitySystem);
    updateBalls(ballSystem, gravity, deltaTime);
  }

  updateUI();
  renderer.render(scene, camera);
}

export function cleanup() {
  // Stop animation loop
  if (animationId) {
    cancelAnimationFrame(animationId);
    animationId = null;
  }

  // Remove event listeners
  if (keydownHandler) {
    window.removeEventListener('keydown', keydownHandler);
    keydownHandler = null;
  }
  if (resizeHandler) {
    window.removeEventListener('resize', resizeHandler);
    resizeHandler = null;
  }

  // Remove DOM elements
  if (renderer && renderer.domElement && renderer.domElement.parentNode) {
    renderer.domElement.parentNode.removeChild(renderer.domElement);
  }
  if (infoDiv && infoDiv.parentNode) {
    infoDiv.parentNode.removeChild(infoDiv);
  }

  // Dispose Three.js objects
  if (renderer) {
    renderer.dispose();
  }

  // Clear references
  scene = null;
  camera = null;
  renderer = null;
  cube = null;
  player = null;
  ballSystem = null;
  gravitySystem = null;
  clock = null;
  infoDiv = null;
}
