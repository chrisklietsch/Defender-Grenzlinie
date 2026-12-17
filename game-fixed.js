// DEFENDER GRENZLINIE - Professionelle Version mit Grafiken
// Alle DOM-Elemente werden erst geladen, wenn Window ready ist

let canvas, ctx, screens, buttons, statusDisplay, input;
let backgroundImage, bomberImage, droneImage, playerImage;
let mobileUIVisible = true;
let gameImages = {};

// Laden aller Grafiken
function loadImages() {
  const imagesToLoad = [
    { name: 'background', path: 'assets/images/background.png' },
    { name: 'bomber', path: 'assets/images/bomber.png' },
    { name: 'drone', path: 'assets/images/enemy.png' },
    { name: 'player', path: 'assets/images/player.png' }
  ];

  imagesToLoad.forEach(img => {
    const imgObj = new Image();
    imgObj.onload = () => { gameImages[img.name] = imgObj; };
    imgObj.onerror = () => { console.log(`⚠️ ${img.name} nicht gefunden, verwende Canvas-Rendering`); };
    imgObj.src = img.path;
  });
}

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
    fullscreen: document.getElementById('fullscreenButton'),
    settings: document.getElementById('settingsButton'),
    quit: document.getElementById('quitButton'),
    resume: document.getElementById('resumeButton'),
    pauseSettings: document.getElementById('pauseSettingsButton'),
    pauseQuit: document.getElementById('pauseQuitButton')
  };

  screens = {
    intro: document.getElementById('introScreen'),
    settings: document.getElementById('settingsScreen'),
    briefing: document.getElementById('briefingScreen'),
    controls: document.getElementById('controlsScreen'),
    gameContainer: document.getElementById('gameContainer'),
    gameHeader: document.getElementById('gameHeader'),
    gameControls: document.getElementById('gameControls'),
    pause: document.getElementById('pauseScreen')
  };

  statusDisplay = {
    score: document.getElementById('scoreDisplay'),
    lives: document.getElementById('livesDisplay'),
    status: document.getElementById('statusDisplay')
  };
}

const DIFFICULTY_LEVELS = {
  demo: { name: 'DEMO/TRAINING', speed: 1.5, spawnRate: 500, lives: 999, bombs: 10, isDemo: true },
  easy: { name: 'LEICHT', speed: 2, spawnRate: 1000, lives: 5, bombs: 5 },
  normal: { name: 'NORMAL', speed: 3.5, spawnRate: 600, lives: 3, bombs: 3 },
  hard: { name: 'SCHWER', speed: 5, spawnRate: 250, lives: 2, bombs: 2 },
  extreme: { name: 'EXTREM', speed: 7, spawnRate: 120, lives: 1, bombs: 1 }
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
  mobileControlsEnabled: true,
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
  lastShot: 0,
  health: 100,
  maxHealth: 100,
  shieldHealth: 50,
  shieldMaxHealth: 50
};

input = {
  keys: {},
  mouseX: 400,
  mouseY: 300,
  touchX: 400,
  touchY: 300,
  isTouching: false,
  mouseDown: false,
  isMobile: /iPhone|iPad|iPod|Android|webOS|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
};

function hideAllScreens() {
  Object.values(screens).forEach(screen => {
    if (screen) screen.style.display = 'none';
  });
}

function updateBriefingMessage() {
  const briefingContent = document.querySelector('.briefing-content');
  if (!briefingContent) return;
  
  let missionText = '';
  if (gameState.difficulty.isDemo) {
    missionText = `
      <div class="briefing-section" style="background: rgba(255, 215, 0, 0.1); border-left: 4px solid #FFD700; padding: 15px;">
        <h2>🎓 TRAININGSMODUS</h2>
        <p><strong>Du bist im DEMO/TRAINING-Modus!</strong></p>
        <p>✅ Unbegrenzt Leben - keine Game Over</p>
        <p>✅ Unbegrenzt Bomben - übe frei</p>
        <p>✅ Langsame Feinde - lerne die Steuerung</p>
        <p>✅ Weniger Feinde - Zeit zum Trainieren</p>
        <p style="margin-top: 10px; color: #FFD700;"><em>Perfekt um das Spiel kennenzulernen. Wenn du bereit bist, wähle eine andere Schwierigkeit!</em></p>
      </div>
    `;
  } else {
    missionText = `
      <div class="briefing-section">
        <h2>🎯 MISSIONSÜBERSICHT</h2>
        <p>Du pilotierst einen autonomen Verteidigungsfighter an der EU-Außengrenze.</p>
        <p>Deine Aufgabe: Zerstöre alle feindlichen Drohnen und Bomber, bevor sie die Grenzlinie durchbrechen.</p>
        <p>Halte die Grenzlinie so lange wie möglich!</p>
      </div>
    `;
  }
  
  // Ersetze die Mission-Übersicht
  const missionSection = briefingContent.querySelector('.briefing-section');
  if (missionSection) {
    missionSection.outerHTML = missionText;
  }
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
  
  // Update briefing für Demo-Modus
  if (screenName === 'briefing') {
    updateBriefingMessage();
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
  if (buttons.fullscreen) buttons.fullscreen.addEventListener('click', toggleFullscreen);
  if (buttons.settings) buttons.settings.addEventListener('click', pauseAndSettings);
  if (buttons.quit) buttons.quit.addEventListener('click', quitGame);

  // Pause Screen
  if (buttons.resume) buttons.resume.addEventListener('click', resumeGame);
  if (buttons.pauseSettings) buttons.pauseSettings.addEventListener('click', () => {
    gameState.isPaused = false;
    showScreen('settings');
  });
  if (buttons.pauseQuit) buttons.pauseQuit.addEventListener('click', quitGame);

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
  
  // Dauerfeuer mit Maustasten
  document.addEventListener('mousedown', (e) => {
    if (e.button === 0) { // Nur Linksklick
      input.mouseDown = true;
    }
  });
  document.addEventListener('mouseup', (e) => {
    if (e.button === 0) {
      input.mouseDown = false;
    }
  });
  
  document.addEventListener('click', (e) => {
    // Rechte Maustaste ignorieren (button 2)
    if (e.button === 2) return;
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
    'gridToggle': 'gridEnabled',
    'mobileControlsToggle': 'mobileControlsEnabled'
  };

  Object.entries(checks).forEach(([id, key]) => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener('change', (e) => { 
        gameState[key] = e.target.checked;
        // Mobile Controls Toggle speziell handhaben
        if (id === 'mobileControlsToggle') {
          toggleMobileControls(e.target.checked);
        }
      });
    }
  });
}

function toggleMobileControls(enabled) {
  if (enabled) {
    if (window.showMobileControls) {
      window.showMobileControls();
    }
  } else {
    if (window.hideMobileControls) {
      window.hideMobileControls();
    }
  }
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
  player.health = player.maxHealth;
  player.shieldHealth = player.shieldMaxHealth;
  spawnTimer = 0; // Wichtig: spawnTimer zum Start auf 0 setzen damit Feinde sofort spawnen!
  showScreen('gameContainer');
  
  // Zeige Mobile Controls wenn nötig
  if (input.isMobile && window.showMobileControls) {
    window.showMobileControls();
  }
  
  updateUI();
  gameLoop();
}

function togglePause() {
  if (gameState.isRunning) {
    gameState.isPaused = !gameState.isPaused;
    if (gameState.isPaused) {
      showPauseScreen();
    } else {
      screens.pause.style.display = 'none';
    }
    if (buttons.pause) buttons.pause.textContent = gameState.isPaused ? '⏯️ FORTSETZEN' : '⏸️ PAUSE';
  }
}

function showPauseScreen() {
  if (!screens.pause) return;
  screens.pause.style.display = 'flex';
  
  // Update Pause Screen Stats
  const pauseScore = document.getElementById('pauseScore');
  const pauseLives = document.getElementById('pauseLives');
  const pauseBombs = document.getElementById('pauseBombs');
  
  if (pauseScore) pauseScore.textContent = gameState.score;
  if (pauseLives) pauseLives.textContent = gameState.lives;
  if (pauseBombs) pauseBombs.textContent = gameState.bombs;
}

function resumeGame() {
  gameState.isPaused = false;
  if (screens.pause) screens.pause.style.display = 'none';
  if (buttons.pause) buttons.pause.textContent = '⏸️ PAUSE';
}

function pauseAndSettings() {
  if (gameState.isRunning && !gameState.isPaused) {
    togglePause();
  }
}

function quitGame() {
  gameState.isRunning = false;
  gameState.isPaused = false;
  gameState.enemies = [];
  gameState.projectiles = [];
  showScreen('intro');
  
  // Verstecke Mobile Controls
  if (window.hideMobileControls) {
    window.hideMobileControls();
  }
  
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
    
    // Dauerfeuer: Schießen wenn Maus gedrückt oder SPACE/F gedrückt
    if (input.mouseDown || input.keys[' '] || input.keys['f'] || input.keys['F']) {
      playerShoot();
    }
    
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
  // Bestimme zufällig ob Drohne oder Bomber
  // Bei höherer Schwierigkeit: mehr Bomber
  const difficultLevel = gameState.difficulty.name;
  const spawnBoomer = Math.random() < (difficultLevel === 'EXTREM' ? 0.4 : 
                                        difficultLevel === 'SCHWER' ? 0.3 : 0.2);
  
  const enemy = {
    x: Math.random() * (canvas.width - 100) + 50,
    y: -100,
    width: spawnBoomer ? 100 : 60,
    height: spawnBoomer ? 70 : 50,
    speed: spawnBoomer ? gameState.difficulty.speed * 0.7 : gameState.difficulty.speed,
    health: spawnBoomer ? 2 : 1,
    isAlly: false,
    type: spawnBoomer ? 'bomber' : 'drone',
    shootRate: spawnBoomer ? 1000 : 1500,
    lastShoot: Date.now(),
    shootTimer: 0
  };
  
  gameState.enemies.push(enemy);
}

function updatePlayerMovement() {
  // Die Flugabwehr-Batterie ist statisch - keine Bewegung!
  // Position bleibt zentriert am unteren Bildschirmrand
  player.x = canvas.width / 2;
  player.y = canvas.height - 60;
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
    
    // Zwei Raketen abfeuern - von links und rechts der Batterie
    gameState.projectiles.push({
      x: player.x - 15,
      y: player.y - 20,
      vx: dirX * 7,
      vy: dirY * 7,
      fromPlayer: true
    });
    
    gameState.projectiles.push({
      x: player.x + 15,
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
    // Gegner fallen von oben nach unten
    enemy.y += enemy.speed;
    
    // Gegner schießt auf die Batterie
    enemy.shootTimer--;
    if (enemy.shootTimer <= 0) {
      const dirX = player.x - enemy.x;
      const dirY = player.y - enemy.y;
      const distance = Math.sqrt(dirX * dirX + dirY * dirY);
      
      if (distance > 0) {
        gameState.projectiles.push({
          x: enemy.x + enemy.width / 2,
          y: enemy.y + enemy.height / 2,
          vx: (dirX / distance) * 5,
          vy: (dirY / distance) * 5,
          fromPlayer: false,
          width: 10,
          height: 10
        });
      }
      enemy.shootTimer = enemy.shootRate;
    }

    // Gegner verlässt Canvas
    if (enemy.y > canvas.height + 50) {
      gameState.enemies.splice(idx, 1);
      return;
    }

    // Gegner kollidiert mit Batterie
    if (checkCollision(enemy, player)) {
      player.health -= 10;
      gameState.enemies.splice(idx, 1);
      
      if (player.health <= 0) {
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

    // Spieler-Projektile (Raketen) treffen Gegner
    if (proj.fromPlayer) {
      gameState.enemies.forEach((enemy, eIdx) => {
        // Hitbox-Radius um Gegner herum (40 pixels = "1cm" erweiterte Hitzone)
        const hitRadius = 40;
        const enemyCenterX = enemy.x + enemy.width / 2;
        const enemyCenterY = enemy.y + enemy.height / 2;
        const projCenterX = proj.x + (proj.width || 5) / 2;
        const projCenterY = proj.y + (proj.height || 5) / 2;
        
        const distance = Math.sqrt(
          Math.pow(projCenterX - enemyCenterX, 2) + 
          Math.pow(projCenterY - enemyCenterY, 2)
        );
        
        if (distance < hitRadius) {
          gameState.projectiles.splice(idx, 1);
          enemy.health--;
          if (enemy.health <= 0) {
            gameState.enemies.splice(eIdx, 1);
            gameState.score += 100;
          }
        }
      });
    } else {
      // Gegner-Projektile (Feuer) treffen Batterie/Schild
      const hitRadius = 30;
      const playerCenterX = player.x + player.width / 2;
      const playerCenterY = player.y + player.height / 2;
      const projCenterX = proj.x + (proj.width || 5) / 2;
      const projCenterY = proj.y + (proj.height || 5) / 2;
      
      const distance = Math.sqrt(
        Math.pow(projCenterX - playerCenterX, 2) + 
        Math.pow(projCenterY - playerCenterY, 2)
      );
      
      if (distance < hitRadius) {
        gameState.projectiles.splice(idx, 1);
        
        // Zuerst auf Schild treffen, dann auf Batterie
        if (player.shieldHealth > 0) {
          player.shieldHealth -= 5;
        } else {
          player.health -= 5;
        }
        
        if (player.health <= 0) {
          gameOver();
        }
      }
    }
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
  // Hintergrundbild zeichnen (gekachelt)
  if (gameImages.background) {
    const img = gameImages.background;
    for (let x = 0; x < canvas.width; x += img.width) {
      for (let y = 0; y < canvas.height; y += img.height) {
        ctx.drawImage(img, x, y);
      }
    }
  } else {
    // Fallback: Gradient
    const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    gradient.addColorStop(0, '#1a1a3e');
    gradient.addColorStop(0.5, '#0f0f2e');
    gradient.addColorStop(1, '#000814');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  // Gitter (optional)
  if (gameState.gridEnabled) {
    ctx.strokeStyle = '#00ff0011';
    ctx.lineWidth = 1;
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
  // Schutzschild-Animation
  if (player.shieldHealth > 0) {
    ctx.save();
    ctx.translate(player.x, player.y);
    
    const shieldPercent = player.shieldHealth / player.shieldMaxHealth;
    const shieldAlpha = 0.3 + shieldPercent * 0.4;
    
    // Äußerer Schild-Kreis (pulsierend)
    const shieldRadius = 60 + Math.sin(Date.now() / 200) * 5;
    ctx.strokeStyle = `rgba(0, 150, 255, ${shieldAlpha})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, shieldRadius, 0, Math.PI * 2);
    ctx.stroke();
    
    // Innerer Schild-Kreis
    ctx.strokeStyle = `rgba(0, 200, 255, ${shieldAlpha * 0.7})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, shieldRadius - 8, 0, Math.PI * 2);
    ctx.stroke();
    
    // Schild-Gitter (Effekt)
    for (let i = 0; i < 8; i++) {
      const angle = (Math.PI * 2 / 8) * i;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(angle) * shieldRadius, Math.sin(angle) * shieldRadius);
      ctx.strokeStyle = `rgba(0, 100, 255, ${shieldAlpha * 0.5})`;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    
    ctx.restore();
  }
  
  // Statische Flugabwehr-Batterie am unteren Rand
  ctx.save();
  ctx.translate(player.x, player.y);
  
  // Batterie-Plattform (Anthrazit/Dunkelgrau)
  ctx.fillStyle = '#3a3a3a';
  ctx.fillRect(-35, -8, 70, 15);
  
  // Batterie-Gehäuse (Dunkelgrau)
  ctx.fillStyle = '#2a2a2a';
  ctx.fillRect(-25, -15, 50, 25);
  
  // Radar-Schüssel (rotierend) - Silber/Weiß
  ctx.save();
  ctx.rotate((Date.now() / 50) % (Math.PI * 2));
  ctx.strokeStyle = '#a0a0a0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 15, 0, Math.PI * 2);
  ctx.stroke();
  
  // Radarstrahl (grün)
  ctx.strokeStyle = '#00ff00';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(15, 0);
  ctx.stroke();
  ctx.restore();
  
  // Raketenhalter (zwei Raketen) - Grau statt Rot
  ctx.fillStyle = '#5a5a5a';
  // Linke Rakete
  ctx.fillRect(-18, -20, 8, 25);
  ctx.fillStyle = '#ffff00';
  ctx.beginPath();
  ctx.moveTo(-14, -20);
  ctx.lineTo(-18, -28);
  ctx.lineTo(-10, -28);
  ctx.closePath();
  ctx.fill();
  
  // Rechte Rakete
  ctx.fillStyle = '#5a5a5a';
  ctx.fillRect(10, -20, 8, 25);
  ctx.fillStyle = '#ffff00';
  ctx.beginPath();
  ctx.moveTo(14, -20);
  ctx.lineTo(10, -28);
  ctx.lineTo(18, -28);
  ctx.closePath();
  ctx.fill();
  
  // Zielcomputer (mit Pulsing-Effekt)
  const pulse = Math.sin(Date.now() / 300) * 0.3 + 0.7;
  ctx.fillStyle = `rgba(0, 255, 0, ${pulse})`;
  ctx.beginPath();
  ctx.arc(0, 0, 8, 0, Math.PI * 2);
  ctx.fill();
  
  // Zielcomputer-Text
  ctx.fillStyle = '#00ff00';
  ctx.font = 'bold 8px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('▲', 0, 0);
  
  ctx.restore();
  
  // Schild-Bar über der Batterie (oben)
  const shieldBarWidth = 50;
  const shieldBarHeight = 6;
  const shieldPercent = player.shieldHealth / player.shieldMaxHealth;
  
  if (player.shieldHealth > 0) {
    ctx.fillStyle = '#1a1a3a';
    ctx.fillRect(player.x - shieldBarWidth / 2, player.y - 75, shieldBarWidth, shieldBarHeight);
    
    ctx.fillStyle = `rgba(0, 150, 255, ${0.5 + shieldPercent * 0.5})`;
    ctx.fillRect(player.x - shieldBarWidth / 2, player.y - 75, shieldBarWidth * shieldPercent, shieldBarHeight);
    
    ctx.strokeStyle = '#0096ff';
    ctx.lineWidth = 1;
    ctx.strokeRect(player.x - shieldBarWidth / 2, player.y - 75, shieldBarWidth, shieldBarHeight);
    
    // Shield-Text
    ctx.fillStyle = '#0096ff';
    ctx.font = 'bold 8px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('⚡', player.x, player.y - 65);
  }
  
  // Health-Bar über der Batterie
  const healthBarWidth = 50;
  const healthBarHeight = 8;
  const healthPercent = player.health / player.maxHealth;
  
  ctx.fillStyle = '#333';
  ctx.fillRect(player.x - healthBarWidth / 2, player.y - 60, healthBarWidth, healthBarHeight);
  
  ctx.fillStyle = healthPercent > 0.5 ? '#00ff00' : healthPercent > 0.25 ? '#ffff00' : '#ff0000';
  ctx.fillRect(player.x - healthBarWidth / 2, player.y - 60, healthBarWidth * healthPercent, healthBarHeight);
  
  ctx.strokeStyle = '#0f0';
  ctx.lineWidth = 1;
  ctx.strokeRect(player.x - healthBarWidth / 2, player.y - 60, healthBarWidth, healthBarHeight);
  
  // Health-Text
  ctx.fillStyle = '#0f0';
  ctx.font = 'bold 10px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(`${Math.floor(player.health)}/${player.maxHealth}`, player.x, player.y - 48);
}

function drawEnemy(enemy) {
  ctx.save();
  ctx.translate(enemy.x, enemy.y);
  
  // Bestimme ob Drohne oder Bomber basierend auf Schwierigkeit/Größe
  const isBoomer = enemy.type === 'bomber' || enemy.width > 25;
  
  // Wenn Bilder geladen, verwende diese
  if (isBoomer && gameImages.bomber) {
    ctx.drawImage(gameImages.bomber, -enemy.width/2, -enemy.height/2, enemy.width, enemy.height);
  } else if (!isBoomer && gameImages.drone) {
    ctx.drawImage(gameImages.drone, -enemy.width/2, -enemy.height/2, enemy.width, enemy.height);
  } else {
    // Canvas-Fallback
    if (isBoomer) {
      // BOMBER - größer, blockiger
      ctx.fillStyle = '#ff4400';
      
      // Rumpf
      ctx.fillRect(-15, -10, 30, 20);
      
      // Flügel
      ctx.fillStyle = '#ff6600';
      ctx.fillRect(-25, -3, 50, 6);
      
      // Cockpit
      ctx.fillStyle = '#ffff00';
      ctx.fillRect(-3, -8, 6, 5);
      
      // Waffen
      ctx.fillStyle = '#ff0000';
      ctx.fillRect(-20, -5, 5, 3);
      ctx.fillRect(15, -5, 5, 3);
    } else {
      // DROHNE - kleinere, schnellere Form
      ctx.fillStyle = '#ff0000';
      
      // Körper
      ctx.beginPath();
      ctx.moveTo(0, -8);
      ctx.lineTo(-8, 5);
      ctx.lineTo(-3, 8);
      ctx.lineTo(3, 8);
      ctx.lineTo(8, 5);
      ctx.closePath();
      ctx.fill();
      
      // Rotoren/Propeller
      ctx.strokeStyle = '#ff6666';
      ctx.lineWidth = 2;
      
      // Oben
      ctx.beginPath();
      ctx.moveTo(-6, -5);
      ctx.lineTo(6, -5);
      ctx.stroke();
      
      // Unten
      ctx.beginPath();
      ctx.moveTo(-6, 3);
      ctx.lineTo(6, 3);
      ctx.stroke();
      
      // Augen/Sensoren
      ctx.fillStyle = '#ffff00';
      ctx.beginPath();
      ctx.arc(-3, -3, 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(3, -3, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  
  // Health-Anzeige für Feinde mit mehr als 1 HP
  if (enemy.health && enemy.health > 1) {
    ctx.fillStyle = '#ff0000';
    ctx.fillRect(-15, -20, 30, 3);
    ctx.fillStyle = '#00ff00';
    ctx.fillRect(-15, -20, 30 * (enemy.health / 2), 3);
  }
  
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
  const controlsContainer = document.createElement('div');
  controlsContainer.id = 'mobileControlsContainer';
  controlsContainer.style.cssText = `position:fixed;bottom:0;right:0;width:auto;height:auto;z-index:999;display:none;`;
  
  const fireButton = document.createElement('button');
  fireButton.id = 'mobileFireButton';
  fireButton.innerHTML = '🔫 FIRE';
  fireButton.style.cssText = `position:fixed;bottom:100px;right:20px;width:70px;height:70px;border-radius:50%;background:#ff4444;border:3px solid #ff0;color:#fff;font-size:20px;cursor:pointer;z-index:999;font-weight:bold;`;
  fireButton.addEventListener('touchstart', (e) => { e.preventDefault(); if (gameState.isRunning && !gameState.isPaused) playerShoot(); });
  fireButton.style.display = 'none';
  document.body.appendChild(fireButton);

  const bombButton = document.createElement('button');
  bombButton.id = 'mobileBombButton';
  bombButton.innerHTML = '💣 BOMB';
  bombButton.style.cssText = `position:fixed;bottom:190px;right:20px;width:70px;height:70px;border-radius:50%;background:#ffff00;border:3px solid #ff0;color:#000;font-size:20px;cursor:pointer;z-index:999;font-weight:bold;`;
  bombButton.addEventListener('touchstart', (e) => { e.preventDefault(); if (gameState.isRunning && !gameState.isPaused && gameState.bombs > 0) useBomb(); });
  bombButton.style.display = 'none';
  document.body.appendChild(bombButton);

  const pauseButton = document.createElement('button');
  pauseButton.id = 'mobilePauseButton';
  pauseButton.innerHTML = '⏸️ PAUSE';
  pauseButton.style.cssText = `position:fixed;bottom:20px;right:20px;width:70px;height:70px;border-radius:50%;background:#0088ff;border:3px solid #0f0;color:#fff;font-size:20px;cursor:pointer;z-index:999;font-weight:bold;`;
  pauseButton.addEventListener('touchstart', () => { togglePause(); });
  pauseButton.style.display = 'none';
  document.body.appendChild(pauseButton);

  const fullscreenButton = document.createElement('button');
  fullscreenButton.id = 'fullscreenButton';
  fullscreenButton.innerHTML = '📺 FULLSCREEN';
  fullscreenButton.style.cssText = `position:fixed;bottom:280px;right:20px;width:70px;height:70px;border-radius:50%;background:#00ff00;border:3px solid #0f0;color:#000;font-size:16px;cursor:pointer;z-index:999;font-weight:bold;`;
  fullscreenButton.addEventListener('touchstart', (e) => { e.preventDefault(); toggleFullscreen(); });
  fullscreenButton.style.display = 'none';
  document.body.appendChild(fullscreenButton);

  const toggleUIButton = document.createElement('button');
  toggleUIButton.id = 'toggleUIButton';
  toggleUIButton.innerHTML = '👁️ HIDE UI';
  toggleUIButton.style.cssText = `position:fixed;top:20px;right:20px;width:70px;height:40px;border-radius:5px;background:#0088ff;border:2px solid #0f0;color:#fff;font-size:12px;cursor:pointer;z-index:999;font-weight:bold;`;
  toggleUIButton.addEventListener('touchstart', (e) => { e.preventDefault(); toggleMobileUI(); });
  toggleUIButton.style.display = 'none';
  document.body.appendChild(toggleUIButton);

  window.showMobileControls = function() {
    document.getElementById('mobileFireButton').style.display = 'block';
    document.getElementById('mobileBombButton').style.display = 'block';
    document.getElementById('mobilePauseButton').style.display = 'block';
    document.getElementById('fullscreenButton').style.display = 'block';
    document.getElementById('toggleUIButton').style.display = 'block';
  };

  window.hideMobileControls = function() {
    document.getElementById('mobileFireButton').style.display = 'none';
    document.getElementById('mobileBombButton').style.display = 'none';
    document.getElementById('mobilePauseButton').style.display = 'none';
    document.getElementById('fullscreenButton').style.display = 'none';
    document.getElementById('toggleUIButton').style.display = 'none';
  };
}

function toggleMobileUI() {
  mobileUIVisible = !mobileUIVisible;
  const btn = document.getElementById('toggleUIButton');
  
  if (mobileUIVisible) {
    document.getElementById('mobileFireButton').style.display = 'block';
    document.getElementById('mobileBombButton').style.display = 'block';
    document.getElementById('mobilePauseButton').style.display = 'block';
    document.getElementById('fullscreenButton').style.display = 'block';
    btn.innerHTML = '👁️ HIDE UI';
  } else {
    document.getElementById('mobileFireButton').style.display = 'none';
    document.getElementById('mobileBombButton').style.display = 'none';
    document.getElementById('mobilePauseButton').style.display = 'none';
    document.getElementById('fullscreenButton').style.display = 'none';
    btn.innerHTML = '👁️ SHOW UI';
  }
}

function toggleFullscreen() {
  if (!document.fullscreenElement) {
    canvas.requestFullscreen().catch(err => alert('Fullscreen nicht möglich: ' + err.message));
  } else {
    document.exitFullscreen();
  }
}

function useBomb() {
  gameState.enemies = [];
  gameState.score += 500;
  
  // Im Demo-Modus: Bomben verbrauchen sich nicht
  if (!gameState.difficulty.isDemo) {
    gameState.bombs--;
  }
}

window.addEventListener('load', () => {
  loadImages();
  initDOM();
  showScreen('intro');
  setupEventListeners();
  if (input.isMobile) createMobileControls();
  console.log('✓ Game initialized successfully');
});
