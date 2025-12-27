// Gravity Game 2D - Complete Implementation

// ============= CONSTANTS =============
const BASE_TIMER_DURATION = 4; // seconds between rain direction changes
const PLAYER_SPEED = 1; // units per second (1 = one side per second)
const RAIN_COUNT = 100;
const RAIN_SPEED = 300; // pixels per second
const WIN_SCORE = 6; // points needed to win a level

// Rain directions: 0=down, 1=left, 2=up, 3=right
const DIRECTIONS = ['down', 'left', 'up', 'right'];

// Safe side for each rain direction (opposite side)
const SAFE_SIDES = [0, 1, 2, 3]; // index matches rain direction

// ============= CANVAS SETUP =============
const canvas = document.createElement('canvas');
document.body.appendChild(canvas);
const ctx = canvas.getContext('2d');

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

// ============= LEVEL SYSTEM =============
function getLevelConfig(level) {
  return {
    showRain: level >= 2,
    allowBigSwaps: level >= 3, // 90/180/270 degree swaps
    timerDuration: Math.max(1.5, BASE_TIMER_DURATION - (level - 3) * 0.5) // decreases after level 3
  };
}

function getTimerForLevel(level) {
  if (level <= 3) return BASE_TIMER_DURATION;
  return Math.max(1.5, BASE_TIMER_DURATION - (level - 3) * 0.5);
}

// ============= GAME STATE =============
let gameState = {
  level: 1,
  score: 0,
  gameOver: false,
  gameWon: false,
  levelComplete: false,
  timer: BASE_TIMER_DURATION,
  rainDirection: 0, // 0=down, 1=left, 2=up, 3=right
  playerPosition: 0.5, // 0-4 around perimeter (starts at middle of top)
  playerMoving: 0, // -1=left, 0=still, 1=right
  rainDrops: [],
  levelTransitionTimer: 0
};

// ============= RAIN SYSTEM =============
function createRainDrop() {
  const dir = gameState.rainDirection;

  let x, y;

  // Spawn from opposite edge of rain direction
  switch (dir) {
    case 0: // rain falls down, spawn from top
      x = Math.random() * canvas.width;
      y = -10;
      break;
    case 1: // rain falls left, spawn from right
      x = canvas.width + 10;
      y = Math.random() * canvas.height;
      break;
    case 2: // rain falls up, spawn from bottom
      x = Math.random() * canvas.width;
      y = canvas.height + 10;
      break;
    case 3: // rain falls right, spawn from left
      x = -10;
      y = Math.random() * canvas.height;
      break;
  }

  return { x, y };
}

function initRain() {
  gameState.rainDrops = [];
  for (let i = 0; i < RAIN_COUNT; i++) {
    const drop = createRainDrop();
    // Spread initial drops across the screen
    const dir = gameState.rainDirection;
    if (dir === 0) drop.y = Math.random() * canvas.height;
    else if (dir === 1) drop.x = Math.random() * canvas.width;
    else if (dir === 2) drop.y = Math.random() * canvas.height;
    else if (dir === 3) drop.x = Math.random() * canvas.width;
    gameState.rainDrops.push(drop);
  }
}

function updateRain(deltaTime) {
  const dir = gameState.rainDirection;
  const speed = RAIN_SPEED * deltaTime;

  for (let drop of gameState.rainDrops) {
    switch (dir) {
      case 0: drop.y += speed; break; // down
      case 1: drop.x -= speed; break; // left
      case 2: drop.y -= speed; break; // up
      case 3: drop.x += speed; break; // right
    }

    // Recycle drops that go off screen
    const offScreen =
      (dir === 0 && drop.y > canvas.height + 10) ||
      (dir === 1 && drop.x < -10) ||
      (dir === 2 && drop.y < -10) ||
      (dir === 3 && drop.x > canvas.width + 10);

    if (offScreen) {
      const newDrop = createRainDrop();
      drop.x = newDrop.x;
      drop.y = newDrop.y;
    }
  }
}

function drawRain() {
  const config = getLevelConfig(gameState.level);
  if (!config.showRain) return;

  ctx.fillStyle = '#6ec6ff';
  const dir = gameState.rainDirection;

  for (let drop of gameState.rainDrops) {
    ctx.beginPath();
    if (dir === 0 || dir === 2) {
      // Vertical rain - draw as vertical line
      ctx.ellipse(drop.x, drop.y, 2, 6, 0, 0, Math.PI * 2);
    } else {
      // Horizontal rain - draw as horizontal line
      ctx.ellipse(drop.x, drop.y, 6, 2, 0, 0, Math.PI * 2);
    }
    ctx.fill();
  }
}

// ============= SQUARE & PLAYER =============
function getSquareBounds() {
  const size = Math.min(canvas.width, canvas.height) * 0.4;
  const centerX = canvas.width / 2;
  const centerY = canvas.height / 2;
  return {
    x: centerX - size / 2,
    y: centerY - size / 2,
    size: size
  };
}

function getPlayerScreenPosition() {
  const bounds = getSquareBounds();
  const pos = gameState.playerPosition;
  const sideLength = bounds.size;

  let x, y;

  if (pos < 1) {
    // Top side
    x = bounds.x + pos * sideLength;
    y = bounds.y;
  } else if (pos < 2) {
    // Right side
    x = bounds.x + sideLength;
    y = bounds.y + (pos - 1) * sideLength;
  } else if (pos < 3) {
    // Bottom side
    x = bounds.x + sideLength - (pos - 2) * sideLength;
    y = bounds.y + sideLength;
  } else {
    // Left side
    x = bounds.x;
    y = bounds.y + sideLength - (pos - 3) * sideLength;
  }

  return { x, y };
}

function drawSquare() {
  const bounds = getSquareBounds();

  // Fill
  ctx.fillStyle = '#2d3436';
  ctx.fillRect(bounds.x, bounds.y, bounds.size, bounds.size);

  // Border
  ctx.strokeStyle = '#dfe6e9';
  ctx.lineWidth = 3;
  ctx.strokeRect(bounds.x, bounds.y, bounds.size, bounds.size);

  // Highlight safe side
  const safeSide = SAFE_SIDES[gameState.rainDirection];
  ctx.strokeStyle = '#00b894';
  ctx.lineWidth = 6;
  ctx.beginPath();

  switch (safeSide) {
    case 0: // top
      ctx.moveTo(bounds.x, bounds.y);
      ctx.lineTo(bounds.x + bounds.size, bounds.y);
      break;
    case 1: // right
      ctx.moveTo(bounds.x + bounds.size, bounds.y);
      ctx.lineTo(bounds.x + bounds.size, bounds.y + bounds.size);
      break;
    case 2: // bottom
      ctx.moveTo(bounds.x + bounds.size, bounds.y + bounds.size);
      ctx.lineTo(bounds.x, bounds.y + bounds.size);
      break;
    case 3: // left
      ctx.moveTo(bounds.x, bounds.y + bounds.size);
      ctx.lineTo(bounds.x, bounds.y);
      break;
  }
  ctx.stroke();
}

function drawPlayer() {
  const pos = getPlayerScreenPosition();
  const radius = Math.min(canvas.width, canvas.height) * 0.03;

  ctx.beginPath();
  ctx.arc(pos.x, pos.y, radius, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = '#636e72';
  ctx.lineWidth = 2;
  ctx.stroke();
}

// ============= UI =============
function drawUI() {
  const config = getLevelConfig(gameState.level);
  const timerDuration = getTimerForLevel(gameState.level);

  // Level and Score
  ctx.fillStyle = '#ffffff';
  ctx.font = '24px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`Level: ${gameState.level}`, 20, 40);
  ctx.fillText(`Score: ${gameState.score}/${WIN_SCORE}`, 20, 70);

  // Timer bar
  const timerWidth = 200;
  const timerHeight = 20;
  const timerX = 20;
  const timerY = 90;
  const progress = gameState.timer / timerDuration;

  // Background
  ctx.fillStyle = '#636e72';
  ctx.fillRect(timerX, timerY, timerWidth, timerHeight);

  // Progress
  const color = progress > 0.3 ? '#00b894' : '#e74c3c';
  ctx.fillStyle = color;
  ctx.fillRect(timerX, timerY, timerWidth * progress, timerHeight);

  // Border
  ctx.strokeStyle = '#dfe6e9';
  ctx.lineWidth = 2;
  ctx.strokeRect(timerX, timerY, timerWidth, timerHeight);

  // Direction indicator (only show if rain is visible)
  if (config.showRain) {
    const arrows = { 0: '\u2193', 1: '\u2190', 2: '\u2191', 3: '\u2192' };
    ctx.font = '24px monospace';
    ctx.fillStyle = '#6ec6ff';
    ctx.textAlign = 'left';
    ctx.fillText(`Rain: ${arrows[gameState.rainDirection]}`, 20, 145);
  }

  // Instructions (right side)
  drawInstructions();

  // Level complete overlay
  if (gameState.levelComplete) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#00b894';
    ctx.font = '48px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`LEVEL ${gameState.level} COMPLETE!`, canvas.width / 2, canvas.height / 2 - 40);

    ctx.fillStyle = '#ffffff';
    ctx.font = '24px monospace';
    ctx.fillText('Press SPACE for next level', canvas.width / 2, canvas.height / 2 + 20);
  }

  // Game over overlay
  if (gameState.gameOver) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#e74c3c';
    ctx.font = '48px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2 - 40);

    ctx.fillStyle = '#ffffff';
    ctx.font = '24px monospace';
    ctx.fillText(`Reached Level ${gameState.level}`, canvas.width / 2, canvas.height / 2 + 10);

    ctx.font = '18px monospace';
    ctx.fillStyle = '#b2bec3';
    ctx.fillText('Press SPACE to restart', canvas.width / 2, canvas.height / 2 + 50);
  }

  // Game won overlay
  if (gameState.gameWon) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#f1c40f';
    ctx.font = '48px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('YOU WIN!', canvas.width / 2, canvas.height / 2 - 40);

    ctx.fillStyle = '#ffffff';
    ctx.font = '24px monospace';
    ctx.fillText(`Completed all levels!`, canvas.width / 2, canvas.height / 2 + 10);

    ctx.font = '18px monospace';
    ctx.fillStyle = '#b2bec3';
    ctx.fillText('Press SPACE to play again', canvas.width / 2, canvas.height / 2 + 50);
  }
}

function drawInstructions() {
  const config = getLevelConfig(gameState.level);
  const x = canvas.width - 20;
  let y = 40;
  const lineHeight = 28;

  ctx.font = '18px monospace';
  ctx.textAlign = 'right';
  ctx.fillStyle = '#b2bec3';

  // Controls
  ctx.fillStyle = '#ffffff';
  ctx.fillText('CONTROLS', x, y);
  y += lineHeight;
  ctx.fillStyle = '#b2bec3';
  ctx.fillText('\u2190 \u2192  Move around square', x, y);
  y += lineHeight * 1.5;

  // Goal
  ctx.fillStyle = '#ffffff';
  ctx.fillText('GOAL', x, y);
  y += lineHeight;
  ctx.fillStyle = '#b2bec3';
  ctx.fillText('Stay on the GREEN side', x, y);
  y += lineHeight;
  ctx.fillText('when the timer runs out', x, y);
  y += lineHeight * 1.5;

  // Win condition
  ctx.fillStyle = '#ffffff';
  ctx.fillText('WIN', x, y);
  y += lineHeight;
  ctx.fillStyle = '#b2bec3';
  ctx.fillText(`Survive ${WIN_SCORE} times to`, x, y);
  y += lineHeight;
  ctx.fillText('complete the level', x, y);
  y += lineHeight * 1.5;

  // Level info
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`LEVEL ${gameState.level}`, x, y);
  y += lineHeight;
  ctx.fillStyle = '#b2bec3';

  if (gameState.level === 1) {
    ctx.fillText('Learn the basics', x, y);
  } else if (gameState.level === 2) {
    ctx.fillText('Rain shows direction', x, y);
  } else if (gameState.level === 3) {
    ctx.fillText('Target can jump further!', x, y);
  } else {
    ctx.fillText(`Timer: ${getTimerForLevel(gameState.level).toFixed(1)}s`, x, y);
  }
}

// ============= GAME LOGIC =============
function getPlayerSide() {
  const pos = gameState.playerPosition;
  return Math.floor(pos); // 0=top, 1=right, 2=bottom, 3=left
}

function checkWinLoss() {
  const playerSide = getPlayerSide();
  const safeSide = SAFE_SIDES[gameState.rainDirection];

  if (playerSide === safeSide) {
    gameState.score++;
    if (gameState.score >= WIN_SCORE) {
      gameState.levelComplete = true;
    }
    return true; // survived
  } else {
    gameState.gameOver = true;
    return false; // lost
  }
}

function rotateRain() {
  const config = getLevelConfig(gameState.level);

  if (config.allowBigSwaps) {
    // Can rotate by 1, 2, or 3 steps (90, 180, or 270 degrees)
    const steps = Math.floor(Math.random() * 3) + 1; // 1, 2, or 3
    gameState.rainDirection = (gameState.rainDirection + steps) % 4;
  } else {
    // Always rotate by 1 step (90 degrees)
    gameState.rainDirection = (gameState.rainDirection + 1) % 4;
  }

  initRain(); // Reset rain for new direction
}

function updatePlayer(deltaTime) {
  if (gameState.playerMoving !== 0) {
    gameState.playerPosition += gameState.playerMoving * PLAYER_SPEED * deltaTime;

    // Wrap around
    if (gameState.playerPosition < 0) gameState.playerPosition += 4;
    if (gameState.playerPosition >= 4) gameState.playerPosition -= 4;
  }
}

function updateGame(deltaTime) {
  if (gameState.gameOver || gameState.levelComplete || gameState.gameWon) return;

  const timerDuration = getTimerForLevel(gameState.level);

  // Update timer
  gameState.timer -= deltaTime;

  if (gameState.timer <= 0) {
    // Time's up - check if player survived
    if (checkWinLoss()) {
      if (!gameState.levelComplete) {
        // Survived but level not complete - rotate rain and reset timer
        rotateRain();
        gameState.timer = timerDuration;
      }
    }
    // If lost, gameOver is now true
  }

  updatePlayer(deltaTime);

  const config = getLevelConfig(gameState.level);
  if (config.showRain) {
    updateRain(deltaTime);
  }
}

function nextLevel() {
  gameState.level++;
  gameState.score = 0;
  gameState.levelComplete = false;
  gameState.timer = getTimerForLevel(gameState.level);
  gameState.rainDirection = 0;
  gameState.playerPosition = 0.5;
  gameState.playerMoving = 0;
  initRain();
}

function restartGame() {
  gameState = {
    level: 1,
    score: 0,
    gameOver: false,
    gameWon: false,
    levelComplete: false,
    timer: BASE_TIMER_DURATION,
    rainDirection: 0,
    playerPosition: 0.5,
    playerMoving: 0,
    rainDrops: [],
    levelTransitionTimer: 0
  };
  initRain();
}

// ============= INPUT =============
window.addEventListener('keydown', (e) => {
  if (['ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
    e.preventDefault();
  }

  if (e.code === 'Space') {
    if (gameState.gameOver || gameState.gameWon) {
      restartGame();
      return;
    }
    if (gameState.levelComplete) {
      nextLevel();
      return;
    }
  }

  if (gameState.gameOver || gameState.levelComplete || gameState.gameWon) return;

  if (e.code === 'ArrowLeft') {
    gameState.playerMoving = -1;
  } else if (e.code === 'ArrowRight') {
    gameState.playerMoving = 1;
  }
});

window.addEventListener('keyup', (e) => {
  if (e.code === 'ArrowLeft' && gameState.playerMoving === -1) {
    gameState.playerMoving = 0;
  } else if (e.code === 'ArrowRight' && gameState.playerMoving === 1) {
    gameState.playerMoving = 0;
  }
});

// ============= RENDER =============
function render() {
  // Clear
  ctx.fillStyle = '#1a1a2e';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Draw in order
  drawRain();
  drawSquare();
  drawPlayer();
  drawUI();
}

// ============= GAME LOOP =============
let lastTime = 0;

function gameLoop(currentTime) {
  const deltaTime = Math.min((currentTime - lastTime) / 1000, 0.1);
  lastTime = currentTime;

  updateGame(deltaTime);
  render();

  requestAnimationFrame(gameLoop);
}

// ============= START =============
initRain();
requestAnimationFrame(gameLoop);
