// Gravity Game 2D - v0.0.2

// ============= CONSTANTS =============
const BASE_TIMER_DURATION = 4;
const PLAYER_SPEED = 1;
const RAIN_COUNT = 25;
const RAIN_SPEED = 120;
const WIN_SCORE = 6;
const SAFE_SIDES = [0, 1, 2, 3];

// ============= MODULE STATE =============
let canvas, ctx;
let animationId = null;
let onExitCallback = null;
let keydownHandler = null;
let keyupHandler = null;
let resizeHandler = null;
let lastTime = 0;
let isPaused = false;

let gameState = null;
let playerExpression = 'normal'; // 'normal', 'annoyed', 'panic'
let annoyedTimer = 0;
let sweatLevel = 0; // 0-3 sweat drops
let sweatDecayTimer = 0;

// ============= INIT / CLEANUP =============
export function init(onExit) {
  onExitCallback = onExit;
  isPaused = false;

  // Canvas setup
  canvas = document.createElement('canvas');
  document.body.appendChild(canvas);
  ctx = canvas.getContext('2d');

  resizeHandler = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  };
  resizeHandler();
  window.addEventListener('resize', resizeHandler);

  // Initialize game state
  resetGame();

  // Input handlers
  keydownHandler = (e) => {
    if (['ArrowLeft', 'ArrowRight', 'Space', 'Escape'].includes(e.code)) {
      e.preventDefault();
    }

    if (e.code === 'Escape') {
      if (isPaused) {
        isPaused = false;
      } else if (!gameState.gameOver && !gameState.levelComplete) {
        isPaused = true;
      }
      return;
    }

    if (isPaused) {
      if (e.code === 'KeyM') {
        cleanup();
        if (onExitCallback) onExitCallback();
      }
      return;
    }

    if (e.code === 'Space') {
      if (gameState.gameOver || gameState.gameWon) {
        resetGame();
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
  };

  keyupHandler = (e) => {
    if (e.code === 'ArrowLeft' && gameState.playerMoving === -1) {
      gameState.playerMoving = 0;
    } else if (e.code === 'ArrowRight' && gameState.playerMoving === 1) {
      gameState.playerMoving = 0;
    }
  };

  window.addEventListener('keydown', keydownHandler);
  window.addEventListener('keyup', keyupHandler);

  // Start game loop
  lastTime = 0;
  animationId = requestAnimationFrame(gameLoop);
}

export function cleanup() {
  if (animationId) {
    cancelAnimationFrame(animationId);
    animationId = null;
  }

  if (keydownHandler) {
    window.removeEventListener('keydown', keydownHandler);
    keydownHandler = null;
  }
  if (keyupHandler) {
    window.removeEventListener('keyup', keyupHandler);
    keyupHandler = null;
  }
  if (resizeHandler) {
    window.removeEventListener('resize', resizeHandler);
    resizeHandler = null;
  }

  if (canvas && canvas.parentNode) {
    canvas.parentNode.removeChild(canvas);
  }

  canvas = null;
  ctx = null;
  gameState = null;
}

// ============= GAME STATE =============
function resetGame() {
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
    rainDrops: []
  };
  playerExpression = 'normal';
  annoyedTimer = 0;
  sweatLevel = 0;
  sweatDecayTimer = 0;
  initRain();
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

// ============= LEVEL SYSTEM =============
function getLevelConfig(level) {
  return {
    showRain: level >= 1,
    allowBigSwaps: level >= 3,
    timerDuration: Math.max(1.5, BASE_TIMER_DURATION - (level - 3) * 0.5)
  };
}

function getTimerForLevel(level) {
  if (level <= 3) return BASE_TIMER_DURATION;
  return Math.max(1.5, BASE_TIMER_DURATION - (level - 3) * 0.5);
}

// ============= RAIN SYSTEM =============
function createRainDrop() {
  const dir = gameState.rainDirection;
  let x, y;

  switch (dir) {
    case 0: x = Math.random() * canvas.width; y = -10; break;
    case 1: x = canvas.width + 10; y = Math.random() * canvas.height; break;
    case 2: x = Math.random() * canvas.width; y = canvas.height + 10; break;
    case 3: x = -10; y = Math.random() * canvas.height; break;
  }

  return { x, y };
}

function initRain() {
  gameState.rainDrops = [];
  for (let i = 0; i < RAIN_COUNT; i++) {
    const drop = createRainDrop();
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
      case 0: drop.y += speed; break;
      case 1: drop.x -= speed; break;
      case 2: drop.y -= speed; break;
      case 3: drop.x += speed; break;
    }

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

function drawRaindrop(x, y, dir) {
  // Size is 1/5 of player radius
  const playerRadius = Math.min(canvas.width, canvas.height) * 0.03;
  const size = playerRadius / 5 * 6; // Scale factor
  const eyeSize = size * 0.1;
  const eyeOffset = size * 0.12;

  ctx.save();
  ctx.translate(x, y);

  // Rotate based on direction (eyes face forward)
  const rotations = { 0: 0, 1: Math.PI / 2, 2: Math.PI, 3: -Math.PI / 2 };
  ctx.rotate(rotations[dir]);

  // Body (teardrop shape) - white with black outline
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#333333';
  ctx.lineWidth = size * 0.08;
  ctx.beginPath();
  ctx.ellipse(0, 0, size * 0.4, size * 0.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Cute face - eyes (smaller, closer together)
  ctx.fillStyle = '#333333';
  // Left eye
  ctx.beginPath();
  ctx.arc(-eyeOffset, -size * 0.1, eyeSize, 0, Math.PI * 2);
  ctx.fill();
  // Right eye
  ctx.beginPath();
  ctx.arc(eyeOffset, -size * 0.1, eyeSize, 0, Math.PI * 2);
  ctx.fill();

  // Smile
  ctx.strokeStyle = '#333333';
  ctx.lineWidth = size * 0.08;
  ctx.beginPath();
  ctx.arc(0, size * 0.1, size * 0.15, 0.3, Math.PI - 0.3);
  ctx.stroke();

  ctx.restore();
}

function drawRain() {
  const config = getLevelConfig(gameState.level);
  if (!config.showRain) return;

  const dir = gameState.rainDirection;

  for (let drop of gameState.rainDrops) {
    drawRaindrop(drop.x, drop.y, dir);
  }
}

// ============= SQUARE & PLAYER =============
function getSquareBounds() {
  const size = Math.min(canvas.width, canvas.height) * 0.4;
  return {
    x: canvas.width / 2 - size / 2,
    y: canvas.height / 2 - size / 2,
    size: size
  };
}

function getPlayerScreenPosition() {
  const bounds = getSquareBounds();
  const pos = gameState.playerPosition;
  const sideLength = bounds.size;
  let x, y;

  if (pos < 1) {
    x = bounds.x + pos * sideLength;
    y = bounds.y;
  } else if (pos < 2) {
    x = bounds.x + sideLength;
    y = bounds.y + (pos - 1) * sideLength;
  } else if (pos < 3) {
    x = bounds.x + sideLength - (pos - 2) * sideLength;
    y = bounds.y + sideLength;
  } else {
    x = bounds.x;
    y = bounds.y + sideLength - (pos - 3) * sideLength;
  }

  return { x, y };
}

function drawSquare() {
  const bounds = getSquareBounds();

  ctx.fillStyle = '#2d3436';
  ctx.fillRect(bounds.x, bounds.y, bounds.size, bounds.size);

  ctx.strokeStyle = '#dfe6e9';
  ctx.lineWidth = 3;
  ctx.strokeRect(bounds.x, bounds.y, bounds.size, bounds.size);

  const safeSide = SAFE_SIDES[gameState.rainDirection];
  ctx.strokeStyle = '#00b894';
  ctx.lineWidth = 6;
  ctx.beginPath();

  switch (safeSide) {
    case 0:
      ctx.moveTo(bounds.x, bounds.y);
      ctx.lineTo(bounds.x + bounds.size, bounds.y);
      break;
    case 1:
      ctx.moveTo(bounds.x + bounds.size, bounds.y);
      ctx.lineTo(bounds.x + bounds.size, bounds.y + bounds.size);
      break;
    case 2:
      ctx.moveTo(bounds.x + bounds.size, bounds.y + bounds.size);
      ctx.lineTo(bounds.x, bounds.y + bounds.size);
      break;
    case 3:
      ctx.moveTo(bounds.x, bounds.y + bounds.size);
      ctx.lineTo(bounds.x, bounds.y);
      break;
  }
  ctx.stroke();
}

function drawPlayer() {
  const pos = getPlayerScreenPosition();
  const radius = Math.min(canvas.width, canvas.height) * 0.03;

  // Body
  ctx.beginPath();
  ctx.arc(pos.x, pos.y, radius, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = '#636e72';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Face based on expression
  const eyeSize = radius * 0.15;
  const eyeOffset = radius * 0.3;
  const eyeY = pos.y - radius * 0.1;

  ctx.fillStyle = '#333333';
  ctx.strokeStyle = '#333333';
  ctx.lineWidth = radius * 0.08;

  if (playerExpression === 'normal') {
    // ^_^ happy - closed happy eyes
    // Left eye (curved line)
    ctx.beginPath();
    ctx.arc(pos.x - eyeOffset, eyeY, eyeSize * 1.2, Math.PI * 0.2, Math.PI * 0.8);
    ctx.stroke();
    // Right eye
    ctx.beginPath();
    ctx.arc(pos.x + eyeOffset, eyeY, eyeSize * 1.2, Math.PI * 0.2, Math.PI * 0.8);
    ctx.stroke();
    // Smile
    ctx.beginPath();
    ctx.arc(pos.x, pos.y + radius * 0.15, radius * 0.25, 0.3, Math.PI - 0.3);
    ctx.stroke();
  } else if (playerExpression === 'annoyed') {
    // >_< squinty annoyed
    // Left eye (X shape)
    ctx.beginPath();
    ctx.moveTo(pos.x - eyeOffset - eyeSize, eyeY - eyeSize);
    ctx.lineTo(pos.x - eyeOffset + eyeSize, eyeY + eyeSize);
    ctx.moveTo(pos.x - eyeOffset + eyeSize, eyeY - eyeSize);
    ctx.lineTo(pos.x - eyeOffset - eyeSize, eyeY + eyeSize);
    ctx.stroke();
    // Right eye (X shape)
    ctx.beginPath();
    ctx.moveTo(pos.x + eyeOffset - eyeSize, eyeY - eyeSize);
    ctx.lineTo(pos.x + eyeOffset + eyeSize, eyeY + eyeSize);
    ctx.moveTo(pos.x + eyeOffset + eyeSize, eyeY - eyeSize);
    ctx.lineTo(pos.x + eyeOffset - eyeSize, eyeY + eyeSize);
    ctx.stroke();
    // Wavy mouth
    ctx.beginPath();
    ctx.arc(pos.x, pos.y + radius * 0.2, radius * 0.15, 0, Math.PI);
    ctx.stroke();
  } else if (playerExpression === 'panic') {
    // O_O wide-eyed panic
    // Left eye (big circle)
    ctx.beginPath();
    ctx.arc(pos.x - eyeOffset, eyeY, eyeSize * 1.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(pos.x - eyeOffset, eyeY, eyeSize * 0.5, 0, Math.PI * 2);
    ctx.fill();
    // Right eye
    ctx.beginPath();
    ctx.arc(pos.x + eyeOffset, eyeY, eyeSize * 1.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(pos.x + eyeOffset, eyeY, eyeSize * 0.5, 0, Math.PI * 2);
    ctx.fill();
    // Small open mouth
    ctx.beginPath();
    ctx.arc(pos.x, pos.y + radius * 0.25, radius * 0.12, 0, Math.PI * 2);
    ctx.stroke();

  }

  // Draw sweat drops based on sweatLevel (separate from expression)
  if (sweatLevel > 0) {
    const dropBaseSize = radius * 0.35 * (0.6 + (sweatLevel / 3) * 0.4);

    ctx.fillStyle = '#74b9ff'; // Light blue sweat

    for (let i = 0; i < sweatLevel; i++) {
      const dropX = pos.x + radius * (0.7 + i * 0.15);
      const dropY = pos.y - radius * (0.4 - i * 0.25);
      const dropSize = dropBaseSize * (1 - i * 0.2);

      // Teardrop shape
      ctx.beginPath();
      ctx.ellipse(dropX, dropY, dropSize * 0.6, dropSize, 0, 0, Math.PI * 2);
      ctx.fill();

      // Highlight
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(dropX - dropSize * 0.2, dropY - dropSize * 0.3, dropSize * 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#74b9ff';
    }
  }
}

// ============= GAME LOGIC =============
function getPlayerSide() {
  return Math.floor(gameState.playerPosition);
}

function checkWinLoss() {
  const playerSide = getPlayerSide();
  const safeSide = SAFE_SIDES[gameState.rainDirection];

  if (playerSide === safeSide) {
    gameState.score++;
    if (gameState.score >= WIN_SCORE) {
      gameState.levelComplete = true;
    }
    return true;
  } else {
    gameState.gameOver = true;
    return false;
  }
}

function rotateRain() {
  const config = getLevelConfig(gameState.level);

  if (config.allowBigSwaps) {
    const steps = Math.floor(Math.random() * 3) + 1;
    gameState.rainDirection = (gameState.rainDirection + steps) % 4;
  } else {
    gameState.rainDirection = (gameState.rainDirection + 1) % 4;
  }

  // Don't reinitialize - let existing drops continue from current positions
  // They'll fall off screen and respawn from new direction naturally
}

function updatePlayer(deltaTime) {
  if (gameState.playerMoving !== 0) {
    gameState.playerPosition += gameState.playerMoving * PLAYER_SPEED * deltaTime;
    if (gameState.playerPosition < 0) gameState.playerPosition += 4;
    if (gameState.playerPosition >= 4) gameState.playerPosition -= 4;
  }
}

function checkRainCollision() {
  const playerPos = getPlayerScreenPosition();
  const playerRadius = Math.min(canvas.width, canvas.height) * 0.03;

  for (let drop of gameState.rainDrops) {
    const dx = drop.x - playerPos.x;
    const dy = drop.y - playerPos.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist < playerRadius * 1.2) {
      return true;
    }
  }
  return false;
}

function updatePlayerExpression(deltaTime) {
  // Decrease annoyed timer
  if (annoyedTimer > 0) {
    annoyedTimer -= deltaTime;
  }

  // Check for panic condition: timer < 1.0s AND on wrong side
  const playerSide = getPlayerSide();
  const safeSide = SAFE_SIDES[gameState.rainDirection];
  const isOnWrongSide = playerSide !== safeSide;

  if (gameState.timer < 1.0 && isOnWrongSide) {
    playerExpression = 'panic';
    // Set sweat level based on panic intensity
    const panicIntensity = Math.max(0, 1 - (gameState.timer / 1.0));
    sweatLevel = Math.ceil(panicIntensity * 3);
    sweatDecayTimer = 0; // Reset decay timer while panicking
  } else if (annoyedTimer > 0) {
    playerExpression = 'annoyed';
  } else {
    playerExpression = 'normal';
  }

  // Decay sweat when not panicking
  if (playerExpression !== 'panic' && sweatLevel > 0) {
    sweatDecayTimer += deltaTime;
    if (sweatDecayTimer >= 0.25) {
      sweatLevel--;
      sweatDecayTimer = 0;
    }
  }

  // Check rain collision
  const config = getLevelConfig(gameState.level);
  if (config.showRain && checkRainCollision()) {
    playerExpression = 'annoyed';
    annoyedTimer = 0.3; // Stay annoyed for 0.3 seconds
  }
}

function updateGame(deltaTime) {
  if (isPaused) return;
  if (gameState.gameOver || gameState.levelComplete || gameState.gameWon) return;

  const timerDuration = getTimerForLevel(gameState.level);
  gameState.timer -= deltaTime;

  if (gameState.timer <= 0) {
    if (checkWinLoss()) {
      if (!gameState.levelComplete) {
        rotateRain();
        gameState.timer = timerDuration;
      }
    }
  }

  updatePlayer(deltaTime);
  updatePlayerExpression(deltaTime);

  const config = getLevelConfig(gameState.level);
  if (config.showRain) {
    updateRain(deltaTime);
  }
}

// ============= UI =============
function drawUI() {
  const config = getLevelConfig(gameState.level);
  const timerDuration = getTimerForLevel(gameState.level);

  ctx.fillStyle = '#ffffff';
  ctx.font = '24px monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(`Level: ${gameState.level}`, 20, 40);
  ctx.fillText(`Score: ${gameState.score}/${WIN_SCORE}`, 20, 70);

  // Timer bar
  const timerWidth = 200;
  const timerHeight = 20;
  const timerX = 20;
  const timerY = 90;
  const progress = gameState.timer / timerDuration;

  ctx.fillStyle = '#636e72';
  ctx.fillRect(timerX, timerY, timerWidth, timerHeight);

  ctx.fillStyle = progress > 0.3 ? '#00b894' : '#e74c3c';
  ctx.fillRect(timerX, timerY, timerWidth * progress, timerHeight);

  ctx.strokeStyle = '#dfe6e9';
  ctx.lineWidth = 2;
  ctx.strokeRect(timerX, timerY, timerWidth, timerHeight);

  if (config.showRain) {
    const arrows = { 0: '\u2193', 1: '\u2190', 2: '\u2191', 3: '\u2192' };
    ctx.font = '24px monospace';
    ctx.fillStyle = '#6ec6ff';
    ctx.fillText(`Rain: ${arrows[gameState.rainDirection]}`, 20, 145);
  }

  drawInstructions();
  drawOverlays();
}

function drawInstructions() {
  const x = canvas.width - 20;
  let y = 40;
  const lineHeight = 28;

  ctx.font = '18px monospace';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'alphabetic';

  ctx.fillStyle = '#ffffff';
  ctx.fillText('CONTROLS', x, y);
  y += lineHeight;
  ctx.fillStyle = '#b2bec3';
  ctx.fillText('\u2190 \u2192  Move around square', x, y);
  y += lineHeight;
  ctx.fillText('ESC  Pause / Menu', x, y);
  y += lineHeight * 1.5;

  ctx.fillStyle = '#ffffff';
  ctx.fillText('GOAL', x, y);
  y += lineHeight;
  ctx.fillStyle = '#b2bec3';
  ctx.fillText('Stay on the GREEN side', x, y);
  y += lineHeight;
  ctx.fillText('when the timer runs out', x, y);
  y += lineHeight * 1.5;

  ctx.fillStyle = '#ffffff';
  ctx.fillText('WIN', x, y);
  y += lineHeight;
  ctx.fillStyle = '#b2bec3';
  ctx.fillText(`Survive ${WIN_SCORE} times to`, x, y);
  y += lineHeight;
  ctx.fillText('complete the level', x, y);
  y += lineHeight * 1.5;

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

function drawOverlays() {
  const cx = canvas.width / 2;
  const cy = canvas.height / 2;

  if (isPaused) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#ffffff';
    ctx.font = '48px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('PAUSED', cx, cy - 40);

    ctx.fillStyle = '#b2bec3';
    ctx.font = '18px monospace';
    ctx.fillText('Press ESC to resume', cx, cy + 10);
    ctx.fillText('Press M for main menu', cx, cy + 40);
  }

  if (gameState.levelComplete) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#00b894';
    ctx.font = '48px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`LEVEL ${gameState.level} COMPLETE!`, cx, cy - 40);

    ctx.fillStyle = '#ffffff';
    ctx.font = '24px monospace';
    ctx.fillText('Press SPACE for next level', cx, cy + 20);
  }

  if (gameState.gameOver) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#e74c3c';
    ctx.font = '48px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('GAME OVER', cx, cy - 40);

    ctx.fillStyle = '#ffffff';
    ctx.font = '24px monospace';
    ctx.fillText(`Reached Level ${gameState.level}`, cx, cy + 10);

    ctx.font = '18px monospace';
    ctx.fillStyle = '#b2bec3';
    ctx.fillText('Press SPACE to restart', cx, cy + 50);
  }
}

// ============= RENDER =============
function render() {
  ctx.fillStyle = '#1a1a2e';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  drawRain();
  drawSquare();
  drawPlayer();
  drawUI();
}

// ============= GAME LOOP =============
function gameLoop(currentTime) {
  const deltaTime = Math.min((currentTime - lastTime) / 1000, 0.1);
  lastTime = currentTime;

  updateGame(deltaTime);
  render();

  animationId = requestAnimationFrame(gameLoop);
}
