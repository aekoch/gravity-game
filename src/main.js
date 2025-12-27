// Gravity Game - Main Menu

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

// ============= STATE =============
let currentVersion = null;
let buttons = [];

// ============= BUTTON SYSTEM =============
function createButton(id, x, y, width, height, label, color = '#00b894') {
  return { id, x, y, width, height, label, color, hovered: false };
}

function updateButtons() {
  const cx = canvas.width / 2;
  const cy = canvas.height / 2;

  buttons = [
    createButton('start', cx - 100, cy - 20, 200, 60, 'START', '#00b894'),
    createButton('v001', cx - 160, cy + 80, 100, 40, 'v0.0.1', '#636e72'),
    createButton('v002', cx - 50, cy + 80, 100, 40, 'v0.0.2', '#636e72'),
    createButton('v003', cx + 60, cy + 80, 100, 40, 'v0.0.3', '#636e72')
  ];
}

function drawButton(btn) {
  ctx.fillStyle = btn.hovered ? lightenColor(btn.color) : btn.color;
  ctx.beginPath();
  ctx.roundRect(btn.x, btn.y, btn.width, btn.height, 8);
  ctx.fill();

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = btn.height > 50 ? '24px monospace' : '18px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(btn.label, btn.x + btn.width / 2, btn.y + btn.height / 2);
}

function lightenColor(hex) {
  const colors = {
    '#00b894': '#00d9a7',
    '#636e72': '#7f8c8d'
  };
  return colors[hex] || hex;
}

function pointInButton(x, y, btn) {
  return x >= btn.x && x <= btn.x + btn.width && y >= btn.y && y <= btn.y + btn.height;
}

// ============= MENU RENDERING =============
function drawMenu() {
  ctx.fillStyle = '#1a1a2e';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const cx = canvas.width / 2;
  const cy = canvas.height / 2;

  // Title
  ctx.fillStyle = '#ffffff';
  ctx.font = '56px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('GRAVITY GAME', cx, cy - 140);

  // Subtitle
  ctx.fillStyle = '#b2bec3';
  ctx.font = '20px monospace';
  ctx.fillText('Stay on the safe side!', cx, cy - 90);

  // Draw buttons
  for (const btn of buttons) {
    drawButton(btn);
  }

  // Version label
  ctx.fillStyle = '#636e72';
  ctx.font = '14px monospace';
  ctx.fillText('Choose a version to play:', cx, cy + 60);
}

// ============= VERSION LOADING =============
async function loadVersion(versionId) {
  // Hide menu canvas
  canvas.style.display = 'none';

  try {
    const mod = await import(`./versions/${versionId}/index.js`);
    currentVersion = mod;
    mod.init(returnToMenu);
  } catch (err) {
    console.error('Failed to load version:', err);
    canvas.style.display = 'block';
  }
}

function returnToMenu() {
  currentVersion = null;
  canvas.style.display = 'block';
  updateButtons();
  render();
}

// ============= INPUT =============
canvas.addEventListener('mousemove', (e) => {
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;

  for (const btn of buttons) {
    btn.hovered = pointInButton(x, y, btn);
  }

  const anyHovered = buttons.some(b => b.hovered);
  canvas.style.cursor = anyHovered ? 'pointer' : 'default';

  render();
});

canvas.addEventListener('click', (e) => {
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;

  for (const btn of buttons) {
    if (pointInButton(x, y, btn)) {
      handleButtonClick(btn.id);
      break;
    }
  }
});

function handleButtonClick(id) {
  switch (id) {
    case 'start':
    case 'v003':
      loadVersion('v003');
      break;
    case 'v002':
      loadVersion('v002');
      break;
    case 'v001':
      loadVersion('v001');
      break;
  }
}

// ============= RENDER =============
function render() {
  if (currentVersion) return; // Version is handling rendering
  updateButtons();
  drawMenu();
}

// ============= START =============
updateButtons();
render();
