const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const startButton = document.getElementById('startButton');
const pauseButton = document.getElementById('pauseButton');
const quitButton = document.getElementById('quitButton');

// SOFUNK announcements in German
const sofunkAnnouncements = [
  'ACHTUNG! ANGRIFF VON RECHTS!',
  'WARNUNG! GROSSE ANZAHL DROHNEN!',
  'BEFEHL VOM KOMMANDANT: VERTEIDIGUNG!',
  'DROHNEN NÄHERN SICH SCHNELL!',
  'ALARMSTUFE ROT! FEUER FREI!',
  'MEHRZAHL ZIELE AUF RADAR!',
  'BOMBERFORMATIONEN GEMELDET!',
  'VERDOPPELT EURE ANSTRENGUNGEN!'
];

const sounds = {
  hit: new Audio('assets/sounds/hit.wav'),
  powerup: new Audio('assets/sounds/powerup.wav'),
  start: new Audio('assets/sounds/start.wav'),
  shoot: new Audio('assets/sounds/shoot.wav'),
  musik: new Audio('assets/sounds/musik.mp3'),
  gameover: new Audio('assets/sounds/gameover.wav')
};

const images = {};
const imageSources = {
  player: 'assets/images/player.png',
  drone: 'assets/images/drone.png',
  bomber: 'assets/images/bomber.png',
  bullet: 'assets/images/bullet.png',
  shield: 'assets/images/schild_glow.png',
  explosion: 'assets/images/explosion.png',
  bomb: 'assets/images/bomb_effect.png',
  background_day: 'assets/images/background_day.png',
  background_night: 'assets/images/background_night.png'
};

let keys = {};
let player, enemies = [], bullets = [], enemyBullets = [], boss = null;
let score = 0, lives = 3, shieldActive = false, shieldHits = 0, bombs = 1;
let gameRunning = false;
let bombEffectTimer = 0;
let paused = false;
let isDayTime = true;
let sofunkTimer = 0;
let sofunkCooldown = 0;
let currentSofunkMessage = '';
let sofunkDisplayTimer = 0;
let distanceCounter = 0;

// Bildinitialisierung mit Fallback-Erkennung
for (let key in imageSources) {
  images[key] = new Image();
  images[key].src = imageSources[key];
  images[key].onerror = () => console.warn(`Bild ${key} konnte nicht geladen werden.`);
}

document.addEventListener('keydown', e => {
  keys[e.key] = true;
  if (e.key === 'p') togglePause();
});
document.addEventListener('keyup', e => keys[e.key] = false);

startButton.addEventListener('click', () => {
  startButton.style.display = 'none';
  pauseButton.style.display = 'none';
  quitButton.style.display = 'none';
  sounds.start.play();
  sounds.musik.currentTime = 0;
  sounds.musik.play();
  player = createPlayer();
  enemies = []; bullets = []; enemyBullets = []; boss = null;
  score = 0; lives = 3; shieldActive = false; shieldHits = 0; bombs = 1;
  gameRunning = true; paused = false;
  isDayTime = true;
  sofunkTimer = 0;
  sofunkCooldown = 0;
  currentSofunkMessage = '';
  distanceCounter = 0;
  requestAnimationFrame(gameLoop);
});

pauseButton.addEventListener('click', togglePause);
quitButton.addEventListener('click', beendeSpiel);

function togglePause() {
  paused = !paused;
  if (paused) {
    sounds.musik.pause();
    pauseButton.textContent = 'Fortsetzen';
  } else {
    sounds.musik.play();
    pauseButton.textContent = 'Pause';
    requestAnimationFrame(gameLoop);
  }
}

function createPlayer() {
  return { x: 50, y: canvas.height / 2 - 25, width: 50, height: 50, speed: 5 };
}

function createDrone() {
  return { x: canvas.width, y: Math.random() * (canvas.height - 40), width: 40, height: 40, speed: 3 };
}

function createBoss() {
  return { x: canvas.width, y: Math.random() * (canvas.height - 60), width: 70, height: 70, speed: 2, fireRate: 60, fireTimer: 0 };
}

function createBullet(x, y, direction, isEnemy = false) {
  // Angreifer schießen NACH LINKS (-6), Verteidiger schießen NACH RECHTS (+6)
  return { x, y, width: 20, height: 10, speed: isEnemy ? -6 : 6, isEnemy };
}

function triggerSofunk() {
  if (sofunkCooldown <= 0) {
    const idx = Math.floor(Math.random() * sofunkAnnouncements.length);
    currentSofunkMessage = sofunkAnnouncements[idx];
    sofunkDisplayTimer = 180; // 3 seconds at 60fps
    sofunkCooldown = 300; // 5 seconds until next announcement
  }
}

function gameLoop() {
  if (!gameRunning || paused) return;

  // Background wechsel basierend auf Distanz (je höher score, desto mehr Nacht)
  distanceCounter++;
  if (distanceCounter > 300) {
    isDayTime = !isDayTime;
    distanceCounter = 0;
  }

  // Zeichne Hintergrund
  const bgImage = isDayTime ? images.background_day : images.background_night;
  if (bgImage.complete && bgImage.naturalWidth !== 0) {
    ctx.drawImage(bgImage, 0, 0, canvas.width, canvas.height);
  } else {
    ctx.fillStyle = isDayTime ? '#87CEEB' : '#1a1a2e';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  // Spieler Steuerung
  if (keys['ArrowUp'] && player.y > 0) player.y -= player.speed;
  if (keys['ArrowDown'] && player.y < canvas.height - player.height) player.y += player.speed;
  if (keys[' '] && bullets.length < 10) {
    bullets.push(createBullet(player.x + player.width, player.y + player.height / 2 - 5));
    sounds.shoot.play();
  }
  if (keys['b'] && bombs > 0) {
    enemies = [];
    bombEffectTimer = 30;
    bombs--;
  }

  // Feinde
  if (Math.random() < 0.02) enemies.push(createDrone());
  if (!boss && score >= 100) boss = createBoss();

  enemies.forEach(e => e.x -= e.speed);
  enemies = enemies.filter(e => e.x + e.width > 0);

  // Boss
  if (boss) {
    boss.x -= boss.speed;
    boss.fireTimer++;
    if (boss.fireTimer >= boss.fireRate) {
      enemyBullets.push(createBullet(boss.x, boss.y + boss.height / 2 - 5, -1, true));
      boss.fireTimer = 0;
    }
  }

  // Kugeln
  bullets.forEach(b => b.x += b.speed);
  enemyBullets.forEach(b => b.x += b.speed);
  bullets = bullets.filter(b => b.x < canvas.width);
  enemyBullets = enemyBullets.filter(b => b.x > 0);

  // Kollisionen
  bullets.forEach(b => {
    enemies.forEach((e, ei) => {
      if (checkCollision(b, e)) {
        enemies.splice(ei, 1);
        score += 10;
        sounds.hit.play();
        triggerSofunk();
      }
    });
    if (boss && checkCollision(b, boss)) {
      boss = null;
      score += 50;
      sounds.hit.play();
      triggerSofunk();
    }
  });

  enemyBullets.forEach((b, bi) => {
    if (checkCollision(b, player)) {
      enemyBullets.splice(bi, 1);
      if (shieldActive) {
        shieldHits++;
        if (shieldHits >= 5) {
          shieldActive = false;
          shieldHits = 0;
        }
      } else {
        lives--;
        sounds.hit.play();
        if (lives <= 0) {
          beendeSpiel();
          return;
        }
      }
    }
  });

  // Zeichne alles
  drawPlayer();
  enemies.forEach(drawEnemy);
  if (boss) drawBoss();
  bullets.forEach(drawBullet);
  enemyBullets.forEach(drawBullet);
  if (shieldActive) drawShield();
  if (bombEffectTimer > 0) {
    drawBombEffect();
    bombEffectTimer--;
  }

  // SOFUNK Ankündigungen
  if (sofunkDisplayTimer > 0) {
    drawSofunkMessage();
    sofunkDisplayTimer--;
  }

  // Reduziere Cooldown
  if (sofunkCooldown > 0) sofunkCooldown--;

  drawHUD();
  requestAnimationFrame(gameLoop);
}

function drawPlayer() {
  if (images.player.complete && images.player.naturalWidth !== 0) {
    ctx.save();
    ctx.translate(player.x + player.width / 2, player.y + player.height / 2);
    ctx.rotate(Math.PI / 2);
    ctx.drawImage(images.player, -player.width / 2, -player.height / 2, player.width, player.height);
    ctx.restore();
  } else {
    ctx.fillStyle = 'lime';
    ctx.font = 'bold 20px Arial';
    ctx.fillText("O", player.x + player.width / 2 - 10, player.y + player.height / 2 + 6);
  }
}

function drawEnemy(e) {
  if (images.drone.complete && images.drone.naturalWidth !== 0) {
    ctx.drawImage(images.drone, e.x, e.y, e.width, e.height);
  } else {
    ctx.fillStyle = 'red';
    ctx.font = 'bold 20px Arial';
    ctx.fillText("X", e.x + e.width / 2 - 10, e.y + e.height / 2 + 6);
  }
}

function drawBoss() {
  if (images.bomber.complete && images.bomber.naturalWidth !== 0) {
    ctx.drawImage(images.bomber, boss.x, boss.y, boss.width, boss.height);
  } else {
    ctx.fillStyle = 'purple';
    ctx.font = 'bold 20px Arial';
    ctx.fillText("XX", boss.x + boss.width / 2 - 20, boss.y + boss.height / 2 + 6);
  }
}

function drawBullet(b) {
  if (images.bullet.complete && images.bullet.naturalWidth !== 0) {
    ctx.save();
    ctx.globalAlpha = 0.9;
    ctx.filter = b.isEnemy ? 'hue-rotate(0deg)' : 'hue-rotate(180deg)';
    ctx.drawImage(images.bullet, b.x, b.y, b.width, b.height);
    ctx.restore();
  } else {
    ctx.fillStyle = b.isEnemy ? 'orange' : 'cyan';
    ctx.fillRect(b.x, b.y, b.width, b.height);
  }
}

function drawShield() {
  if (images.shield.complete && images.shield.naturalWidth !== 0) {
    ctx.globalAlpha = 0.6;
    ctx.drawImage(images.shield, player.x - 10, player.y - 10, player.width + 20, player.height + 20);
    ctx.globalAlpha = 1.0;
  } else {
    ctx.strokeStyle = 'cyan';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(player.x + player.width / 2, player.y + player.height / 2, 50, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawBombEffect() {
  if (images.explosion.complete && images.explosion.naturalWidth !== 0) {
    ctx.globalAlpha = 0.5;
    for (let i = 0; i < 3; i++) {
      const x = canvas.width / 2 - 50 + i * 50;
      ctx.drawImage(images.explosion, x, canvas.height / 2 - 50, 100, 100);
    }
    ctx.globalAlpha = 1.0;
  } else {
    ctx.fillStyle = 'rgba(255, 165, 0, 0.5)';
    ctx.fillRect(0, canvas.height / 2 - 100, canvas.width, 200);
  }
}

function drawSofunkMessage() {
  ctx.save();
  ctx.font = 'bold 24px Arial';
  ctx.fillStyle = 'rgba(255, 0, 0, 0.9)';
  ctx.textAlign = 'center';
  ctx.shadowColor = 'black';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetX = 2;
  ctx.shadowOffsetY = 2;
  ctx.fillText(currentSofunkMessage, canvas.width / 2, 50);
  ctx.restore();
}

function drawHUD() {
  ctx.fillStyle = isDayTime ? 'black' : 'white';
  ctx.font = 'bold 20px Arial';
  ctx.textAlign = 'left';
  ctx.fillText(`Score: ${score}`, 10, 30);
  ctx.fillText(`Leben: ${lives}`, 10, 60);
  ctx.fillText(`Bomben: ${bombs}`, 10, 90);
  ctx.fillText(`Zeit: ${isDayTime ? '☀️ TAG' : '🌙 NACHT'}`, 10, 120);

  if (shieldActive) {
    ctx.fillStyle = 'cyan';
    ctx.fillText(`🛡️ Schild aktiv! (${5 - shieldHits}/5)`, canvas.width - 250, 30);
  }
}

function checkCollision(a, b) {
  return a.x < b.x + b.width &&
         a.x + a.width > b.x &&
         a.y < b.y + b.height &&
         a.y + a.height > b.y;
}

function beendeSpiel() {
  gameRunning = false;
  sounds.musik.pause();
  sounds.gameover.play();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = 'white';
  ctx.font = 'bold 48px Arial';
  ctx.textAlign = 'center';
  ctx.fillText('SPIEL VORBEI!', canvas.width / 2, canvas.height / 2 - 50);
  ctx.font = 'bold 32px Arial';
  ctx.fillText(`Endstand: ${score}`, canvas.width / 2, canvas.height / 2 + 50);
  setTimeout(() => {
    startButton.style.display = 'block';
    pauseButton.style.display = 'block';
    quitButton.style.display = 'block';
  }, 2000);
}
