// DEFENDER GRENZLINIE - Professionelle Version mit arbeiten UI
// Features: Intro → Settings → Briefing → Controls → Spiel

// ===== DOM ELEMENTE =====
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const screens = {
  intro: document.getElementById('introScreen'),
  settings: document.getElementById('settingsScreen'),
  briefing: document.getElementById('briefingScreen'),
  controls: document.getElementById('controlsScreen'),
  gameHeader: document.getElementById('gameHeader'),
  gameContainer: document.getElementById('gameContainer'),
  gameControls: document.getElementById('gameControls')
};

const buttons = {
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

const statusDisplay = {
  score: document.getElementById('scoreDisplay'),
  lives: document.getElementById('livesDisplay'),
  status: document.getElementById('statusDisplay')
};

// ===== KONSTANTEN =====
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

// ===== GAME STATE =====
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
  x: canvas.width / 2,
  y: canvas.height - 60,
  width: 40,
  height: 50,
  speed: 6,
  fireRate: 150,
  lastShot: 0
};

const input = {
  keys: {},
  mouseX: canvas.width / 2,
  mouseY: canvas.height / 2,
  touchX: canvas.width / 2,
  touchY: canvas.height / 2,
  isTouching: false,
  isMobile: /iPhone|iPad|iPod|Android|webOS|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
};

// ===== SCREEN MANAGEMENT =====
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
    screens.gameHeader.style.display = 'block';
    screens.gameControls.style.display = 'block';
  } else {
    screens.gameHeader.style.display = 'none';
    screens.gameControls.style.display = 'none';
  }
}

// ===== BUTTON HANDLERS =====
function setupEventListeners() {
  // Intro Screen - ENTER oder Klick
  screens.intro.addEventListener('click', () => showScreen('settings'));
  document.addEventListener('keydown', (e) => {
    if (gameState.currentScreen === 'intro' && e.key === 'Enter') {
      showScreen('settings');
    }
  });

  // Settings Screen
  buttons.confirmSettings.addEventListener('click', () => {
    captureSettings();
    showScreen('briefing');
  });
  
  buttons.backFromSettings.addEventListener('click', () => {
    showScreen('intro');
  });

  // Briefing Screen
  buttons.continue.addEventListener('click', () => {
    showScreen('controls');
  });
  
  buttons.backToBriefing.addEventListener('click', () => {
    showScreen('settings');
  });

  // Controls Screen
  buttons.startGame.addEventListener('click', () => {
    startGame();
  });
  
  buttons.backFromControls.addEventListener('click', () => {
    showScreen('briefing');
  });

  // Game Controls
  buttons.pause.addEventListener('click', togglePause);
  buttons.settings.addEventListener('click', pauseAndSettings);
  buttons.quit.addEventListener('click', quitGame);

  // Keyboard shortcuts während Spiel
  document.addEventListener('keydown', (e) => {
    input.keys[e.key] = true;
    if (gameState.isRunning) {
      if (e.key === 'p' || e.key === 'P') togglePause();
      if (e.key === ' ') {
        e.preventDefault();
        playerShoot();
      }
    }
  });

  document.addEventListener('keyup', (e) => {
    input.keys[e.key] = false;
  });

  // Maus-Bewegung
  document.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    input.mouseX = e.clientX - rect.left;
    input.mouseY = e.clientY - rect.top;
  });

  // Maus-Klick zum Schießen
  document.addEventListener('click', () => {
    if (gameState.isRunning && !gameState.isPaused) {
      playerShoot();
    }
  });

  // ===== TOUCH CONTROLS FÜR HANDY =====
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

  // ===== MOBILE FIRE BUTTON =====
  if (input.isMobile) {
    createMobileControls();
  }

  // Settings - Difficulty
  document.querySelectorAll('.difficulty-card').forEach(card => {
    card.addEventListener('click', () => {
      document.querySelectorAll('.difficulty-card').forEach(c => c.style.background = '');
      card.style.background = 'rgba(0, 255, 0, 0.1)';
      gameState.difficulty = DIFFICULTY_LEVELS[card.dataset.difficulty];
    });
  });

  // Settings - Vision Mode
  document.querySelectorAll('.vision-card').forEach(card => {
    card.addEventListener('click', () => {
      document.querySelectorAll('.vision-card').forEach(c => c.style.background = '');
      card.style.background = 'rgba(0, 255, 0, 0.1)';
      gameState.visionMode = card.dataset.vision;
    });
  });

  // Settings - Checkboxes
  document.getElementById('musicToggle').addEventListener('change', (e) => {
    gameState.musicEnabled = e.target.checked;
  });
  document.getElementById('soundsToggle').addEventListener('change', (e) => {
    gameState.soundsEnabled = e.target.checked;
  });
  document.getElementById('sofunkToggle').addEventListener('change', (e) => {
    gameState.sofunkEnabled = e.target.checked;
  });
  document.getElementById('particlesToggle').addEventListener('change', (e) => {
    gameState.particlesEnabled = e.target.checked;
  });
  document.getElementById('radarToggle').addEventListener('change', (e) => {
    gameState.radarEnabled = e.target.checked;
  });
  document.getElementById('gridToggle').addEventListener('change', (e) => {
    gameState.gridEnabled = e.target.checked;
  });
}

function captureSettings() {
  const selectedDifficulty = document.querySelector('.difficulty-card[style*="background"]');
  const selectedVision = document.querySelector('.vision-card[style*="background"]');
  
  if (selectedDifficulty) {
    gameState.difficulty = DIFFICULTY_LEVELS[selectedDifficulty.dataset.difficulty];
  }
  if (selectedVision) {
    gameState.visionMode = selectedVision.dataset.vision;
  }
  
  gameState.musicEnabled = document.getElementById('musicToggle').checked;
  gameState.soundsEnabled = document.getElementById('soundsToggle').checked;
  gameState.sofunkEnabled = document.getElementById('sofunkToggle').checked;
  gameState.particlesEnabled = document.getElementById('particlesToggle').checked;
  gameState.radarEnabled = document.getElementById('radarToggle').checked;
  gameState.gridEnabled = document.getElementById('gridToggle').checked;
}

function startGame() {
  gameState.isRunning = true;
  gameState.isPaused = false;
  gameState.score = 0;
  gameState.lives = gameState.difficulty.lives;
  gameState.bombs = gameState.difficulty.bombs;
  gameState.gameTime = 0;
  gameState.enemies = [];
  gameState.projectiles = [];
  
  player.x = canvas.width / 2;
  player.y = canvas.height - 60;
  player.lastShot = Date.now();
  
  showScreen('gameContainer');
  updateUI();
  gameLoop();
}

function togglePause() {
  if (gameState.isRunning) {
    gameState.isPaused = !gameState.isPaused;
    buttons.pause.textContent = gameState.isPaused ? '⏯️ FORTSETZEN' : '⏸️ PAUSE';
  }
}

function pauseAndSettings() {
  gameState.isPaused = true;
  // TODO: Show pause menu with settings
  alert('Einstellungen (im Spiel) - noch nicht implementiert');
  gameState.isPaused = false;
}

function quitGame() {
  gameState.isRunning = false;
  gameState.isPaused = false;
  gameState.enemies = [];
  gameState.projectiles = [];
  showScreen('intro');
  buttons.pause.textContent = '⏸️ PAUSE';
}

function updateUI() {
  if (statusDisplay.score) statusDisplay.score.textContent = gameState.score;
  if (statusDisplay.lives) statusDisplay.lives.textContent = `${gameState.lives} ❤️`;
  if (statusDisplay.status) {
    const mode = VISION_MODES[gameState.visionMode] || gameState.visionMode;
    statusDisplay.status.textContent = `${mode} | 💣 ${gameState.bombs}`;
  }
}

// ===== GAME LOOP & RENDERING =====
let spawnTimer = 0;

function gameLoop() {
  if (!gameState.isRunning) return;

  if (!gameState.isPaused) {
    updateGame();
  }

  renderGame();
  updateUI();
  
  requestAnimationFrame(gameLoop);
}

function updateGame() {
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

function spawnEnemy() {
  const enemy = {
    x: Math.random() > 0.5 ? -20 : canvas.width + 20,
    y: Math.random() * (canvas.height - 100) + 50,
    width: 30,
    height: 30,
    speed: gameState.difficulty.speed,
    health: 1,
    isAlly: Math.random() > 0.6
  };
  gameState.enemies.push(enemy);
}

function updatePlayerMovement() {
  if (input.keys['ArrowUp'] || input.keys['w'] || input.keys['W']) player.y -= player.speed;
  if (input.keys['ArrowDown'] || input.keys['s'] || input.keys['S']) player.y += player.speed;
  if (input.keys['ArrowLeft'] || input.keys['a'] || input.keys['A']) player.x -= player.speed;
  if (input.keys['ArrowRight'] || input.keys['d'] || input.keys['D']) player.x += player.speed;

  // Mobile Touch-Steuerung: Player folgt dem Finger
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
    // Schussrichtung zum Zielvisier berechnen
    const targetX = input.isTouching ? input.touchX : input.mouseX;
    const targetY = input.isTouching ? input.touchY : input.mouseY;
    
    const dx = targetX - player.x;
    const dy = targetY - player.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    // Normalisierte Richtung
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

    // Check if out of bounds
    if (enemy.x < -50 || enemy.x > canvas.width + 50) {
      gameState.enemies.splice(idx, 1);
    }

    // Collision with player
    if (checkCollision(enemy, player)) {
      gameState.lives--;
      gameState.enemies.splice(idx, 1);
      if (gameState.lives <= 0) {
        gameOver();
      }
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

    // Check collision with enemies
    gameState.enemies.forEach((enemy, eIdx) => {
      if (checkCollision(proj, enemy)) {
        gameState.projectiles.splice(idx, 1);
        enemy.health--;
        
        if (enemy.health <= 0) {
          gameState.enemies.splice(eIdx, 1);
          gameState.score += enemy.isAlly ? 10 : 100;
        }
      }
    });
  });
}

function checkCollision(a, b) {
  return a.x < b.x + b.width &&
         a.x + a.width > b.x &&
         a.y < b.y + b.height &&
         a.y + a.height > b.y;
}

function renderGame() {
  drawBackground();
  drawPlayer();
  gameState.enemies.forEach(drawEnemy);
  gameState.projectiles.forEach(drawProjectile);
  drawHUD();
  drawCursor();
  
  if (gameState.isPaused) {
    drawPause();
  }
}

function drawBackground() {
  if (gameState.visionMode === 'day-only' || gameState.visionMode === 'mixed') {
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#87ceeb');
    gradient.addColorStop(1, '#e0f6ff');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  } else if (gameState.visionMode === 'night-only' || gameState.visionMode === 'nightvision') {
    ctx.fillStyle = gameState.visionMode === 'nightvision' ? '#001a00' : '#0a0e27';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  if (gameState.gridEnabled) {
    ctx.strokeStyle = gameState.visionMode === 'nightvision' ? '#00ff0022' : '#00000022';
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
  
  // Rumpf (von oben, längliches Dreieck/Pfeil)
  ctx.beginPath();
  ctx.moveTo(0, -20);        // Vorderseite (Nase)
  ctx.lineTo(-12, 15);       // Linke Seite hinten
  ctx.lineTo(-5, 10);        // Linke Leitwerke
  ctx.lineTo(5, 10);         // Rechte Leitwerke
  ctx.lineTo(12, 15);        // Rechte Seite hinten
  ctx.closePath();
  ctx.fill();
  
  // Flügel (von oben sichtbar)
  ctx.fillStyle = '#ff6666';
  ctx.fillRect(-18, -5, 36, 8);
  
  // Cockpit/Nase (Fadenkreuz)
  ctx.fillStyle = '#ffff00';
  ctx.beginPath();
  ctx.arc(0, -18, 3, 0, Math.PI * 2);
  ctx.fill();
  
  // Heck-Markierung
  ctx.fillStyle = '#ff4444';
  ctx.fillRect(-3, 12, 6, 5);
  
  ctx.restore();
}

function drawEnemy(enemy) {
  ctx.save();
  ctx.translate(enemy.x, enemy.y);
  ctx.fillStyle = enemy.isAlly ? '#4444ff' : '#ff0000';
  
  // Drohne (Kreis mit Propellern)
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

function drawHUD() {
  ctx.fillStyle = '#fff';
  ctx.font = '16px Courier New';
  ctx.textAlign = 'left';
  
  ctx.fillText(`Enemies: ${gameState.enemies.length}`, 10, 30);
  ctx.fillText(`Projectiles: ${gameState.projectiles.length}`, 10, 50);
}

function drawCursor() {
  // Fernsteuer-Zielvisier (Crosshair für Fernsteuerung)
  const x = input.isTouching ? input.touchX : input.mouseX;
  const y = input.isTouching ? input.touchY : input.mouseY;
  
  // Linie vom Flugzeug zum Zielvisier
  ctx.strokeStyle = 'rgba(0, 255, 0, 0.3)';
  ctx.lineWidth = 1;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.moveTo(player.x, player.y);
  ctx.lineTo(x, y);
  ctx.stroke();
  ctx.setLineDash([]);
  
  // Zielvisier-Kreis (großer äußerer Ring)
  ctx.strokeStyle = '#00ff00';
  ctx.lineWidth = 2;
  
  ctx.beginPath();
  ctx.arc(x, y, 25, 0, Math.PI * 2);
  ctx.stroke();
  
  // Innerer Ziel-Kreis
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(x, y, 12, 0, Math.PI * 2);
  ctx.stroke();
  
  // Zentraler Punkt
  ctx.fillStyle = '#00ff00';
  ctx.beginPath();
  ctx.arc(x, y, 2, 0, Math.PI * 2);
  ctx.fill();
  
  // Vier Visier-Punkte (Ecken des Zielvisiers)
  ctx.strokeStyle = '#00ff00';
  ctx.lineWidth = 2;
  
  // Oben
  ctx.beginPath();
  ctx.moveTo(x, y - 25);
  ctx.lineTo(x, y - 35);
  ctx.stroke();
  
  // Unten
  ctx.beginPath();
  ctx.moveTo(x, y + 25);
  ctx.lineTo(x, y + 35);
  ctx.stroke();
  
  // Links
  ctx.beginPath();
  ctx.moveTo(x - 25, y);
  ctx.lineTo(x - 35, y);
  ctx.stroke();
  
  // Rechts
  ctx.beginPath();
  ctx.moveTo(x + 25, y);
  ctx.lineTo(x + 35, y);
  ctx.stroke();
  
  // Text: "TARGETING" am oberen Rand
  ctx.fillStyle = '#00ff00';
  ctx.font = '12px Courier New';
  ctx.textAlign = 'center';
  ctx.fillText('⊕ ZIELVERRFOLGUNG', x, y - 45);
  
  // Distanz anzeigen
  const dx = x - player.x;
  const dy = y - player.y;
  const distance = Math.sqrt(dx * dx + dy * dy).toFixed(0);
  ctx.font = '10px Courier New';
  ctx.fillText(`${distance}px`, x, y + 50);
}

function drawPause() {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 48px Arial';
  ctx.textAlign = 'center';
  ctx.fillText('⏸️ PAUSE', canvas.width / 2, canvas.height / 2);
}

function gameOver() {
  gameState.isRunning = false;
  alert(`Mission beendet!\n\nFinal Score: ${gameState.score}`);
  showScreen('intro');
}

function createMobileControls() {
  // Fire Button am unteren rechten Rand
  const fireButton = document.createElement('button');
  fireButton.id = 'mobileFireButton';
  fireButton.innerHTML = '🔫 FIRE';
  fireButton.style.cssText = `
    position: fixed;
    bottom: 100px;
    right: 20px;
    width: 60px;
    height: 60px;
    border-radius: 50%;
    background: linear-gradient(135deg, #ff4444 0%, #cc0000 100%);
    border: 3px solid #ff0;
    color: #fff;
    font-weight: bold;
    font-size: 10px;
    cursor: pointer;
    z-index: 999;
    box-shadow: 0 0 15px rgba(255, 0, 0, 0.8);
    display: none;
    touch-action: none;
  `;
  
  fireButton.addEventListener('touchstart', (e) => {
    e.preventDefault();
    if (gameState.isRunning && !gameState.isPaused) {
      playerShoot();
      fireButton.style.boxShadow = '0 0 25px rgba(255, 255, 0, 1)';
    }
  });
  
  fireButton.addEventListener('touchend', () => {
    fireButton.style.boxShadow = '0 0 15px rgba(255, 0, 0, 0.8)';
  });
  
  // Bomb Button
  const bombButton = document.createElement('button');
  bombButton.id = 'mobileBombButton';
  bombButton.innerHTML = '💣 BOMB';
  bombButton.style.cssText = `
    position: fixed;
    bottom: 180px;
    right: 20px;
    width: 60px;
    height: 60px;
    border-radius: 50%;
    background: linear-gradient(135deg, #ffff00 0%, #cccc00 100%);
    border: 3px solid #ff0;
    color: #000;
    font-weight: bold;
    font-size: 10px;
    cursor: pointer;
    z-index: 999;
    box-shadow: 0 0 15px rgba(255, 255, 0, 0.6);
    display: none;
    touch-action: none;
  `;
  
  bombButton.addEventListener('touchstart', (e) => {
    e.preventDefault();
    if (gameState.isRunning && !gameState.isPaused && gameState.bombs > 0) {
      useBomb();
      bombButton.style.boxShadow = '0 0 25px rgba(255, 255, 0, 1)';
    }
  });
  
  bombButton.addEventListener('touchend', () => {
    bombButton.style.boxShadow = '0 0 15px rgba(255, 255, 0, 0.6)';
  });
  
  // Pause Button
  const pauseButton = document.createElement('button');
  pauseButton.id = 'mobilePauseButton';
  pauseButton.innerHTML = '⏸️';
  pauseButton.style.cssText = `
    position: fixed;
    bottom: 20px;
    right: 20px;
    width: 60px;
    height: 60px;
    border-radius: 50%;
    background: linear-gradient(135deg, #0088ff 0%, #0066cc 100%);
    border: 3px solid #0f0;
    color: #fff;
    font-size: 24px;
    cursor: pointer;
    z-index: 999;
    box-shadow: 0 0 15px rgba(0, 136, 255, 0.6);
    display: none;
    touch-action: none;
  `;
  
  pauseButton.addEventListener('touchstart', () => {
    togglePause();
  });
  
  document.body.appendChild(fireButton);
  document.body.appendChild(bombButton);
  document.body.appendChild(pauseButton);
  
  // Show buttons when game starts
  const originalStartGame = window.startGame;
  window.startGame = function() {
    originalStartGame.call(this);
    document.getElementById('mobileFireButton').style.display = 'block';
    document.getElementById('mobileBombButton').style.display = 'block';
    document.getElementById('mobilePauseButton').style.display = 'block';
  };
  
  // Hide buttons when game ends
  const originalQuitGame = window.quitGame;
  window.quitGame = function() {
    originalQuitGame.call(this);
    document.getElementById('mobileFireButton').style.display = 'none';
    document.getElementById('mobileBombButton').style.display = 'none';
    document.getElementById('mobilePauseButton').style.display = 'none';
  };
}

function useBomb() {
  if (gameState.bombs > 0) {
    gameState.bombs--;
    // Zerstöre alle Feinde auf dem Bildschirm
    gameState.enemies = [];
    gameState.score += 500;
  }
}

// ===== INIT =====
window.addEventListener('load', () => {
  showScreen('intro');
  setupEventListeners();
  if (input.isMobile) {
    createMobileControls();
  }
});
