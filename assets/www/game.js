// DEFENDER GRENZLINIE - Professionelle Version
// Alle DOM-Elemente werden erst geladen, wenn Window ready ist

let canvas, ctx, screens, buttons, statusDisplay, input;

function initDOM() {
  canvas = document.getElementById('gameCanvas');
  ctx = canvas.getContext('2d');

  screens = {
    intro: document.getElementById('introScreen'),
    settings: document.getElementById('settingsScreen'),
    briefing: document.getElementById('briefingScreen'),
    controls: document.getElementById('controlsScreen'),
    gameHeader: document.getElementById('gameHeader'),
    gameContainer: document.getElementById('gameContainer'),
    gameControls: document.getElementById('gameControls')
  };

  buttons = {
    confirmSettings: document.getElementById('confirmSettingsButton'),
    backFromSettings: document.getElementById('backFromSettingsButton'),
    continue: document.getElementById('continueButton'),
    backToBriefing: document.getElementById('backToBriefingButton'),
    startGame: document.getElementById('startGameButton'),
    backFromControls: document.getElementById('backFromControlsButton'),
    pause: document.getElementById('pauseButton'),
    settings: document.getElementById('settingsButton'),
    quit: document.getElementById('quitButton')
  };

  statusDisplay = {
    score: document.getElementById('scoreDisplay'),
    lives: document.getElementById('livesDisplay'),
    status: document.getElementById('statusDisplay')
  };
}

const DIFFICULTY_LEVELS = {
  easy: { name: 'LEICHT', speed: 2, spawnRate: 1000, lives: 5, bombs: 5 },
  normal: { name: 'NORMAL', speed: 3.5, spawnRate: 700, lives: 3, bombs: 3 },
  hard: { name: 'SCHWER', speed: 5, spawnRate: 500, lives: 2, bombs: 2 },
  extreme: { name: 'EXTREM', speed: 7, spawnRate: 300, lives: 1, bombs: 1 }
};

const VISION_MODES = {
  'day-only': 'TAG',
  'mixed': 'TAG/NACHT',
  'night-only': 'NACHT',
  'nightvision': 'NACHTSICHT'
};

let gameState = {
  currentScreen: 'intro',
  difficulty: DIFFICULTY_LEVELS.normal,
  visionMode: 'day-only',
  musicEnabled: true,
  soundsEnabled: true,
  sofunkEnabled: true,
  particlesEnabled: true,
  radarEnabled: true,
  gridEnabled: true,
  isRunning: false,
  isPaused: false,
  score: 0,
  lives: 3,
  bombs: 3,
  gameTime: 0,
  enemies: [],
  projectiles: [],
  drones: []
};

const player = {
  x: 400,
  y: 540,
  width: 40,
  height: 50,
  speed: 6,
  fireRate: 150,
  lastShot: 0
};

input = {
  keys: {},
  mouseX: 400,
  mouseY: 300,
  touchX: 400,
  touchY: 300,
  isTouching: false,
  isMobile: /iPhone|iPad|iPod|Android|webOS|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
};

function hideAllScreens() {
  Object.values(screens).forEach(screen => {
    if (screen) screen.style.display = 'none';
  });
}

function showScreen(screenName) {
  hideAllScreens();
  gameState.currentScreen = screenName;
  
  if (screens[screenName]) {
    screens[screenName].style.display = '';
  }
  
  if (screenName === 'gameContainer') {
    if (screens.gameHeader) screens.gameHeader.style.display = 'block';
    if (screens.gameControls) screens.gameControls.style.display = 'block';
  } else {
    if (screens.gameHeader) screens.gameHeader.style.display = 'none';
    if (screens.gameControls) screens.gameControls.style.display = 'none';
  }
}

function setupEventListeners() {
  // Intro Screen
  if (screens.intro) {
    screens.intro.addEventListener('click', () => showScreen('settings'));
  }

  // Settings
  if (buttons.confirmSettings) {
    buttons.confirmSettings.addEventListener('click', () => {
      captureSettings();
      showScreen('briefing');
    });
  }
  if (buttons.backFromSettings) {
    buttons.backFromSettings.addEventListener('click', () => showScreen('intro'));
  }

  // Briefing
  if (buttons.continue) {
    buttons.continue.addEventListener('click', () => showScreen('controls'));
  }
  if (buttons.backToBriefing) {
    buttons.backToBriefing.addEventListener('click', () => showScreen('settings'));
  }

  // Controls
  if (buttons.startGame) {
    buttons.startGame.addEventListener('click', () => startGame());
  }
  if (buttons.backFromControls) {
    buttons.backFromControls.addEventListener('click', () => showScreen('briefing'));
  }

  // Game
  if (buttons.pause) buttons.pause.addEventListener('click', togglePause);
  if (buttons.settings) buttons.settings.addEventListener('click', pauseAndSettings);
  if (buttons.quit) buttons.quit.addEventListener('click', quitGame);

  // Keyboard
  document.addEventListener('keydown', (e) => {
    input.keys[e.key] = true;
    if (gameState.isRunning && e.key === 'Enter') showScreen('intro');
  });
  document.addEventListener('keyup', (e) => {
    input.keys[e.key] = false;
  });

  // Mouse
  document.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    input.mouseX = e.clientX - rect.left;
    input.mouseY = e.clientY - rect.top;
  });
  document.addEventListener('click', () => {
    if (gameState.isRunning && !gameState.isPaused) playerShoot();
  });

  // Touch
  if (canvas) {
    canvas.addEventListener('touchstart', (e) => {
      input.isTouching = true;
      const rect = canvas.getBoundingClientRect();
      input.touchX = e.touches[0].clientX - rect.left;
      input.touchY = e.touches[0].clientY - rect.top;
    });
    canvas.addEventListener('touchmove', (e) => {
      e.preventDefault();
      const rect = canvas.getBoundingClientRect();
      input.touchX = e.touches[0].clientX - rect.left;
      input.touchY = e.touches[0].clientY - rect.top;
    });
    canvas.addEventListener('touchend', () => {
      input.isTouching = false;
    });
  }

  // Settings selectors
  document.querySelectorAll('.difficulty-card').forEach(card => {
    card.addEventListener('click', () => {
      document.querySelectorAll('.difficulty-card').forEach(c => c.style.background = '');
      card.style.background = 'rgba(0, 255, 0, 0.1)';
      gameState.difficulty = DIFFICULTY_LEVELS[card.dataset.difficulty];
    });
  });

  document.querySelectorAll('.vision-card').forEach(card => {
    card.addEventListener('click', () => {
      document.querySelectorAll('.vision-card').forEach(c => c.style.background = '');
      card.style.background = 'rgba(0, 255, 0, 0.1)';
      gameState.visionMode = card.dataset.vision;
    });
  });

  // Checkboxes
  const checks = {
    'musicToggle': 'musicEnabled',
    'soundsToggle': 'soundsEnabled',
    'sofunkToggle': 'sofunkEnabled',
    'particlesToggle': 'particlesEnabled',
    'radarToggle': 'radarEnabled',
    'gridToggle': 'gridEnabled'
  };

  Object.entries(checks).forEach(([id, key]) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('change', (e) => { gameState[key] = e.target.checked; });
  });
}

function captureSettings() {
  const diff = document.querySelector('.difficulty-card[style*="background"]');
  const vis = document.querySelector('.vision-card[style*="background"]');
  if (diff) gameState.difficulty = DIFFICULTY_LEVELS[diff.dataset.difficulty];
  if (vis) gameState.visionMode = vis.dataset.vision;
}

function startGame() {
  gameState.isRunning = true;
  gameState.isPaused = false;
  gameState.score = 0;
  gameState.lives = gameState.difficulty.lives;
  gameState.bombs = gameState.difficulty.bombs;
  gameState.enemies = [];
  gameState.projectiles = [];
  player.x = canvas.width / 2;
  player.y = canvas.height - 60;
  showScreen('gameContainer');
  updateUI();
  gameLoop();
}

function togglePause() {
  if (gameState.isRunning) {
    gameState.isPaused = !gameState.isPaused;
    if (buttons.pause) buttons.pause.textContent = gameState.isPaused ? '⏯️ FORTSETZEN' : '⏸️ PAUSE';
  }
}

function pauseAndSettings() {
  gameState.isPaused = true;
  alert('Einstellungen (im Spiel) - noch nicht implementiert');
  gameState.isPaused = false;
}

function quitGame() {
  gameState.isRunning = false;
  gameState.isPaused = false;
  gameState.enemies = [];
  gameState.projectiles = [];
  showScreen('intro');
  if (buttons.pause) buttons.pause.textContent = '⏸️ PAUSE';
}

function updateUI() {
  if (statusDisplay.score) statusDisplay.score.textContent = gameState.score;
  if (statusDisplay.lives) statusDisplay.lives.textContent = `${gameState.lives}`;
  if (statusDisplay.status) {
    const mode = VISION_MODES[gameState.visionMode] || gameState.visionMode;
    statusDisplay.status.textContent = `${mode} | 💣 ${gameState.bombs}`;
  }
}

let spawnTimer = 0;
function gameLoop() {
  if (!gameState.isRunning) return;

  if (!gameState.isPaused) {
    updatePlayerMovement();
    updateEnemies();
    updateProjectiles();
    
    spawnTimer--;
    if (spawnTimer <= 0) {
      spawnEnemy();
      spawnTimer = gameState.difficulty.spawnRate;
    }
    
    gameState.gameTime++;
    gameState.score++;
  }

  renderGame();
  updateUI();
  requestAnimationFrame(gameLoop);
}

function spawnEnemy() {
  gameState.enemies.push({
    x: Math.random() > 0.5 ? -20 : canvas.width + 20,
    y: Math.random() * (canvas.height - 100) + 50,
    width: 30,
    height: 30,
    speed: gameState.difficulty.speed,
    health: 1,
    isAlly: Math.random() > 0.6
  });
}

function updatePlayerMovement() {
  if (input.keys['ArrowUp'] || input.keys['w']) player.y -= player.speed;
  if (input.keys['ArrowDown'] || input.keys['s']) player.y += player.speed;
  if (input.keys['ArrowLeft'] || input.keys['a']) player.x -= player.speed;
  if (input.keys['ArrowRight'] || input.keys['d']) player.x += player.speed;

  if (input.isTouching) {
    const dx = input.touchX - player.x;
    const dy = input.touchY - player.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist > 10) {
      player.x += (dx / dist) * player.speed * 0.8;
      player.y += (dy / dist) * player.speed * 0.8;
    }
  }

  player.x = Math.max(player.width / 2, Math.min(canvas.width - player.width / 2, player.x));
  player.y = Math.max(player.height / 2, Math.min(canvas.height - player.height / 2, player.y));
}

function playerShoot() {
  if (Date.now() - player.lastShot > player.fireRate) {
    const targetX = input.isTouching ? input.touchX : input.mouseX;
    const targetY = input.isTouching ? input.touchY : input.mouseY;
    const dx = targetX - player.x;
    const dy = targetY - player.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    const dirX = distance > 0 ? dx / distance : 0;
    const dirY = distance > 0 ? dy / distance : -1;
    
    gameState.projectiles.push({
      x: player.x,
      y: player.y - 20,
      vx: dirX * 7,
      vy: dirY * 7,
      fromPlayer: true
    });
    player.lastShot = Date.now();
  }
}

function updateEnemies() {
  gameState.enemies.forEach((enemy, idx) => {
    if (enemy.isAlly) {
      enemy.x += enemy.speed;
    } else {
      enemy.x -= enemy.speed;
    }

    if (enemy.x < -50 || enemy.x > canvas.width + 50) {
      gameState.enemies.splice(idx, 1);
      return;
    }

    if (checkCollision(enemy, player)) {
      gameState.lives--;
      gameState.enemies.splice(idx, 1);
      if (gameState.lives <= 0) gameOver();
    }
  });
}

function updateProjectiles() {
  gameState.projectiles.forEach((proj, idx) => {
    proj.x += proj.vx;
    proj.y += proj.vy;

    if (proj.y < 0 || proj.y > canvas.height || proj.x < 0 || proj.x > canvas.width) {
      gameState.projectiles.splice(idx, 1);
      return;
    }

    gameState.enemies.forEach((enemy, eIdx) => {
      if (checkCollision(proj, enemy)) {
        gameState.projectiles.splice(idx, 1);
        gameState.enemies.splice(eIdx, 1);
        gameState.score += enemy.isAlly ? 10 : 100;
      }
    });
  });
}

function checkCollision(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

function renderGame() {
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  drawBackground();
  drawPlayer();
  gameState.enemies.forEach(drawEnemy);
  gameState.projectiles.forEach(drawProjectile);
  drawHUD();
  drawCursor();
  
  if (gameState.isPaused) drawPause();
}

function drawBackground() {
  if (gameState.gridEnabled) {
    ctx.strokeStyle = '#00ff0022';
    for (let i = 0; i <= canvas.width; i += 50) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, canvas.height);
      ctx.stroke();
    }
    for (let i = 0; i <= canvas.height; i += 50) {
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(canvas.width, i);
      ctx.stroke();
    }
  }
}

function drawPlayer() {
  ctx.save();
  ctx.translate(player.x, player.y);
  ctx.fillStyle = '#ff4444';
  
  ctx.beginPath();
  ctx.moveTo(0, -20);
  ctx.lineTo(-12, 15);
  ctx.lineTo(-5, 10);
  ctx.lineTo(5, 10);
  ctx.lineTo(12, 15);
  ctx.closePath();
  ctx.fill();
  
  ctx.fillStyle = '#ff6666';
  ctx.fillRect(-18, -5, 36, 8);
  
  ctx.fillStyle = '#ffff00';
  ctx.beginPath();
  ctx.arc(0, -18, 3, 0, Math.PI * 2);
  ctx.fill();
  
  ctx.restore();
}

function drawEnemy(enemy) {
  ctx.save();
  ctx.translate(enemy.x, enemy.y);
  ctx.fillStyle = enemy.isAlly ? '#4444ff' : '#ff0000';
  
  ctx.beginPath();
  ctx.arc(0, 0, 10, 0, Math.PI * 2);
  ctx.fill();
  
  ctx.fillRect(-12, -4, 8, 8);
  ctx.fillRect(4, -4, 8, 8);
  
  ctx.restore();
}

function drawProjectile(proj) {
  ctx.fillStyle = '#ffff00';
  ctx.fillRect(proj.x - 2, proj.y - 5, 4, 10);
}

function drawCursor() {
  const x = input.isTouching ? input.touchX : input.mouseX;
  const y = input.isTouching ? input.touchY : input.mouseY;
  
  ctx.strokeStyle = 'rgba(0, 255, 0, 0.3)';
  ctx.lineWidth = 1;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.moveTo(player.x, player.y);
  ctx.lineTo(x, y);
  ctx.stroke();
  ctx.setLineDash([]);
  
  ctx.strokeStyle = '#00ff00';
  ctx.lineWidth = 2;
  
  ctx.beginPath();
  ctx.arc(x, y, 25, 0, Math.PI * 2);
  ctx.stroke();
  
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(x, y, 12, 0, Math.PI * 2);
  ctx.stroke();
  
  ctx.fillStyle = '#00ff00';
  ctx.beginPath();
  ctx.arc(x, y, 2, 0, Math.PI * 2);
  ctx.fill();
  
  ctx.strokeStyle = '#00ff00';
  ctx.lineWidth = 2;
  
  ctx.beginPath();
  ctx.moveTo(x, y - 25);
  ctx.lineTo(x, y - 35);
  ctx.stroke();
  
  ctx.beginPath();
  ctx.moveTo(x, y + 25);
  ctx.lineTo(x, y + 35);
  ctx.stroke();
  
  ctx.beginPath();
  ctx.moveTo(x - 25, y);
  ctx.lineTo(x - 35, y);
  ctx.stroke();
  
  ctx.beginPath();
  ctx.moveTo(x + 25, y);
  ctx.lineTo(x + 35, y);
  ctx.stroke();
  
  ctx.fillStyle = '#00ff00';
  ctx.font = '12px Courier New';
  ctx.textAlign = 'center';
  ctx.fillText('TARGETING', x, y - 45);
  
  const dx = x - player.x;
  const dy = y - player.y;
  const distance = Math.sqrt(dx * dx + dy * dy).toFixed(0);
  ctx.font = '10px Courier New';
  ctx.fillText(`${distance}px`, x, y + 50);
}

function drawHUD() {
  ctx.fillStyle = '#fff';
  ctx.font = '16px Courier New';
  ctx.textAlign = 'left';
  
  ctx.fillText(`Enemies: ${gameState.enemies.length}`, 10, 30);
  ctx.fillText(`Projectiles: ${gameState.projectiles.length}`, 10, 50);
}

function drawPause() {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 48px Arial';
  ctx.textAlign = 'center';
  ctx.fillText('PAUSE', canvas.width / 2, canvas.height / 2);
}

function gameOver() {
  gameState.isRunning = false;
  alert(`Mission beendet!\n\nFinal Score: ${gameState.score}`);
  showScreen('intro');
}

function createMobileControls() {
  const fireButton = document.createElement('button');
  fireButton.id = 'mobileFireButton';
  fireButton.innerHTML = '🔫';
  fireButton.style.cssText = `position:fixed;bottom:100px;right:20px;width:60px;height:60px;border-radius:50%;background:#ff4444;border:3px solid #ff0;color:#fff;font-size:24px;cursor:pointer;z-index:999;display:none;`;
  fireButton.addEventListener('touchstart', (e) => { e.preventDefault(); if (gameState.isRunning && !gameState.isPaused) playerShoot(); });
  document.body.appendChild(fireButton);

  const bombButton = document.createElement('button');
  bombButton.id = 'mobileBombButton';
  bombButton.innerHTML = '💣';
  bombButton.style.cssText = `position:fixed;bottom:180px;right:20px;width:60px;height:60px;border-radius:50%;background:#ffff00;border:3px solid #ff0;color:#000;font-size:24px;cursor:pointer;z-index:999;display:none;`;
  bombButton.addEventListener('touchstart', (e) => { e.preventDefault(); if (gameState.isRunning && !gameState.isPaused && gameState.bombs > 0) useBomb(); });
  document.body.appendChild(bombButton);

  const pauseButton = document.createElement('button');
  pauseButton.id = 'mobilePauseButton';
  pauseButton.innerHTML = '⏸️';
  pauseButton.style.cssText = `position:fixed;bottom:20px;right:20px;width:60px;height:60px;border-radius:50%;background:#0088ff;border:3px solid #0f0;font-size:24px;cursor:pointer;z-index:999;display:none;`;
  pauseButton.addEventListener('touchstart', () => { togglePause(); });
  document.body.appendChild(pauseButton);
}

function useBomb() {
  gameState.bombs--;
  gameState.enemies = [];
  gameState.score += 500;
}

window.addEventListener('load', () => {
  initDOM();
  showScreen('intro');
  setupEventListeners();
  if (input.isMobile) createMobileControls();
  console.log('✓ Game initialized successfully');
});
