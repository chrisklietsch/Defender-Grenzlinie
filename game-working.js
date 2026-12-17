// DEFENDER GRENZLINIE - WORKING VERSION
let canvas, ctx;
let keys = {};
let mouseX = 400, mouseY = 300;

// IMAGE OBJECTS
const images = {
  player: new Image(),
  enemy: new Image(),
  bomber: new Image()
};

images.player.src = 'assets/images/player.png';
images.enemy.src = 'assets/images/enemy.png';
images.bomber.src = 'assets/images/bomber.png';

// GAME STATE
const gameState = {
  isRunning: false,
  isPaused: false,
  score: 0,
  level: 1,
  health: 100
};

const player = {
  x: 400,
  y: 550,
  width: 40,
  height: 40,
  speed: 5,
  health: 100,
  maxHealth: 100
};

let enemies = [];
let bullets = [];
let spawnCounter = 0;

// ===== INITIALIZATION =====
function init() {
  canvas = document.getElementById('gameCanvas');
  if (!canvas) {
    console.error('Canvas not found!');
    return;
  }
  ctx = canvas.getContext('2d');
  
  player.x = canvas.width / 2;
  player.y = canvas.height - 60;
  
  showIntro();
  setupEventListeners();
}

function setupEventListeners() {
  document.addEventListener('keydown', (e) => {
    keys[e.key.toLowerCase()] = true;
    
    if (e.key === 'Enter' && !gameState.isRunning) {
      startGame();
    }
    if (e.key === ' ' && gameState.isRunning) {
      playerShoot();
    }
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
    if (!gameState.isRunning) {
      startGame();
    }
  });
  
  canvas.addEventListener('touchstart', () => {
    if (!gameState.isRunning) {
      startGame();
    }
  });
}

// ===== INTRO SCREEN =====
function showIntro() {
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  
  ctx.fillStyle = '#0f0';
  ctx.font = 'bold 48px Arial';
  ctx.textAlign = 'center';
  ctx.fillText('DEFENDER GRENZLINIE', canvas.width / 2, 100);
  
  ctx.font = '20px Arial';
  const text = [
    'EU Military Defense Drone',
    'Mission: Protect the Eastern Border',
    '',
    'Controls:',
    'ARROW KEYS / WASD - Move',
    'SPACE / Click - Shoot',
    'ENTER or CLICK to START'
  ];
  
  let y = 200;
  text.forEach(line => {
    ctx.fillText(line, canvas.width / 2, y);
    y += 40;
  });
}

// ===== GAME START =====
function startGame() {
  console.log('Game started!');
  gameState.isRunning = true;
  gameState.score = 0;
  gameState.level = 1;
  gameState.health = 100;
  enemies = [];
  bullets = [];
  player.health = player.maxHealth;
  
  gameLoop();
}

// ===== DRAWING FUNCTIONS =====
function drawBackground() {
  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0, '#1a1a2e');
  grad.addColorStop(1, '#0f0f1e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  
  // Grid effect
  ctx.strokeStyle = 'rgba(0, 255, 0, 0.1)';
  ctx.lineWidth = 1;
  for (let i = 0; i < canvas.width; i += 50) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, canvas.height);
    ctx.stroke();
  }
  for (let i = 0; i < canvas.height; i += 50) {
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(canvas.width, i);
    ctx.stroke();
  }
}

function drawPlayer() {
  if (images.player.complete && images.player.naturalHeight > 0) {
    ctx.drawImage(images.player, player.x - 20, player.y - 20, 40, 40);
  } else {
    ctx.fillStyle = '#0f0';
    ctx.beginPath();
    ctx.arc(player.x, player.y, 20, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawEnemy(enemy) {
  if (images.enemy.complete && images.enemy.naturalHeight > 0) {
    ctx.drawImage(images.enemy, enemy.x - 20, enemy.y - 15, 40, 30);
  } else {
    ctx.fillStyle = '#f00';
    ctx.fillRect(enemy.x - 15, enemy.y - 10, 30, 20);
  }
  
  // Health bar
  ctx.fillStyle = '#333';
  ctx.fillRect(enemy.x - 15, enemy.y - 25, 30, 3);
  ctx.fillStyle = '#0f0';
  ctx.fillRect(enemy.x - 15, enemy.y - 25, 30 * (enemy.health / 100), 3);
}

function drawBullets() {
  ctx.fillStyle = '#ff0';
  bullets.forEach(b => {
    ctx.fillRect(b.x - 2, b.y - 5, 4, 10);
  });
}

function drawUI() {
  ctx.fillStyle = '#0f0';
  ctx.font = '16px Arial';
  ctx.textAlign = 'left';
  ctx.fillText('Score: ' + gameState.score, 10, 20);
  ctx.fillText('Level: ' + gameState.level, 10, 45);
  ctx.fillText('Health: ' + player.health, 10, 70);
  ctx.fillText('Enemies: ' + enemies.length, 10, 95);
}

// ===== UPDATE FUNCTIONS =====
function updatePlayer() {
  if (keys['arrowleft'] || keys['a']) player.x -= player.speed;
  if (keys['arrowright'] || keys['d']) player.x += player.speed;
  if (keys['arrowup'] || keys['w']) player.y -= player.speed;
  if (keys['arrowdown'] || keys['s']) player.y += player.speed;
  
  // Bounds
  if (player.x < 20) player.x = 20;
  if (player.x > canvas.width - 20) player.x = canvas.width - 20;
  if (player.y < 20) player.y = 20;
  if (player.y > canvas.height - 20) player.y = canvas.height - 20;
}

function updateBullets() {
  for (let i = bullets.length - 1; i >= 0; i--) {
    bullets[i].y -= 7;
    if (bullets[i].y < 0) {
      bullets.splice(i, 1);
    }
  }
}

function updateEnemies() {
  for (let i = enemies.length - 1; i >= 0; i--) {
    const e = enemies[i];
    e.y += e.speed;
    
    // Remove off-screen
    if (e.y > canvas.height) {
      enemies.splice(i, 1);
      player.health -= 10;
      continue;
    }
    
    // Check collision with bullets
    for (let j = bullets.length - 1; j >= 0; j--) {
      const b = bullets[j];
      const dx = e.x - b.x;
      const dy = e.y - b.y;
      const dist = Math.sqrt(dx*dx + dy*dy);
      
      if (dist < 25) {
        e.health -= 50;
        bullets.splice(j, 1);
        gameState.score += 10;
        
        if (e.health <= 0) {
          enemies.splice(i, 1);
          gameState.score += 90;
        }
        break;
      }
    }
  }
}

function playerShoot() {
  bullets.push({
    x: player.x,
    y: player.y - 20
  });
}

function spawnEnemy() {
  const isBomber = Math.random() > 0.7;
  enemies.push({
    x: Math.random() * (canvas.width - 40) + 20,
    y: -20,
    speed: 2 + gameState.level * 0.5,
    health: 100,
    type: isBomber ? 'bomber' : 'fighter'
  });
}

// ===== MAIN LOOP =====
function gameLoop() {
  if (!gameState.isRunning) return;
  
  // Update
  updatePlayer();
  updateBullets();
  updateEnemies();
  
  // Spawn
  spawnCounter++;
  if (spawnCounter > 60 - gameState.level * 5) {
    spawnEnemy();
    spawnCounter = 0;
  }
  
  // Level up
  if (gameState.score > 0 && gameState.score % 500 === 0) {
    gameState.level++;
  }
  
  // Game over
  if (player.health <= 0) {
    gameState.isRunning = false;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#f00';
    ctx.font = 'bold 48px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('MISSION FAILED', canvas.width / 2, canvas.height / 2 - 50);
    ctx.fillStyle = '#0f0';
    ctx.font = '24px Arial';
    ctx.fillText('Final Score: ' + gameState.score, canvas.width / 2, canvas.height / 2 + 50);
    ctx.fillText('Press ENTER to restart', canvas.width / 2, canvas.height / 2 + 100);
    return;
  }
  
  // Render
  drawBackground();
  enemies.forEach(drawEnemy);
  drawBullets();
  drawPlayer();
  drawUI();
  
  requestAnimationFrame(gameLoop);
}

// ===== START =====
document.addEventListener('DOMContentLoaded', init);
window.addEventListener('load', init);
