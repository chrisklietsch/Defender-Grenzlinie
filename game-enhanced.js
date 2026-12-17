// =====================================================
// DEFENDER: GRENZLINIE - Enhanced Game Engine
// =====================================================

// Canvas & Context - Diese werden in init() gesetzt!
let canvas = null;
let ctx = null;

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
  enemiesDefeated: 0,
  musicGenre: 'synthwave',
  mobileControlsEnabled: true,
  mobileControlsPosition: 'right', // 'left' or 'right'
  fullscreen: false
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

  // Load Sounds
  loadSounds();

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
  if (!canvas) {
    canvas = document.getElementById('gameCanvas');
    if (!canvas) return; // Canvas noch nicht vorhanden
    ctx = canvas.getContext('2d');
    if (!ctx) return;
  }
  
  // Canvas-Größe ist bereits in HTML definiert (800x600)
  // Wir ändern sie nicht!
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
  drone: 'assets/images/enemy.png',
  bomber: 'assets/images/bomber.png',
  bullet: 'assets/images/bullet.png',
  shield: 'assets/images/schild_glow.png',
  explosion: 'assets/images/explosion.png',
  bomb: 'assets/images/bomb_effect.png',
  background: 'assets/images/background.png'
};

const images = {};

function loadImages() {
  let loaded = 0;
  const total = Object.keys(imageSources).length;

  for (let key in imageSources) {
    images[key] = new Image();
    images[key].onload = () => {
      loaded++;
      console.log(`Image loaded: ${key} (${loaded}/${total})`);
    };
    images[key].onerror = () => {
      loaded++;
      console.warn(`Image ${key} failed to load from ${imageSources[key]}`);
    };
    images[key].src = imageSources[key];
  }
}

// =====================================================
// SOUND LOADING WITH MUSIC GENRES
// =====================================================

// Music tracks by genre - various online sources
// Online-Musik: SoundHelix stellt seine Tracks frei zur Verwendung bereit und erlaubt Hotlinking.
// Pro Genre eine Playlist; bei Ladefehler oder Trackende wird automatisch weitergeschaltet,
// die lokale Datei ist immer der letzte Rückfall (z.B. offline).
const SH = n => `https://www.soundhelix.com/examples/mp3/SoundHelix-Song-${n}.mp3`;
const LOCAL_MUSIC = 'assets/sounds/musik.mp3';

const musicGenres = {
  synthwave: {
    name: 'Synthwave (Neon Vibes)',
    tracks: [SH(1), SH(8), SH(11), SH(16)]
  },
  electronic: {
    name: 'Electronic (High Energy)',
    tracks: [SH(4), SH(5), SH(9), SH(13)]
  },
  darksynth: {
    name: 'Dark Synth (Cinematic)',
    tracks: [SH(6), SH(12), SH(14), SH(17)]
  },
  ambient: {
    name: 'Ambient (Chill)',
    tracks: [SH(2), SH(3), SH(10), SH(15)]
  },
  industrial: {
    name: 'Industrial (Aggressive)',
    tracks: [SH(7), SH(9), SH(13), SH(6)]
  }
};

// Soundeffekte liegen lokal bei – kein Netz nötig
const soundEffectSources = {
  shoot: 'assets/sounds/shoot.wav',
  hit: 'assets/sounds/hit.wav',
  powerup: 'assets/sounds/powerup.wav',
  start: 'assets/sounds/start.wav',
  gameover: 'assets/sounds/gameover.wav'
};

// Aktuelle Playlist (gemischt) und Position
const musicQueue = { tracks: [], index: 0 };

function buildMusicQueue() {
  const genre = gameState.musicGenre || 'synthwave';
  const genreData = musicGenres[genre] || musicGenres.synthwave;
  const shuffled = [...genreData.tracks].sort(() => Math.random() - 0.5);
  musicQueue.tracks = [...shuffled, LOCAL_MUSIC];
  musicQueue.index = 0;
}

function currentMusicTrack() {
  return musicQueue.tracks[musicQueue.index] || LOCAL_MUSIC;
}

// Nächsten Track laden; wiederholt die Online-Playlist, Lokaldatei nur wenn alles andere scheitert
function advanceMusic(reason) {
  const music = sounds.musik;
  if (!music) return;
  const onlineCount = musicQueue.tracks.length - 1;

  if (reason === 'error') {
    console.warn(`Musik-Track nicht ladbar: ${music.src} – nächster Track`);
    musicQueue.index += 1;
  } else {
    // Trackende: Online-Playlist zyklisch weiterdrehen
    musicQueue.index = onlineCount > 0 ? (musicQueue.index + 1) % onlineCount : 0;
  }
  if (musicQueue.index >= musicQueue.tracks.length) musicQueue.index = musicQueue.tracks.length - 1;

  music.src = currentMusicTrack();
  music.load();
  if (gameState.running && !gameState.paused) music.play().catch(() => {});
}

function loadSounds() {
  const keepPlaying = sounds.musik && !sounds.musik.paused;
  if (sounds.musik) {
    sounds.musik.pause();
    sounds.musik.onerror = null;
    sounds.musik.onended = null;
  }

  // Hinweis: KEIN crossOrigin="anonymous" – damit verlangt der Browser CORS-Header,
  // die die Musik-Server nicht liefern. Ohne das Attribut spielt <audio> fremde URLs problemlos.
  buildMusicQueue();
  const music = new Audio();
  music.preload = 'auto';
  music.volume = gameState.volume;
  music.defaultPlaybackRate = 1.1;
  music.playbackRate = 1.1;
  music.onerror = () => advanceMusic('error');
  music.onended = () => advanceMusic('ended');
  music.src = currentMusicTrack();
  sounds.musik = music;
  if (keepPlaying && gameState.running && !gameState.paused) music.play().catch(() => {});

  for (const key in soundEffectSources) {
    if (sounds[key]) continue;
    const sfx = new Audio(soundEffectSources[key]);
    sfx.preload = 'auto';
    sfx.volume = gameState.volume;
    sfx.onerror = () => console.warn(`Sound ${key} konnte nicht geladen werden`);
    sounds[key] = sfx;
  }

  console.log(`Sounds initialisiert – Genre: ${gameState.musicGenre}, Track: ${music.src}`);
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
    if (e.key === 'f' || e.key === 'F') toggleFullscreen();
    if (e.key === 'Escape') {
      // Im Vollbild verlässt ESC zuerst nur den Vollbildmodus
      if (gameState.running && gameState.fullscreen) toggleFullscreen();
      else showMenu();
    }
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
  // Mobile D-Pad Buttons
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

  // Touch-Pad: Richtungstasten halten = Taste gedrückt (Touch + Maus, inkl. Abbruch/Rausrutschen)
  const bindHoldButton = (id, keyNames) => {
    const btn = document.getElementById(id);
    if (!btn) return;
    const set = val => keyNames.forEach(k => { keys[k] = val; });
    const press = e => { e.preventDefault(); e.stopPropagation(); set(true); };
    const release = e => { if (e.cancelable) e.preventDefault(); set(false); };
    btn.addEventListener('touchstart', press, { passive: false });
    btn.addEventListener('touchend', release);
    btn.addEventListener('touchcancel', release);
    btn.addEventListener('mousedown', press);
    btn.addEventListener('mouseup', release);
    btn.addEventListener('mouseleave', release);
    // Klick auf Richtungstaste darf nicht als Schuss (document-click) durchgehen
    btn.addEventListener('click', e => e.stopPropagation());
  };
  bindHoldButton('upBtn', ['arrowup', 'w']);
  bindHoldButton('downBtn', ['arrowdown', 's']);
  bindHoldButton('leftBtn', ['arrowleft', 'a']);
  bindHoldButton('rightBtn', ['arrowright', 'd']);

  // Touch-Pad: Aktionstasten (einmal auslösen)
  const bindTapButton = (id, action) => {
    const btn = document.getElementById(id);
    if (!btn) return;
    btn.addEventListener('touchstart', e => { e.preventDefault(); e.stopPropagation(); action(); }, { passive: false });
    btn.addEventListener('click', e => { e.stopPropagation(); action(); });
  };
  bindTapButton('fireBtn', handleFire);
  bindTapButton('bombBtn', handleBomb);
  bindTapButton('pauseBtn', togglePause);

  // Mobile Fullscreen Button
  const touchFullscreenBtn = document.getElementById('touchFullscreenBtn');
  if (touchFullscreenBtn) {
    touchFullscreenBtn.addEventListener('touchstart', e => {
      e.preventDefault();
      e.stopPropagation();
      toggleFullscreen();
    });
    touchFullscreenBtn.addEventListener('click', e => {
      e.stopPropagation();
      toggleFullscreen();
    });
  }

  // MENU FLOW: Intro → Settings → Briefing → Controls → Game
  
  // INTRO: Click anywhere to continue to Settings
  const introScreen = document.getElementById('introScreen');
  if (introScreen) {
    // Download-Links im Intro nicht als "Weiter" werten
    const notOnDownload = handler => e => { if (!e.target.closest('.intro-downloads')) handler(e); };
    introScreen.addEventListener('click', notOnDownload(showSettings));
    introScreen.addEventListener('touchend', notOnDownload(showSettings));

    // Download-Leiste nur in der Web-Version (EXE/APK laden nicht per http/https)
    const isApp = !/^https?:$/.test(location.protocol) || location.hostname === 'appassets.androidplatform.net';
    if (isApp) document.body.classList.add('is-app');
    
    // Also allow ENTER to continue
    document.addEventListener('keydown', e => {
      if (e.key === 'Enter' && introScreen.style.display !== 'none' && !gameState.running) {
        showSettings();
      }
    });
  }

  // SETTINGS: Confirm Settings button
  const confirmSettingsButton = document.getElementById('confirmSettingsButton');
  if (confirmSettingsButton) {
    confirmSettingsButton.addEventListener('click', () => gameState.running ? closeSettings() : showBriefing());
  }

  // SETTINGS: Back button
  const backFromSettingsButton = document.getElementById('backFromSettingsButton');
  if (backFromSettingsButton) {
    backFromSettingsButton.addEventListener('click', () => gameState.running ? closeSettings() : showMenu());
  }

  // BRIEFING: Continue button
  const continueButton = document.getElementById('continueButton');
  if (continueButton) {
    continueButton.addEventListener('click', showControls);
  }

  // BRIEFING: Back button
  const backToBriefingButton = document.getElementById('backToBriefingButton');
  if (backToBriefingButton) {
    backToBriefingButton.addEventListener('click', showSettings);
  }

  // CONTROLS: Start Game button
  const startGameButton = document.getElementById('startGameButton');
  if (startGameButton) {
    startGameButton.addEventListener('click', startGame);
  }

  // CONTROLS: Back button
  const backFromControlsButton = document.getElementById('backFromControlsButton');
  if (backFromControlsButton) {
    backFromControlsButton.addEventListener('click', showBriefing);
  }

  // PAUSE BUTTONS
  const pauseButton = document.getElementById('pauseButton');
  if (pauseButton) {
    pauseButton.addEventListener('click', togglePause);
  }

  const resumeButton = document.getElementById('resumeButton');
  if (resumeButton) {
    resumeButton.addEventListener('click', togglePause);
  }

  const pauseQuitButton = document.getElementById('pauseQuitButton');
  if (pauseQuitButton) {
    pauseQuitButton.addEventListener('click', () => {
      gameState.running = false;
      showMenu();
    });
  }

  const pauseSettingsButton = document.getElementById('pauseSettingsButton');
  if (pauseSettingsButton) {
    pauseSettingsButton.addEventListener('click', () => {
      gameState.paused = true;
      const pauseScreen = document.getElementById('pauseScreen');
      if (pauseScreen) pauseScreen.style.display = 'none';
      showSettings();
    });
  }

  // GAME BUTTONS
  const quitButton = document.getElementById('quitButton');
  if (quitButton) {
    quitButton.addEventListener('click', () => {
      gameState.running = false;
      showMenu();
    });
  }

  // FULLSCREEN BUTTONS (Rahmen + Overlay im Vollbild)
  const fullscreenButton = document.getElementById('fullscreenButton');
  if (fullscreenButton) {
    fullscreenButton.addEventListener('click', e => { e.stopPropagation(); toggleFullscreen(); });
  }
  const exitFullscreenBtn = document.getElementById('exitFullscreenBtn');
  if (exitFullscreenBtn) {
    exitFullscreenBtn.addEventListener('click', e => { e.stopPropagation(); toggleFullscreen(); });
    exitFullscreenBtn.addEventListener('touchstart', e => { e.preventDefault(); e.stopPropagation(); toggleFullscreen(); });
  }

  const settingsButton = document.getElementById('settingsButton');
  if (settingsButton) {
    settingsButton.addEventListener('click', () => {
      gameState.paused = true;
      if (sounds.musik) sounds.musik.pause();
      showSettings();
    });
  }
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
  // Difficulty Buttons - Use data-difficulty attribute
  document.querySelectorAll('[data-difficulty]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-difficulty]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      gameState.difficulty = btn.dataset.difficulty;
    });
  });

  // Vision Mode Buttons
  document.querySelectorAll('[data-vision]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-vision]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      gameState.timeOfDay = btn.dataset.vision;
    });
  });

  // Music Genre Selection
  document.querySelectorAll('input[name="musicGenre"]').forEach(radio => {
    radio.addEventListener('change', e => {
      gameState.musicGenre = e.target.value;
      console.log(`Music genre changed to: ${gameState.musicGenre}`);
      // Reload sounds with new music genre
      loadSounds();
    });
  });

  // Mobile Controls Toggle
  const mobileControlsToggle = document.getElementById('mobileControlsToggle');
  if (mobileControlsToggle) {
    mobileControlsToggle.checked = gameState.mobileControlsEnabled;
    mobileControlsToggle.addEventListener('change', e => {
      gameState.mobileControlsEnabled = e.target.checked;
      updateTouchControlsVisibility();
    });
  }

  // Mobile Controls Position
  const mobileControlsPosition = document.getElementById('mobileControlsPosition');
  if (mobileControlsPosition) {
    mobileControlsPosition.value = gameState.mobileControlsPosition || 'right';
    mobileControlsPosition.addEventListener('change', e => {
      gameState.mobileControlsPosition = e.target.value;
      updateTouchControlsPosition();
    });
  }

  // Volume Slider
  const volumeSlider = document.getElementById('volumeSlider');
  if (volumeSlider) {
    volumeSlider.addEventListener('input', e => {
      gameState.volume = parseInt(e.target.value) / 100;
      const volumeValue = document.getElementById('volumeValue');
      if (volumeValue) volumeValue.textContent = e.target.value + '%';
      setAllVolume(gameState.volume);
    });
  }

  // Set initial active buttons - safe with optional chaining
  const normalDifficulty = document.querySelector('[data-difficulty="normal"]');
  if (normalDifficulty) normalDifficulty.classList.add('active');
  
  const mixedVision = document.querySelector('[data-vision="mixed"]');
  if (mixedVision) mixedVision.classList.add('active');

  // Set initial music genre
  const synthwaveRadio = document.querySelector('input[name="musicGenre"][value="synthwave"]');
  if (synthwaveRadio) synthwaveRadio.checked = true;
}

function setAllVolume(vol) {
  for (let key in sounds) {
    if (sounds[key]) sounds[key].volume = vol;
  }
}

function updateTouchControlsVisibility() {
  const touchControls = document.getElementById('touchControls');
  if (!touchControls) return;
  
  // Show touch controls only if game is running and enabled in settings
  if (gameState.running && gameState.mobileControlsEnabled) {
    touchControls.style.display = 'flex';
  } else {
    touchControls.style.display = 'none';
  }
}

function updateTouchControlsPosition() {
  const touchControls = document.getElementById('touchControls');
  const gamePlayArea = document.getElementById('gamePlayArea');
  if (!touchControls) return;
  
  const position = gameState.mobileControlsPosition || 'right';
  const cls = position === 'left' ? 'touch-controls-left' : 'touch-controls-right';
  
  // Die Flex-Richtung (links/rechts vom Canvas) wird am Play-Area-Container gesteuert
  [touchControls, gamePlayArea].forEach(el => {
    if (!el) return;
    el.classList.remove('touch-controls-left', 'touch-controls-right');
    el.classList.add(cls);
  });
}

// =====================================================
// MENU MANAGEMENT
// =====================================================

function showMenu() {
  hideAllPanels();
  const introScreen = document.getElementById('introScreen');
  if (introScreen) introScreen.style.display = 'flex';
  if (sounds.musik) sounds.musik.pause();
}

function showSettings() {
  hideAllPanels();
  const settingsScreen = document.getElementById('settingsScreen');
  if (settingsScreen) settingsScreen.style.display = 'flex';
}

function closeSettings() {
  const settingsScreen = document.getElementById('settingsScreen');
  if (settingsScreen) settingsScreen.style.display = 'none';
  if (gameState.running) {
    setGameChromeVisible(true);
    updateTouchControlsVisibility();
    updateTouchControlsPosition();
    // Spiel und Musik weiterlaufen lassen (Einstellungen wurden aus dem laufenden Spiel geöffnet)
    const wasPaused = gameState.paused;
    gameState.paused = false;
    if (sounds.musik) sounds.musik.play().catch(() => {});
    if (wasPaused) gameLoop();
  } else {
    showBriefing();
  }
}

// Header, Status-Anzeigen und Button-Leiste (Pause/Vollbild/Einstellungen/Beenden)
function setGameChromeVisible(visible) {
  const gamePlayArea = document.getElementById('gamePlayArea');
  if (gamePlayArea) {
    gamePlayArea.style.display = visible ? 'block' : 'none';
    gamePlayArea.classList.toggle('active', visible);
  }
  const gameContainer = document.getElementById('gameContainer');
  if (gameContainer) gameContainer.style.display = visible ? 'block' : 'none';
  const gameHeader = document.getElementById('gameHeader');
  if (gameHeader) gameHeader.style.display = visible ? 'flex' : 'none';
  const hud = document.getElementById('hud');
  if (hud) hud.style.display = visible ? 'grid' : 'none';
  const gameControls = document.getElementById('gameControls');
  if (gameControls) gameControls.style.display = visible ? 'block' : 'none';
}

function showBriefing() {
  hideAllPanels();
  const briefingScreen = document.getElementById('briefingScreen');
  if (briefingScreen) briefingScreen.style.display = 'flex';
}

function showControls() {
  hideAllPanels();
  const controlsScreen = document.getElementById('controlsScreen');
  if (controlsScreen) controlsScreen.style.display = 'flex';
}

function showHighscores() {
  showSettings();
}

function showAbout() {
  showSettings();
}

function showPause() {
  document.getElementById('pauseScreen').style.display = 'flex';
}

function showGameOver() {
  hideAllPanels();
  if (gameState.score > 0) {
    alert(`SPIEL VORBEI!\n\nScore: ${gameState.score}\nLevel: ${gameState.level}\nFeinde besiegt: ${gameState.enemiesDefeated}`);
  }
  showMenu();
}

function hideAllPanels() {
  const panelIds = ['introScreen', 'settingsScreen', 'briefingScreen', 'controlsScreen', 'pauseScreen'];
  panelIds.forEach(id => {
    const panel = document.getElementById(id);
    if (panel) panel.style.display = 'none';
  });
  
  // Hide game play area, header, HUD and button bar
  setGameChromeVisible(false);
  
  // Also hide touch controls
  const touchControls = document.getElementById('touchControls');
  if (touchControls) touchControls.style.display = 'none';

  // Leaving the game always leaves fullscreen too
  if (!gameState.running && gameState.fullscreen) setFullscreen(false);
}

function renderHighscores() {
  const list = document.getElementById('highscoresList');
  if (!list) return;
  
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

function updateHUD() {
  if (!gameState.running) return;
  
  const scoreDisplay = document.getElementById('scoreDisplay');
  if (scoreDisplay) scoreDisplay.textContent = gameState.score;
  
  const livesDisplay = document.getElementById('livesDisplay');
  if (livesDisplay) livesDisplay.textContent = gameState.lives;
  
  const levelDisplay = document.getElementById('levelDisplay');
  if (levelDisplay) levelDisplay.textContent = gameState.level;
  
  const bombsDisplay = document.getElementById('bombsDisplay');
  if (bombsDisplay && player) bombsDisplay.textContent = player.bombs;
}

// =====================================================
// GAME LOGIC
// =====================================================

function startGame() {
  gameState.score = 0;
  gameState.level = 1;
  gameState.time = 0;
  gameState.enemiesDefeated = 0;
  gameState.running = true;
  gameState.paused = false;

  hideAllPanels();
  
  setGameChromeVisible(true);

  // Show mobile touch controls if enabled
  updateTouchControlsVisibility();
  updateTouchControlsPosition();

  player = createPlayer();
  gameState.lives = player.health; // Set lives based on difficulty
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
  
  if (gameState.paused) {
    const pauseScreen = document.getElementById('pauseScreen');
    if (pauseScreen) pauseScreen.style.display = 'flex';
    
    const pauseScore = document.getElementById('pauseScore');
    if (pauseScore) pauseScore.textContent = gameState.score;
    
    const pauseLives = document.getElementById('pauseLives');
    if (pauseLives) pauseLives.textContent = player?.health || 0;
    
    const pauseBombs = document.getElementById('pauseBombs');
    if (pauseBombs) pauseBombs.textContent = player?.bombs || 0;
    
    if (sounds.musik) sounds.musik.pause();
  } else {
    const pauseScreen = document.getElementById('pauseScreen');
    if (pauseScreen) pauseScreen.style.display = 'none';
    if (sounds.musik) sounds.musik.play().catch(() => {});
    gameLoop();
  }
}

function toggleFullscreen() {
  if (!gameState.running) return;
  setFullscreen(!gameState.fullscreen);
}

// Layout-Vollbild (Rahmen weg, Canvas füllt Fenster) + echtes Browser-Vollbild (Fullscreen-API)
function setFullscreen(on) {
  gameState.fullscreen = on;
  
  const mainContainer = document.querySelector('.main-container');
  if (mainContainer) mainContainer.classList.toggle('game-fullscreen', on);

  const fullscreenText = document.querySelector('#fullscreenButton .btn-text');
  if (fullscreenText) fullscreenText.textContent = on ? 'VOLLBILD AUS' : 'VOLLBILD';
  const touchFullscreenBtn = document.getElementById('touchFullscreenBtn');
  if (touchFullscreenBtn) touchFullscreenBtn.textContent = on ? '🗗' : '⛶';

  const doc = document;
  const root = doc.documentElement;
  const isNative = !!(doc.fullscreenElement || doc.webkitFullscreenElement);
  try {
    if (on && !isNative) {
      const req = root.requestFullscreen || root.webkitRequestFullscreen;
      if (req) Promise.resolve(req.call(root)).catch(() => {});
    } else if (!on && isNative) {
      const exit = doc.exitFullscreen || doc.webkitExitFullscreen;
      if (exit) Promise.resolve(exit.call(doc)).catch(() => {});
    }
  } catch (_) { /* Fullscreen-API nicht verfügbar – Layout-Vollbild reicht */ }
  
  updateTouchControlsVisibility();
}

// Verlässt der Nutzer das Browser-Vollbild selbst (ESC/Zurück-Geste), Layout nachziehen
['fullscreenchange', 'webkitfullscreenchange'].forEach(evt => {
  document.addEventListener(evt, () => {
    const isNative = !!(document.fullscreenElement || document.webkitFullscreenElement);
    if (!isNative && gameState.fullscreen) setFullscreen(false);
  });
});

function handleFire() {
  if (!gameState.running || gameState.paused || !player) return;

  // Fire rate varies by difficulty
  const fireRateLimits = {
    'demo': 50,
    'easy': 100,
    'normal': 150,
    'hard': 150,
    'extreme': 150
  };
  
  const fireRateLimit = fireRateLimits[gameState.difficulty] || 150;
  const now = Date.now();
  if (now - lastFireTime < fireRateLimit) return;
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
  // Set health/lives based on difficulty
  let health = 3;
  let bombs = 1;
  let speed = 5;
  
  switch(gameState.difficulty) {
    case 'demo':
      health = 999; // Unlimited lives
      bombs = 10;
      speed = 6;
      break;
    case 'easy':
      health = 5;
      bombs = 5;
      speed = 5;
      break;
    case 'normal':
      health = 3;
      bombs = 3;
      speed = 5;
      break;
    case 'hard':
      health = 2;
      bombs = 2;
      speed = 6;
      break;
    case 'extreme':
      health = 1;
      bombs = 1;
      speed = 7;
      break;
  }
  
  return {
    x: 50,
    y: canvas.height / 2 - 40,
    width: 60,
    height: 60,
    speed: speed,
    health: health,
    bombs: bombs,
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
  
  const fireRates = {
    demo: 300,      // Enemies shoot rarely
    easy: 240,
    normal: 120,
    hard: 80,
    extreme: 40
  };

  return {
    x: canvas.width,
    y: Math.random() * (canvas.height - 60),
    width: 50,
    height: 50,
    speed: speeds[gameState.difficulty] || 3,
    health: 1,
    fireRate: fireRates[gameState.difficulty] || 120,
    fireTimer: 0
  };
}

function createBoss() {
  const fireRates = {
    demo: 200,
    easy: 150,
    normal: 100,
    hard: 60,
    extreme: 40
  };
  
  return {
    x: canvas.width,
    y: canvas.height / 2 - 50,
    width: 80,
    height: 80,
    speed: 2,
    health: 10,
    fireRate: fireRates[gameState.difficulty] || 60,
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

  // Spawn Enemies - Difficulty-based spawn rate
  const spawnRates = {
    'demo': 150, // Very slow
    'easy': 100,
    'normal': 80,
    'hard': 50,
    'extreme': 30
  };
  
  const spawnRate = spawnRates[gameState.difficulty] || 80;
  const adjustedSpawnRate = Math.max(20, spawnRate - gameState.level * 5);
  
  if (gameState.time % adjustedSpawnRate === 0) {
    const maxEnemies = gameState.difficulty === 'demo' ? 2 : (3 + gameState.level);
    if (enemies.length < maxEnemies) {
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

    // Enemy shooting
    if (e.fireTimer !== undefined) {
      e.fireTimer++;
      if (e.fireTimer > e.fireRate) {
        enemyBullets.push({
          x: e.x,
          y: e.y + e.height / 2,
          vx: -3,
          vy: 0,  // Straight horizontal
          width: 15,
          height: 8,
          speed: 3
        });
        e.fireTimer = 0;
      }
    }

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
        vy: 0,  // Straight horizontal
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
  const scoreDisplay = document.getElementById('scoreDisplay');
  if (scoreDisplay) scoreDisplay.textContent = gameState.score;
  
  const livesDisplay = document.getElementById('livesDisplay');
  if (livesDisplay) {
    if (gameState.difficulty === 'demo') {
      livesDisplay.textContent = '∞';
    } else {
      livesDisplay.textContent = player?.health || 0;
    }
  }
  
  const levelDisplay = document.getElementById('levelDisplay');
  if (levelDisplay) levelDisplay.textContent = gameState.level;
  
  const bombsDisplay = document.getElementById('bombsDisplay');
  if (bombsDisplay) bombsDisplay.textContent = player?.bombs || 0;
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

  // Check enemy bullet collisions with player
  if (player) {
    enemyBullets = enemyBullets.filter(bullet => {
      if (checkCollision(bullet, player)) {
        createExplosion(player.x, player.y);
        player.health--;
        
        if (sounds.hit) {
          sounds.hit.volume = gameState.volume;
          sounds.hit.play().catch(() => {});
        }
        
        if (player.health <= 0) {
          endGame();
        }
        
        return false;
      }
      return true;
    });
  }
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
  if (!canvas || !ctx) return; // Safety check
  
  // Clear canvas
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Draw background
  if (images.background && images.background.complete && images.background.naturalWidth !== 0) {
    ctx.drawImage(images.background, 0, 0, canvas.width, canvas.height);
  } else {
    // Fallback background
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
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
  // Player - Rotate 90 degrees to face RIGHT
  ctx.save();
  ctx.translate(p.x + p.width / 2, p.y + p.height / 2);
  ctx.rotate(Math.PI / 2); // 90 degrees to face RIGHT
  ctx.drawImage(images.player, -p.width / 2, -p.height / 2, p.width, p.height);
  ctx.restore();
  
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
  // Enemy - Rotate 90 degrees to face LEFT (or RIGHT depending on image orientation)
  ctx.save();
  ctx.translate(e.x + e.width / 2, e.y + e.height / 2);
  ctx.rotate(Math.PI / 2); // +90 degrees
  ctx.drawImage(images.drone, -e.width / 2, -e.height / 2, e.width, e.height);
  ctx.restore();
  
  // Fallback if image not loaded
  if (!images.drone.complete) {
    ctx.fillStyle = '#f00';
    ctx.fillRect(e.x, e.y, e.width, e.height);
  }
}

function drawBoss(b) {
  // Boss - Rotate 90 degrees to face LEFT (or RIGHT depending on image orientation)
  ctx.save();
  ctx.translate(b.x + b.width / 2, b.y + b.height / 2);
  ctx.rotate(Math.PI / 2); // +90 degrees
  ctx.drawImage(images.bomber, -b.width / 2, -b.height / 2, b.width, b.height);
  ctx.restore();
  
  // Fallback if image not loaded
  if (!images.bomber.complete) {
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
