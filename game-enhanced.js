// =====================================================
// DEFENDER: GRENZLINIE - Enhanced Game Engine
// =====================================================

// Canvas & Context
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Game State
let gameState = {
  running: false,
  paused: false,
  difficulty: 'normal',
  timeOfDay: 'auto',
  volume: 0.7,
  effectsEnabled: true,
  score: 0,
  lives: 3,
  level: 1,
  time: 0,
  enemiesDefeated: 0
};

let player = null;
let enemies = [];
let bullets = [];
let enemyBullets = [];
let boss = null;
let particles = [];
let gamepadState = {};
let touchInputs = {};

// Controls
let keys = {};
let mousePos = { x: 0, y: 0 };
let lastFireTime = 0;

// Sound Manager
const sounds = {
  hit: null,
  powerup: null,
  start: null,
  shoot: null,
  musik: null,
  gameover: null
};

let highscores = JSON.parse(localStorage.getItem('defender_highscores')) || [];

// =====================================================
// INITIALIZATION
// =====================================================

function init() {
  // Set Canvas Size
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  // Load Images
  loadImages();

  // Initialize Input
  initializeInput();

  // Show Menu
  showMenu();

  // Initialize Gamepad Polling
  if ('GamepadEvent' in window) {
    window.addEventListener('gamepadconnected', onGamepadConnected);
    window.addEventListener('gamepaddisconnected', onGamepadDisconnected);
    setInterval(pollGamepad, 50);
  }

  // Initialize Settings
  initializeSettings();

  // Check for Mobile
  detectMobileDevice();
}

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  
  // Adjust for mobile notch
  const rect = canvas.getBoundingClientRect();
  canvas.width = rect.width * window.devicePixelRatio;
  canvas.height = rect.height * window.devicePixelRatio;
  ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
}

function detectMobileDevice() {
  const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
  const touchControls = document.getElementById('touchControls');
  if (isMobile || navigator.maxTouchPoints > 0) {
    touchControls.classList.add('active');
  }
}

// =====================================================
// IMAGE LOADING
// =====================================================

const imageSources = {
  player: 'assets/images/player.png',
  drone: 'assets/images/drone.png',
  bomber: 'assets/images/bomber.png',
  bullet: 'assets/images/bullet.png',
  shield: 'assets/images/schild_glow.png',
  explosion: 'assets/images/explosion.png',
  bomb: 'assets/images/bomb_effect.png',
  background: 'assets/images/background.png'
};

const images = {};

function loadImages() {
  for (let key in imageSources) {
    images[key] = new Image();
    images[key].src = imageSources[key];
    images[key].onerror = () => console.warn(`Image ${key} not found`);
  }
}

// =====================================================
// INPUT HANDLING
// =====================================================

function initializeInput() {
  // Keyboard
  document.addEventListener('keydown', e => {
    keys[e.key.toLowerCase()] = true;
    if (e.key === ' ') { e.preventDefault(); handleFire(); }
    if (e.key === 'p' || e.key === 'P') togglePause();
    if (e.key === 'Escape') showMenu();
  });

  document.addEventListener('keyup', e => {
    keys[e.key.toLowerCase()] = false;
  });

  // Mouse
  document.addEventListener('mousemove', e => {
    mousePos = { x: e.clientX, y: e.clientY };
  });

  document.addEventListener('click', e => {
    if (gameState.running && !gameState.paused) {
      handleFire();
    }
  });

  // Touch
  document.addEventListener('touchstart', handleTouchStart, false);
  document.addEventListener('touchmove', handleTouchMove, false);
  document.addEventListener('touchend', handleTouchEnd, false);

  // Mobile Buttons
  const dPadButtons = document.querySelectorAll('.d-pad-btn');
  dPadButtons.forEach(btn => {
    btn.addEventListener('touchstart', e => {
      e.preventDefault();
      const dir = btn.dataset.direction;
      touchInputs[dir] = true;
    });
    btn.addEventListener('touchend', e => {
      e.preventDefault();
      const dir = btn.dataset.direction;
      touchInputs[dir] = false;
    });
  });

  document.getElementById('fireBtn').addEventListener('touchstart', e => {
    e.preventDefault();
    handleFire();
  });

  document.getElementById('bombBtn').addEventListener('touchstart', e => {
    e.preventDefault();
    handleBomb();
  });
}

function handleTouchStart(e) {
  if (e.target.closest('.panel') || e.target.closest('.hud-btn')) return;
  if (!gameState.running) return;

  const touch = e.touches[0];
  const startX = touch.clientX;
  const startY = touch.clientY;

  document.addEventListener('touchmove', function handleMove(moveEvent) {
    if (moveEvent.touches.length === 0) return;
    const moveTouch = moveEvent.touches[0];
    const deltaX = moveTouch.clientX - startX;
    const deltaY = moveTouch.clientY - startY;

    if (Math.abs(deltaX) > Math.abs(deltaY)) {
      touchInputs['left'] = deltaX < -30;
      touchInputs['right'] = deltaX > 30;
      touchInputs['up'] = false;
      touchInputs['down'] = false;
    } else {
      touchInputs['up'] = deltaY < -30;
      touchInputs['down'] = deltaY > 30;
      touchInputs['left'] = false;
      touchInputs['right'] = false;
    }
  }, { once: true });
}

function handleTouchMove(e) {
  if (gameState.running) {
    const touch = e.touches[0];
    mousePos = { x: touch.clientX, y: touch.clientY };
  }
}

function handleTouchEnd(e) {
  touchInputs = {};
}

// =====================================================
// GAMEPAD SUPPORT
// =====================================================

function onGamepadConnected(e) {
  console.log('Gamepad connected:', e.gamepad.id);
}

function onGamepadDisconnected(e) {
  console.log('Gamepad disconnected');
}

function pollGamepad() {
  const gamepads = navigator.getGamepads ? navigator.getGamepads() : [];
  if (!gamepads[0]) return;

  const gamepad = gamepads[0];

  // Analogstick
  if (Math.abs(gamepad.axes[0]) > 0.5) {
    gamepadState.left = gamepad.axes[0] < -0.5;
    gamepadState.right = gamepad.axes[0] > 0.5;
  } else {
    gamepadState.left = false;
    gamepadState.right = false;
  }

  if (Math.abs(gamepad.axes[1]) > 0.5) {
    gamepadState.up = gamepad.axes[1] < -0.5;
    gamepadState.down = gamepad.axes[1] > 0.5;
  } else {
    gamepadState.up = false;
    gamepadState.down = false;
  }

  // Buttons
  if (gamepad.buttons[0]?.pressed) handleFire(); // A/Cross
  if (gamepad.buttons[1]?.pressed) handleBomb(); // B/Circle

  // D-Pad
  if (gamepad.buttons[12]?.pressed) gamepadState.up = true;
  if (gamepad.buttons[13]?.pressed) gamepadState.down = true;
  if (gamepad.buttons[14]?.pressed) gamepadState.left = true;
  if (gamepad.buttons[15]?.pressed) gamepadState.right = true;
}

// =====================================================
// SETTINGS
// =====================================================

function initializeSettings() {
  // Difficulty Buttons
  document.querySelectorAll('.diff-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.diff-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      gameState.difficulty = btn.dataset.difficulty;
    });
  });

  // Time Buttons
  document.querySelectorAll('.time-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.time-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      gameState.timeOfDay = btn.dataset.time;
    });
  });

  // Volume Slider
  document.getElementById('volumeSlider').addEventListener('input', e => {
    gameState.volume = parseInt(e.target.value) / 100;
    document.getElementById('volumeValue').textContent = e.target.value + '%';
    setAllVolume(gameState.volume);
  });

  // Set initial active buttons
  document.querySelector('[data-difficulty="normal"]').classList.add('active');
  document.querySelector('[data-time="auto"]').classList.add('active');
}

function setAllVolume(vol) {
  for (let key in sounds) {
    if (sounds[key]) sounds[key].volume = vol;
  }
}

// =====================================================
// MENU MANAGEMENT
// =====================================================

function showMenu() {
  hideAllPanels();
  document.getElementById('menuPanel').classList.add('active');
  if (sounds.musik) sounds.musik.pause();
}

function showSettings() {
  hideAllPanels();
  document.getElementById('settingsPanel').classList.add('active');
}

function closeSettings() {
  document.getElementById('settingsPanel').classList.remove('active');
  if (gameState.running) {
    document.getElementById('hud').classList.remove('hidden');
  } else {
    showMenu();
  }
}

function showHighscores() {
  hideAllPanels();
  document.getElementById('highscoresPanel').classList.add('active');
  renderHighscores();
}

function showAbout() {
  hideAllPanels();
  document.getElementById('aboutPanel').classList.add('active');
}

function showGameOver() {
  hideAllPanels();
  document.getElementById('gameOverPanel').classList.add('active');
  document.getElementById('finalScore').textContent = gameState.score;
  document.getElementById('finalLevel').textContent = gameState.level;
  document.getElementById('finalEnemies').textContent = gameState.enemiesDefeated;
  
  const minutes = Math.floor(gameState.time / 60);
  const seconds = gameState.time % 60;
  document.getElementById('finalTime').textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;

  // Add to highscores
  addHighscore(gameState.score);

  if (sounds.gameover) {
    sounds.gameover.volume = gameState.volume;
    sounds.gameover.play();
  }
}

function hideAllPanels() {
  document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
  document.getElementById('hud').classList.add('hidden');
  document.getElementById('pauseOverlay').classList.remove('active');
}

function renderHighscores() {
  const list = document.getElementById('highscoresList');
  if (highscores.length === 0) {
    list.innerHTML = '<p class="loading">Keine Highscores yet. Starte ein Spiel!</p>';
    return;
  }

  list.innerHTML = highscores
    .slice(0, 10)
    .map((score, i) => `
      <div class="highscore-item">
        <span class="highscore-rank">#${i + 1}</span>
        <span class="highscore-name">${score.name || 'Spieler'}</span>
        <span class="highscore-score">${score.score}</span>
      </div>
    `).join('');
}

function addHighscore(score) {
  highscores.push({ score, name: 'Spieler', date: new Date().toLocaleDateString('de-DE') });
  highscores.sort((a, b) => b.score - a.score);
  highscores = highscores.slice(0, 100);
  localStorage.setItem('defender_highscores', JSON.stringify(highscores));
}

// =====================================================
// GAME LOGIC
// =====================================================

function startGame() {
  gameState.score = 0;
  gameState.lives = 3;
  gameState.level = 1;
  gameState.time = 0;
  gameState.enemiesDefeated = 0;
  gameState.running = true;
  gameState.paused = false;

  hideAllPanels();
  document.getElementById('hud').classList.remove('hidden');

  player = createPlayer();
  enemies = [];
  bullets = [];
  enemyBullets = [];
  boss = null;
  particles = [];

  if (sounds.musik) {
    sounds.musik.volume = gameState.volume;
    sounds.musik.currentTime = 0;
    sounds.musik.play().catch(() => {});
  }

  gameLoop();
}

function togglePause() {
  if (!gameState.running) return;

  gameState.paused = !gameState.paused;
  document.getElementById('pauseOverlay').classList.toggle('active');

  if (gameState.paused && sounds.musik) {
    sounds.musik.pause();
  } else if (!gameState.paused && sounds.musik) {
    sounds.musik.play().catch(() => {});
  }

  if (!gameState.paused) {
    gameLoop();
  }
}

function handleFire() {
  if (!gameState.running || gameState.paused || !player) return;

  const now = Date.now();
  if (now - lastFireTime < 150) return; // Fire rate limit
  lastFireTime = now;

  bullets.push(createBullet(
    player.x + player.width / 2,
    player.y + player.height / 2,
    'right'
  ));

  if (sounds.shoot) {
    sounds.shoot.volume = gameState.volume;
    sounds.shoot.currentTime = 0;
    sounds.shoot.play().catch(() => {});
  }
}

function handleBomb() {
  if (!gameState.running || gameState.paused) return;
  if (player?.bombs > 0) {
    player.bombs--;
    detonateAllEnemies();
  }
}

// =====================================================
// GAME ENTITIES
// =====================================================

function createPlayer() {
  return {
    x: 50,
    y: canvas.height / 2 - 40,
    width: 60,
    height: 60,
    speed: 5,
    health: 3,
    bombs: 1,
    shield: false,
    shieldHits: 0
  };
}

function createDrone() {
  const speeds = {
    easy: 2,
    normal: 3,
    hard: 4,
    extreme: 5
  };

  return {
    x: canvas.width,
    y: Math.random() * (canvas.height - 60),
    width: 50,
    height: 50,
    speed: speeds[gameState.difficulty] || 3,
    health: 1,
    fireRate: 120
  };
}

function createBoss() {
  return {
    x: canvas.width,
    y: canvas.height / 2 - 50,
    width: 80,
    height: 80,
    speed: 2,
    health: 10,
    fireRate: 60,
    fireTimer: 0
  };
}

function createBullet(x, y, direction) {
  return {
    x,
    y,
    width: 15,
    height: 8,
    speed: 7,
    direction: direction // 'right' or 'left'
  };
}

function createExplosion(x, y, size = 20) {
  const particleCount = gameState.effectsEnabled ? 8 : 2;
  for (let i = 0; i < particleCount; i++) {
    particles.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 6,
      vy: (Math.random() - 0.5) * 6,
      life: 20,
      maxLife: 20,
      size: size,
      color: `hsl(${Math.random() * 60 + 350}, 100%, 50%)`
    });
  }
}

// =====================================================
// GAME LOOP
// =====================================================

function gameLoop() {
  if (!gameState.running || gameState.paused) return;

  update();
  render();

  requestAnimationFrame(gameLoop);
}

function update() {
  gameState.time++;

  // Update Player
  if (player) {
    const moveSpeed = player.speed;
    if (keys['arrowup'] || keys['w'] || touchInputs['up'] || gamepadState.up) {
      player.y = Math.max(0, player.y - moveSpeed);
    }
    if (keys['arrowdown'] || keys['s'] || touchInputs['down'] || gamepadState.down) {
      player.y = Math.min(canvas.height - player.height, player.y + moveSpeed);
    }
    if (keys['arrowleft'] || keys['a'] || touchInputs['left'] || gamepadState.left) {
      player.x = Math.max(0, player.x - moveSpeed);
    }
    if (keys['arrowright'] || keys['d'] || touchInputs['right'] || gamepadState.right) {
      player.x = Math.min(canvas.width - player.width, player.x + moveSpeed);
    }
  }

  // Update Bullets
  bullets = bullets.filter(b => {
    if (b.direction === 'right') {
      b.x += b.speed;
      return b.x < canvas.width;
    } else {
      b.x -= b.speed;
      return b.x > 0;
    }
  });

  // Spawn Enemies
  if (gameState.time % (120 - gameState.level * 5) === 0) {
    if (enemies.length < 3 + gameState.level) {
      enemies.push(createDrone());
    }
  }

  // Boss spawn at level 5, 10, 15...
  if (gameState.level % 5 === 0 && !boss && gameState.time > gameState.level * 300) {
    boss = createBoss();
  }

  // Update Enemies
  enemies = enemies.filter(e => {
    e.x -= e.speed;
    if (e.x < 0) return false;

    // Collision with player
    if (checkCollision(player, e)) {
      createExplosion(e.x, e.y);
      player.health--;
      if (player.health <= 0) {
        endGame();
      }
      return false;
    }

    return true;
  });

  // Update Boss
  if (boss) {
    boss.x -= boss.speed;
    boss.fireTimer++;

    if (boss.fireTimer > boss.fireRate) {
      enemyBullets.push({
        x: boss.x,
        y: boss.y + boss.height / 2,
        vx: -4,
        vy: (Math.random() - 0.5) * 2,
        width: 15,
        height: 8,
        speed: 4
      });
      boss.fireTimer = 0;
    }

    // Boss collision with player
    if (checkCollision(player, boss)) {
      createExplosion(boss.x, boss.y, 40);
      player.health--;
      if (player.health <= 0) {
        endGame();
      }
      boss = null;
    }
  }

  // Update Enemy Bullets
  enemyBullets = enemyBullets.filter(b => {
    b.x += b.vx;
    b.y += b.vy;
    return b.x > 0 && b.x < canvas.width && b.y > 0 && b.y < canvas.height;
  });

  // Check Collisions
  checkBulletCollisions();

  // Update Particles
  particles = particles.filter(p => {
    p.x += p.vx;
    p.y += p.vy;
    p.life--;
    p.vx *= 0.95;
    p.vy *= 0.95;
    return p.life > 0;
  });

  // Level Up
  if (gameState.enemiesDefeated > gameState.level * 10) {
    gameState.level++;
    if (sounds.powerup) {
      sounds.powerup.volume = gameState.volume;
      sounds.powerup.play().catch(() => {});
    }
  }

  // Update HUD
  document.getElementById('scoreDisplay').textContent = gameState.score;
  document.getElementById('livesDisplay').textContent = player?.health || 0;
  document.getElementById('levelDisplay').textContent = gameState.level;
  document.getElementById('bombsDisplay').textContent = player?.bombs || 0;
}

function checkCollision(rect1, rect2) {
  return rect1.x < rect2.x + rect2.width &&
    rect1.x + rect1.width > rect2.x &&
    rect1.y < rect2.y + rect2.height &&
    rect1.y + rect1.height > rect2.y;
}

function checkBulletCollisions() {
  bullets = bullets.filter(bullet => {
    // Check collision with enemies
    for (let i = enemies.length - 1; i >= 0; i--) {
      if (checkCollision(bullet, enemies[i])) {
        createExplosion(enemies[i].x, enemies[i].y);
        gameState.score += 100;
        gameState.enemiesDefeated++;
        enemies.splice(i, 1);
        
        if (sounds.hit) {
          sounds.hit.volume = gameState.volume;
          sounds.hit.play().catch(() => {});
        }
        
        return false;
      }
    }

    // Check collision with boss
    if (boss && checkCollision(bullet, boss)) {
      createExplosion(boss.x, boss.y, 30);
      boss.health--;
      gameState.score += 500;
      
      if (boss.health <= 0) {
        createExplosion(boss.x, boss.y, 50);
        boss = null;
        gameState.score += 1000;
      }
      
      return false;
    }

    return true;
  });
}

function detonateAllEnemies() {
  enemies.forEach(e => {
    createExplosion(e.x, e.y, 30);
    gameState.score += 50;
    gameState.enemiesDefeated++;
  });
  enemies = [];

  if (boss) {
    createExplosion(boss.x, boss.y, 60);
    boss = null;
    gameState.score += 2000;
  }
}

function endGame() {
  gameState.running = false;
  showGameOver();
}

// =====================================================
// RENDERING
// =====================================================

function render() {
  // Clear canvas
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Draw background
  if (images.background.complete && images.background.naturalWidth !== 0) {
    ctx.drawImage(images.background, 0, 0, canvas.width, canvas.height);
  }

  // Apply day/night overlay
  applyTimeOfDayOverlay();

  // Draw game objects
  if (player) drawPlayer(player);
  enemies.forEach(e => drawEnemy(e));
  bullets.forEach(b => drawBullet(b));
  enemyBullets.forEach(b => drawEnemyBullet(b));
  if (boss) drawBoss(boss);
  particles.forEach(p => drawParticle(p));
}

function applyTimeOfDayOverlay() {
  let timeOfDay = gameState.timeOfDay;
  
  if (timeOfDay === 'auto') {
    const hour = (gameState.time / 100) % 24;
    timeOfDay = hour > 18 || hour < 6 ? 'night' : 'day';
  }

  if (timeOfDay === 'night') {
    ctx.fillStyle = 'rgba(30, 30, 50, 0.3)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  } else if (timeOfDay === 'day') {
    ctx.fillStyle = 'rgba(255, 255, 200, 0.05)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
}

function drawPlayer(p) {
  if (images.player.complete) {
    ctx.drawImage(images.player, p.x, p.y, p.width, p.height);
  } else {
    ctx.fillStyle = '#0f0';
    ctx.fillRect(p.x, p.y, p.width, p.height);
  }
  
  // Draw shield if active
  if (p.shield) {
    ctx.strokeStyle = '#00ff00';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(p.x + p.width / 2, p.y + p.height / 2, p.width, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawEnemy(e) {
  if (images.drone.complete) {
    ctx.drawImage(images.drone, e.x, e.y, e.width, e.height);
  } else {
    ctx.fillStyle = '#f00';
    ctx.fillRect(e.x, e.y, e.width, e.height);
  }
}

function drawBoss(b) {
  if (images.bomber.complete) {
    ctx.drawImage(images.bomber, b.x, b.y, b.width, b.height);
  } else {
    ctx.fillStyle = '#ff00ff';
    ctx.fillRect(b.x, b.y, b.width, b.height);
  }

  // Health bar
  ctx.fillStyle = '#00ff00';
  ctx.fillRect(b.x, b.y - 15, (b.health / 10) * b.width, 8);
  ctx.strokeStyle = '#00ff00';
  ctx.lineWidth = 1;
  ctx.strokeRect(b.x, b.y - 15, b.width, 8);
}

function drawBullet(b) {
  ctx.fillStyle = '#ffff00';
  ctx.fillRect(b.x, b.y, b.width, b.height);
  ctx.fillStyle = '#ff8800';
  ctx.fillRect(b.x + 2, b.y + 1, b.width - 4, b.height - 2);
}

function drawEnemyBullet(b) {
  ctx.fillStyle = '#ff0000';
  ctx.fillRect(b.x, b.y, b.width, b.height);
}

function drawParticle(p) {
  ctx.fillStyle = p.color;
  ctx.globalAlpha = p.life / p.maxLife;
  ctx.beginPath();
  ctx.arc(p.x, p.y, p.size / 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

// =====================================================
// STARTUP
// =====================================================

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
