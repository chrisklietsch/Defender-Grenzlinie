// DEFENDER GRENZLINIE - Professionelle Version mit BILDERN
// Spieler: Jagdpilot der EU gegen russische Drohnen & Verbündete
// Features: Schwierigkeitsstufen, Tag/Nacht, Nachtsicht, SoFunk-Befehle

let canvas = null;
let ctx = null;

// === BILDER LADEN ===
const images = {
  player: new Image(),
  enemy: new Image(),
  bomber: new Image(),
  bullet: new Image(),
  explosion: new Image(),
  powerup: new Image()
};

// Bilder laden
images.player.src = 'assets/images/player.png';
images.enemy.src = 'assets/images/enemy.png';
images.bomber.src = 'assets/images/bomber.png';
images.bullet.src = 'assets/images/bullet.png';
images.explosion.src = 'assets/images/explosion.png';
images.powerup.src = 'assets/images/powerup.png';

// === KONSTANTEN & EINSTELLUNGEN ===
const DIFFICULTY = {
  EASY: { name: 'LEICHT', speed: 2, spawnRate: 1000, health: 100 },
  MEDIUM: { name: 'MITTEL', speed: 3.5, spawnRate: 700, health: 60 },
  HARD: { name: 'SCHWER', speed: 5, spawnRate: 500, health: 40 },
  EXTREME: { name: 'EXTREM', speed: 7, spawnRate: 300, health: 30 }
};

const VISION_MODES = {
  DAY: 'TAG',
  NACHT: 'NACHT',
  NIGHT_VISION: 'NACHTSICHT'
};

// === SPIELZUSTAND ===
let gameState = {
  difficulty: DIFFICULTY.MEDIUM,
  visionMode: VISION_MODES.DAY,
  isRunning: false,
  isPaused: false,
  score: 0,
  level: 1,
  health: 100,
  drohnen: [],
  projectiles: [],
  gameTime: 0,
  sofunkMessages: [],
  sofunkEnabled: true
};

// === SPIELER (Jagdpilot) ===
const player = {
  x: 400,
  y: 540,
  width: 40,
  height: 50,
  speed: 6,
  health: 100,
  maxHealth: 100,
  fireRate: 150,
  lastShot: 0
};

// === INITIALISIERUNG ===
function initGame() {
  // Canvas und Context initialisieren
  canvas = document.getElementById('gameCanvas');
  console.log('🎮 initGame aufgerufen, canvas:', canvas);
  
  if (!canvas) {
    console.error('❌ Canvas nicht gefunden!');
    return;
  }
  ctx = canvas.getContext('2d');
  console.log('✓ Canvas 2D Context erhalten');
  
  // Player Position aktualisieren
  player.x = canvas.width / 2;
  player.y = canvas.height - 60;
  
  // Intro-Screen
  console.log('✓ Zeige Intro-Screen');
  showIntroScreen();
}

function showIntroScreen() {
  ctx.fillStyle = gameState.visionMode === VISION_MODES.NIGHT_VISION ? '#00ff00' : 
                   gameState.visionMode === VISION_MODES.NIGHT ? '#1a1a2e' : '#87ceeb';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = gameState.visionMode === VISION_MODES.NIGHT_VISION ? '#00ff00' : '#fff';
  ctx.font = 'bold 48px Arial';
  ctx.textAlign = 'center';
  ctx.fillText('DEFENDER GRENZLINIE', canvas.width / 2, 80);

  ctx.font = '20px Arial';
  ctx.fillStyle = gameState.visionMode === VISION_MODES.NIGHT_VISION ? '#00ff00' : '#000';
  
  let yPos = 150;
  const introText = [
    'DU BIST EIN JAGDPILOT DER EU',
    'Deine Mission: Verteidigung der europäischen Außengrenzen',
    'Gegner: Russische Drohnen & Verbündete',
    '',
    '⚔️ STEUERUNG:',
    'Maus: Bewegen',
    'Links-Klick: Schießen (nach LINKS)',
    'Pfeiltasten / WASD: Bewegen',
    'Leertaste: Schießen',
    'G: Gamepad aktivieren',
    '',
    'VERTEIDIGER schießt nach RECHTS',
    'ANGREIFER schießen nach LINKS',
    '',
    '⚙️ EINSTELLUNGEN:',
    'D: Schwierigkeit (LEICHT/MITTEL/SCHWER/EXTREM)',
    'V: Vision-Modus (TAG/NACHT/NACHTSICHT)',
    'S: SoFunk-Befehle (EIN/AUS)',
    'P: Pause',
    '',
    'Klicke um zu starten →'
  ];

  introText.forEach((text, idx) => {
    ctx.fillText(text, canvas.width / 2, yPos + idx * 25);
  });

  gameState.isRunning = false;
}

function startGame() {
  console.log('🚀 startGame() aufgerufen');
  gameState.isRunning = true;
  gameState.score = 0;
  gameState.level = 1;
  gameState.health = 100;
  gameState.drohnen = [];
  gameState.projectiles = [];
  gameState.gameTime = 0;
  gameState.sofunkMessages = [];
  player.health = player.maxHealth;
  player.x = canvas.width / 2;
  player.y = canvas.height - 60;
  console.log('✓ Spiel initialisiert, starte gameLoop');
  gameLoop();
}

// === RENDERING ===
function drawBackground() {
  if (gameState.visionMode === VISION_MODES.DAY) {
    // Freundlicher Tag - Blauer Himmel mit Wolken
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#87ceeb');
    gradient.addColorStop(1, '#e0f6ff');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Wolken
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    drawCloud(100, 60, 60);
    drawCloud(400, 100, 80);
    drawCloud(650, 50, 70);
  } else if (gameState.visionMode === VISION_MODES.NIGHT) {
    // Finstere Nacht
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#0a0e27');
    gradient.addColorStop(1, '#1a1a2e');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Sterne
    ctx.fillStyle = '#fff';
    for (let i = 0; i < 50; i++) {
      const x = (i * 73) % canvas.width;
      const y = (i * 97) % (canvas.height / 2);
      ctx.fillRect(x, y, 2, 2);
    }
  } else if (gameState.visionMode === VISION_MODES.NIGHT_VISION) {
    // Nachtsicht - Grüner Monochrom
    ctx.fillStyle = '#001a00';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
}

function drawCloud(x, y, width) {
  ctx.beginPath();
  ctx.arc(x, y, width / 3, 0, Math.PI * 2);
  ctx.arc(x + width / 3, y, width / 2.5, 0, Math.PI * 2);
  ctx.arc(x + (2 * width) / 3, y, width / 3, 0, Math.PI * 2);
  ctx.fill();
}

function drawPlayer() {
  ctx.save();

  // Bild zeichnen wenn vorhanden, sonst Fallback
  if (images.player.complete && images.player.naturalHeight !== 0) {
    ctx.translate(player.x, player.y);
    ctx.drawImage(images.player, -20, -25, 40, 50);
    ctx.restore();
  } else {
    // Fallback: Shapes
    ctx.translate(player.x, player.y);

    // Cockpit-Effekt
    if (gameState.visionMode === VISION_MODES.NIGHT_VISION) {
      ctx.fillStyle = '#00ff00';
    } else if (gameState.visionMode === VISION_MODES.NIGHT) {
      ctx.fillStyle = '#ff6b6b';
    } else {
      ctx.fillStyle = '#ff4444';
    }

    // Flugzeugrumpf
    ctx.fillRect(-15, -20, 30, 40);
    // Flügel
    ctx.fillRect(-25, -5, 50, 10);
    // Cockpit
    ctx.fillStyle = gameState.visionMode === VISION_MODES.NIGHT_VISION ? '#00ff00' : '#ffff00';
    ctx.fillRect(-5, -15, 10, 15);

    ctx.restore();
  }

  // Health-Anzeige
  drawHealthBar(player.x - 20, player.y - 35, 40, 5, player.health / player.maxHealth);
}

function drawHealthBar(x, y, width, height, percent) {
  ctx.fillStyle = '#333';
  ctx.fillRect(x, y, width, height);
  ctx.fillStyle = percent > 0.5 ? '#00ff00' : percent > 0.25 ? '#ffff00' : '#ff0000';
  ctx.fillRect(x, y, width * percent, height);
  ctx.strokeStyle = '#fff';
  ctx.strokeRect(x, y, width, height);
}

function drawDrohne(drone) {
  ctx.save();

  // Bild zeichnen wenn vorhanden
  const img = drone.allied ? images.bomber : images.enemy;
  
  if (img.complete && img.naturalHeight !== 0) {
    ctx.translate(drone.x, drone.y);
    // Feindliche Drohnen spiegeln
    if (!drone.allied) {
      ctx.scale(-1, 1);
    }
    ctx.drawImage(img, -20, -15, 40, 30);
    ctx.restore();
  } else {
    // Fallback: Shapes
    ctx.translate(drone.x, drone.y);

    // Drohnen-Effekt basierend auf Modus
    if (gameState.visionMode === VISION_MODES.NIGHT_VISION) {
      ctx.fillStyle = '#00ff00';
      ctx.shadowColor = '#00ff00';
      ctx.shadowBlur = 10;
    } else if (gameState.visionMode === VISION_MODES.NIGHT) {
      ctx.fillStyle = '#ff4444';
    } else {
      ctx.fillStyle = drone.allied ? '#4444ff' : '#ff4444';
    }

    // Drohne zeichnen
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.fill();

    // Propeller
    ctx.fillStyle = gameState.visionMode === VISION_MODES.NIGHT_VISION ? '#00ff00' : 
                   drone.allied ? '#4444ff' : '#ff4444';
    ctx.fillRect(-18, -5, 10, 10);
    ctx.fillRect(8, -5, 10, 10);

    ctx.restore();
  }

  // Health-Anzeige
  drawHealthBar(drone.x - 15, drone.y - 25, 30, 3, drone.health / drone.maxHealth);
}

function drawProjectiles() {
  gameState.projectiles.forEach(proj => {
    if (images.bullet.complete && images.bullet.naturalHeight !== 0) {
      ctx.drawImage(images.bullet, proj.x - 2, proj.y - 5, 4, 10);
    } else {
      if (gameState.visionMode === VISION_MODES.NIGHT_VISION) {
        ctx.fillStyle = '#00ff00';
        ctx.shadowColor = '#00ff00';
        ctx.shadowBlur = 5;
      } else {
        ctx.fillStyle = '#ffff00';
      }
      ctx.fillRect(proj.x - 2, proj.y - 5, 4, 10);
    }
  });
  ctx.shadowBlur = 0;
}

function drawUI() {
  ctx.fillStyle = gameState.visionMode === VISION_MODES.NIGHT_VISION ? '#00ff00' : '#000';
  ctx.font = 'bold 20px Arial';
  ctx.textAlign = 'left';

  ctx.fillText(`Score: ${gameState.score}`, 10, 30);
  ctx.fillText(`Level: ${gameState.level}`, 10, 60);
  ctx.fillText(`Health: ${player.health}/${player.maxHealth}`, 10, 90);
  ctx.fillText(`Difficulty: ${gameState.difficulty.name}`, 10, 120);
  ctx.fillText(`Vision: ${gameState.visionMode}`, 10, 150);

  // SoFunk-Befehle
  if (gameState.sofunkEnabled && gameState.sofunkMessages.length > 0) {
    ctx.fillStyle = gameState.visionMode === VISION_MODES.NIGHT_VISION ? '#00ff00' : '#ff4444';
    ctx.font = 'bold 16px Arial';
    ctx.textAlign = 'center';
    gameState.sofunkMessages.forEach((msg, idx) => {
      if (msg.alpha > 0) {
        ctx.globalAlpha = msg.alpha;
        ctx.fillText(msg.text, canvas.width / 2, 40 + idx * 30);
      }
    });
    ctx.globalAlpha = 1;
  }

  // Pause-Anzeige
  if (gameState.isPaused) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 48px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('PAUSE', canvas.width / 2, canvas.height / 2);
  }
}

// === SPIELMECHANIK ===
function spawnDrone() {
  const allied = Math.random() > 0.6; // 40% Verbündete
  const drone = {
    x: allied ? 0 : canvas.width,
    y: Math.random() * (canvas.height - 100),
    width: 30,
    height: 30,
    speed: gameState.difficulty.speed,
    health: gameState.difficulty.health,
    maxHealth: gameState.difficulty.health,
    allied: allied,
    shootTimer: 0
  };
  gameState.drohnen.push(drone);

  if (gameState.sofunkEnabled) {
    addSoFunkMessage(allied ? '✓ Verbündete erkannt' : '⚠ ANGRIFF VON RECHTS');
  }
}

function addSoFunkMessage(text) {
  gameState.sofunkMessages.push({
    text: text,
    alpha: 1,
    life: 2000
  });
}

function updateDrones() {
  gameState.drohnen.forEach((drone, idx) => {
    // Bewegung
    if (drone.allied) {
      drone.x += drone.speed; // Nach rechts
    } else {
      drone.x -= drone.speed; // Nach links
    }

    // Schießen
    drone.shootTimer--;
    if (drone.shootTimer <= 0 && Math.random() > 0.5) {
      gameState.projectiles.push({
        x: drone.x,
        y: drone.y,
        speed: 5,
        isFromDrone: true,
        fromDrone: drone
      });
      drone.shootTimer = 60;
    }

    // Spieler-Schaden prüfen
    if (checkCollision(drone, player)) {
      player.health -= 10;
      if (player.health <= 0) {
        gameOver();
      }
    }

    // Aus Spielfeld entfernt
    if (drone.x > canvas.width + 100 || drone.x < -100) {
      gameState.drohnen.splice(idx, 1);
    }
  });
}

function playerShoot() {
  if (Date.now() - player.lastShot > player.fireRate) {
    gameState.projectiles.push({
      x: player.x,
      y: player.y - 20,
      speed: 7,
      isFromDrone: false
    });
    player.lastShot = Date.now();
  }
}

function updateProjectiles() {
  gameState.projectiles.forEach((proj, idx) => {
    if (proj.isFromDrone) {
      proj.y += proj.speed;
      // Treffer Spieler
      if (checkPointCollision(proj, player)) {
        player.health -= 15;
        gameState.projectiles.splice(idx, 1);
      }
    } else {
      proj.y -= proj.speed;
      // Treffer Drohne
      gameState.drohnen.forEach((drone, dIdx) => {
        if (checkPointCollision(proj, drone)) {
          drone.health -= 25;
          gameState.projectiles.splice(idx, 1);
          if (drone.health <= 0) {
            gameState.score += drone.allied ? 10 : 50;
            gameState.drohnen.splice(dIdx, 1);
          }
        }
      });
    }

    if (proj.y < 0 || proj.y > canvas.height) {
      gameState.projectiles.splice(idx, 1);
    }
  });
}

function checkCollision(rect1, rect2) {
  return rect1.x - rect1.width / 2 < rect2.x + rect2.width / 2 &&
         rect1.x + rect1.width / 2 > rect2.x - rect2.width / 2 &&
         rect1.y - rect1.height / 2 < rect2.y + rect2.height / 2 &&
         rect1.y + rect1.height / 2 > rect2.y - rect2.height / 2;
}

function checkPointCollision(point, rect) {
  return point.x > rect.x - rect.width / 2 && point.x < rect.x + rect.width / 2 &&
         point.y > rect.y - rect.height / 2 && point.y < rect.y + rect.height / 2;
}

// === EINGABE ===
const keys = {};
let mouseX = canvas.width / 2;
let mouseY = canvas.height / 2;

document.addEventListener('keydown', (e) => {
  keys[e.key.toLowerCase()] = true;

  // Spiel starten mit Enter
  if (e.key === 'Enter' && !gameState.isRunning) {
    console.log('⌨️ ENTER gedrückt! Starte Spiel');
    startGame();
  }

  if (e.key.toLowerCase() === 'p') togglePause();
  if (e.key.toLowerCase() === 'd') cycleDifficulty();
  if (e.key.toLowerCase() === 'v') cycleVisionMode();
  if (e.key.toLowerCase() === 's') toggleSoFunk();
});

document.addEventListener('keyup', (e) => {
  keys[e.key.toLowerCase()] = false;
});

document.addEventListener('mousemove', (e) => {
  const rect = canvas.getBoundingClientRect();
  mouseX = e.clientX - rect.left;
  mouseY = e.clientY - rect.top;
});

canvas.addEventListener('click', () => {
  console.log('🖱️ Canvas geklickt! isRunning:', gameState.isRunning);
  if (!gameState.isRunning) {
    startGame();
  }
});

document.addEventListener('mousedown', () => {
  if (gameState.isRunning && !gameState.isPaused) {
    playerShoot();
  }
});

function updatePlayerMovement() {
  if (keys['arrowleft'] || keys['a']) player.x -= player.speed;
  if (keys['arrowright'] || keys['d']) player.x += player.speed;
  if (keys['arrowup'] || keys['w']) player.y -= player.speed;
  if (keys['arrowdown'] || keys['s']) player.y += player.speed;

  // Mausbewegung
  const dx = mouseX - player.x;
  const dy = mouseY - player.y;
  const dist = Math.sqrt(dx * dx + dy * dy);
  if (dist > 50) {
    player.x += (dx / dist) * (player.speed * 0.5);
    player.y += (dy / dist) * (player.speed * 0.5);
  }

  // Grenzen
  player.x = Math.max(player.width / 2, Math.min(canvas.width - player.width / 2, player.x));
  player.y = Math.max(player.height / 2, Math.min(canvas.height - player.height / 2, player.y));
}

function togglePause() {
  if (gameState.isRunning) {
    gameState.isPaused = !gameState.isPaused;
  }
}

function cycleDifficulty() {
  const difficulties = [DIFFICULTY.EASY, DIFFICULTY.MEDIUM, DIFFICULTY.HARD, DIFFICULTY.EXTREME];
  const currentIdx = difficulties.indexOf(gameState.difficulty);
  gameState.difficulty = difficulties[(currentIdx + 1) % difficulties.length];
}

function cycleVisionMode() {
  const modes = [VISION_MODES.DAY, VISION_MODES.NIGHT, VISION_MODES.NIGHT_VISION];
  const currentIdx = modes.indexOf(gameState.visionMode);
  gameState.visionMode = modes[(currentIdx + 1) % modes.length];
}

function toggleSoFunk() {
  gameState.sofunkEnabled = !gameState.sofunkEnabled;
}

function gameOver() {
  gameState.isRunning = false;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 48px Arial';
  ctx.textAlign = 'center';
  ctx.fillText('MISSION FAILED', canvas.width / 2, canvas.height / 2 - 50);
  ctx.font = '24px Arial';
  ctx.fillText(`Final Score: ${gameState.score}`, canvas.width / 2, canvas.height / 2 + 50);
  ctx.fillText('Click to restart', canvas.width / 2, canvas.height / 2 + 100);
}

// === MAIN GAME LOOP ===
let spawnTimer = 0;
function gameLoop() {
  if (!gameState.isRunning) return;

  if (!gameState.isPaused) {
    // Update
    updatePlayerMovement();
    updateDrones();
    updateProjectiles();

    // Spawning
    spawnTimer--;
    if (spawnTimer <= 0) {
      spawnDrone();
      spawnTimer = gameState.difficulty.spawnRate;
    }

    // Level-Up
    gameState.score += 1;
    if (gameState.score % 1000 === 0) {
      gameState.level++;
      gameState.difficulty.spawnRate *= 0.95;
      addSoFunkMessage('⬆ LEVEL UP - SCHWIERIGKEIT ERHÖHT');
    }

    // SoFunk-Update
    gameState.sofunkMessages.forEach((msg, idx) => {
      msg.life -= 16;
      msg.alpha = msg.life / 2000;
      if (msg.life <= 0) gameState.sofunkMessages.splice(idx, 1);
    });
  }

  // Render
  drawBackground();
  gameState.drohnen.forEach(drawDrohne);
  drawProjectiles();
  drawPlayer();
  drawUI();

  requestAnimationFrame(gameLoop);
}

// === START ===
window.addEventListener('load', initGame);
