// DEFENDER GRENZLINIE - COMPLETE GAME
// Modern, Clean, Working Version

const GAME = {
  canvas: null,
  ctx: null,
  state: 'intro', // intro, playing, gameOver
  score: 0,
  level: 1,
  health: 100,
  enemies: [],
  bullets: [],
  keys: {},
  mouseX: 400,
  mouseY: 300
};

const PLAYER = {
  x: 400,
  y: 550,
  width: 50,
  height: 50,
  speed: 6,
  health: 100,
  fireRate: 150,
  lastShoot: 0
};

// IMAGE PRELOAD
const IMG = {
  player: new Image(),
  enemy: new Image(),
  bomber: new Image(),
  bg: new Image()
};

IMG.player.src = 'assets/images/player.png';
IMG.enemy.src = 'assets/images/enemy.png';
IMG.bomber.src = 'assets/images/bomber.png';
IMG.bg.src = 'assets/images/designer.png';

// INIT
function init() {
  GAME.canvas = document.getElementById('gameCanvas');
  GAME.ctx = GAME.canvas.getContext('2d');
  
  PLAYER.x = GAME.canvas.width / 2;
  PLAYER.y = GAME.canvas.height - 60;
  
  document.addEventListener('keydown', handleKeyDown);
  document.addEventListener('keyup', handleKeyUp);
  document.addEventListener('mousemove', handleMouseMove);
  GAME.canvas.addEventListener('click', handleCanvasClick);
  GAME.canvas.addEventListener('touchstart', handleCanvasClick);
  
  drawIntro();
  
  setInterval(() => {
    if (GAME.state === 'playing') {
      requestAnimationFrame(update);
    }
  }, 16);
}

function handleKeyDown(e) {
  GAME.keys[e.key.toLowerCase()] = true;
  
  if (e.key === 'Enter' && GAME.state === 'intro') {
    startGame();
  }
  if (e.key === ' ' && GAME.state === 'playing') {
    shoot();
  }
}

function handleKeyUp(e) {
  GAME.keys[e.key.toLowerCase()] = false;
}

function handleMouseMove(e) {
  const rect = GAME.canvas.getBoundingClientRect();
  GAME.mouseX = e.clientX - rect.left;
  GAME.mouseY = e.clientY - rect.top;
}

function handleCanvasClick() {
  if (GAME.state === 'intro') {
    startGame();
  }
  if (GAME.state === 'playing') {
    shoot();
  }
}

// INTRO
function drawIntro() {
  GAME.ctx.fillStyle = '#000';
  GAME.ctx.fillRect(0, 0, GAME.canvas.width, GAME.canvas.height);
  
  // Hintergrundbild falls geladen
  if (IMG.bg.complete && IMG.bg.naturalHeight > 0) {
    GAME.ctx.drawImage(IMG.bg, 0, 0, GAME.canvas.width, GAME.canvas.height);
    GAME.ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
    GAME.ctx.fillRect(0, 0, GAME.canvas.width, GAME.canvas.height);
  }
  
  GAME.ctx.fillStyle = '#0f0';
  GAME.ctx.font = 'bold 48px Arial';
  GAME.ctx.textAlign = 'center';
  GAME.ctx.shadowColor = '#0f0';
  GAME.ctx.shadowBlur = 20;
  
  const text = 'DEFENDER GRENZLINIE';
  GAME.ctx.fillText(text, GAME.canvas.width / 2, 100);
  
  GAME.ctx.font = '18px Arial';
  GAME.ctx.shadowBlur = 10;
  GAME.ctx.fillStyle = '#0f0';
  
  const lines = [
    'EU Military Defense Drone',
    'Protect the Eastern Border',
    '',
    'Controls: Arrow Keys / WASD to Move',
    'SPACE or CLICK to Shoot',
    '',
    'PRESS ENTER or CLICK TO START'
  ];
  
  let y = 200;
  lines.forEach(line => {
    GAME.ctx.fillText(line, GAME.canvas.width / 2, y);
    y += 35;
  });
  
  // Pulsing text
  const pulse = Math.sin(Date.now() / 300) * 0.5 + 0.5;
  GAME.ctx.globalAlpha = pulse;
  GAME.ctx.fillText('⬇ CLICK OR PRESS ENTER ⬇', GAME.canvas.width / 2, GAME.canvas.height - 50);
  GAME.ctx.globalAlpha = 1;
  
  GAME.ctx.shadowBlur = 0;
}

// START GAME
function startGame() {
  GAME.state = 'playing';
  GAME.score = 0;
  GAME.level = 1;
  GAME.health = 100;
  GAME.enemies = [];
  GAME.bullets = [];
  PLAYER.health = 100;
  PLAYER.x = GAME.canvas.width / 2;
  PLAYER.y = GAME.canvas.height - 60;
  
  spawnEnemy();
  update();
}

// UPDATE
function update() {
  if (GAME.state !== 'playing') return;
  
  // Clear
  GAME.ctx.fillStyle = '#000';
  GAME.ctx.fillRect(0, 0, GAME.canvas.width, GAME.canvas.height);
  
  // Background
  if (IMG.bg.complete && IMG.bg.naturalHeight > 0) {
    GAME.ctx.drawImage(IMG.bg, 0, 0, GAME.canvas.width, GAME.canvas.height);
  }
  GAME.ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
  GAME.ctx.fillRect(0, 0, GAME.canvas.width, GAME.canvas.height);
  
  // Grid effect
  GAME.ctx.strokeStyle = 'rgba(0, 255, 0, 0.1)';
  GAME.ctx.lineWidth = 1;
  for (let i = 0; i < GAME.canvas.width; i += 50) {
    GAME.ctx.beginPath();
    GAME.ctx.moveTo(i, 0);
    GAME.ctx.lineTo(i, GAME.canvas.height);
    GAME.ctx.stroke();
  }
  
  // Update player
  updatePlayer();
  
  // Update bullets
  updateBullets();
  
  // Update enemies
  updateEnemies();
  
  // Spawn
  if (Math.random() < 0.02 + GAME.level * 0.005) {
    spawnEnemy();
  }
  
  // Draw all
  drawEnemies();
  drawBullets();
  drawPlayer();
  drawUI();
  
  // Check game over
  if (PLAYER.health <= 0) {
    GAME.state = 'gameOver';
    drawGameOver();
    return;
  }
  
  requestAnimationFrame(update);
}

function updatePlayer() {
  if (GAME.keys['arrowleft'] || GAME.keys['a']) PLAYER.x -= PLAYER.speed;
  if (GAME.keys['arrowright'] || GAME.keys['d']) PLAYER.x += PLAYER.speed;
  if (GAME.keys['arrowup'] || GAME.keys['w']) PLAYER.y -= PLAYER.speed;
  if (GAME.keys['arrowdown'] || GAME.keys['s']) PLAYER.y += PLAYER.speed;
  
  if (PLAYER.x < 30) PLAYER.x = 30;
  if (PLAYER.x > GAME.canvas.width - 30) PLAYER.x = GAME.canvas.width - 30;
  if (PLAYER.y < 30) PLAYER.y = 30;
  if (PLAYER.y > GAME.canvas.height - 30) PLAYER.y = GAME.canvas.height - 30;
}

function updateBullets() {
  for (let i = GAME.bullets.length - 1; i >= 0; i--) {
    GAME.bullets[i].y -= 8;
    if (GAME.bullets[i].y < 0) {
      GAME.bullets.splice(i, 1);
    }
  }
}

function updateEnemies() {
  for (let i = GAME.enemies.length - 1; i >= 0; i--) {
    const e = GAME.enemies[i];
    e.y += e.speed;
    
    if (e.y > GAME.canvas.height) {
      GAME.enemies.splice(i, 1);
      PLAYER.health -= 20;
      continue;
    }
    
    // Collision
    for (let j = GAME.bullets.length - 1; j >= 0; j--) {
      const b = GAME.bullets[j];
      const dx = e.x - b.x;
      const dy = e.y - b.y;
      const dist = Math.sqrt(dx*dx + dy*dy);
      
      if (dist < 30) {
        e.health -= 50;
        GAME.bullets.splice(j, 1);
        
        if (e.health <= 0) {
          GAME.enemies.splice(i, 1);
          GAME.score += (e.type === 'bomber' ? 100 : 50);
          if (GAME.score % 500 === 0) GAME.level++;
        }
        break;
      }
    }
  }
}

function shoot() {
  GAME.bullets.push({
    x: PLAYER.x,
    y: PLAYER.y - 25
  });
}

function spawnEnemy() {
  const isBomber = Math.random() > 0.8;
  GAME.enemies.push({
    x: Math.random() * (GAME.canvas.width - 60) + 30,
    y: -30,
    speed: 2 + GAME.level * 0.3,
    health: isBomber ? 200 : 100,
    type: isBomber ? 'bomber' : 'fighter'
  });
}

// DRAW
function drawPlayer() {
  if (IMG.player.complete && IMG.player.naturalHeight > 0) {
    GAME.ctx.drawImage(IMG.player, PLAYER.x - 25, PLAYER.y - 25, 50, 50);
  } else {
    GAME.ctx.fillStyle = '#0f0';
    GAME.ctx.beginPath();
    GAME.ctx.arc(PLAYER.x, PLAYER.y, 25, 0, Math.PI * 2);
    GAME.ctx.fill();
  }
}

function drawEnemies() {
  GAME.enemies.forEach(e => {
    if (e.type === 'bomber' && IMG.bomber.complete && IMG.bomber.naturalHeight > 0) {
      GAME.ctx.drawImage(IMG.bomber, e.x - 30, e.y - 20, 60, 40);
    } else if (IMG.enemy.complete && IMG.enemy.naturalHeight > 0) {
      GAME.ctx.drawImage(IMG.enemy, e.x - 25, e.y - 20, 50, 40);
    } else {
      GAME.ctx.fillStyle = e.type === 'bomber' ? '#a00' : '#f00';
      GAME.ctx.fillRect(e.x - 20, e.y - 15, 40, 30);
    }
    
    // Health bar
    GAME.ctx.fillStyle = '#333';
    GAME.ctx.fillRect(e.x - 20, e.y - 30, 40, 4);
    GAME.ctx.fillStyle = '#0f0';
    GAME.ctx.fillRect(e.x - 20, e.y - 30, 40 * (e.health / (e.type === 'bomber' ? 200 : 100)), 4);
  });
}

function drawBullets() {
  GAME.ctx.fillStyle = '#ff0';
  GAME.bullets.forEach(b => {
    GAME.ctx.fillRect(b.x - 2, b.y - 5, 4, 10);
    GAME.ctx.shadowColor = '#ff0';
    GAME.ctx.shadowBlur = 5;
  });
  GAME.ctx.shadowBlur = 0;
}

function drawUI() {
  GAME.ctx.fillStyle = '#0f0';
  GAME.ctx.font = 'bold 20px Arial';
  GAME.ctx.textAlign = 'left';
  GAME.ctx.shadowColor = '#0f0';
  GAME.ctx.shadowBlur = 10;
  
  GAME.ctx.fillText('Score: ' + GAME.score, 20, 30);
  GAME.ctx.fillText('Level: ' + GAME.level, 20, 60);
  GAME.ctx.fillText('Health: ' + PLAYER.health, 20, 90);
  GAME.ctx.fillText('Enemies: ' + GAME.enemies.length, 20, 120);
  
  GAME.ctx.shadowBlur = 0;
  
  // Health bar
  GAME.ctx.fillStyle = '#333';
  GAME.ctx.fillRect(20, 140, 200, 20);
  GAME.ctx.fillStyle = PLAYER.health > 50 ? '#0f0' : PLAYER.health > 25 ? '#ff0' : '#f00';
  GAME.ctx.fillRect(20, 140, 200 * (PLAYER.health / 100), 20);
  GAME.ctx.strokeStyle = '#0f0';
  GAME.ctx.lineWidth = 2;
  GAME.ctx.strokeRect(20, 140, 200, 20);
}

function drawGameOver() {
  GAME.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
  GAME.ctx.fillRect(0, 0, GAME.canvas.width, GAME.canvas.height);
  
  GAME.ctx.fillStyle = '#f00';
  GAME.ctx.font = 'bold 48px Arial';
  GAME.ctx.textAlign = 'center';
  GAME.ctx.fillText('MISSION FAILED', GAME.canvas.width / 2, GAME.canvas.height / 2 - 50);
  
  GAME.ctx.fillStyle = '#0f0';
  GAME.ctx.font = '24px Arial';
  GAME.ctx.fillText('Final Score: ' + GAME.score, GAME.canvas.width / 2, GAME.canvas.height / 2 + 50);
  GAME.ctx.fillText('Press ENTER to restart', GAME.canvas.width / 2, GAME.canvas.height / 2 + 100);
}

// START
document.addEventListener('DOMContentLoaded', init);
window.addEventListener('load', init);
