const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

if (!ctx.roundRect) {
  ctx.roundRect = function (x, y, w, h, r) {
    this.rect(x, y, w, h);
  };
}

const levelDisplay = document.getElementById('level-display');
const mirrorsDisplay = document.getElementById('mirrors-display');
const starsDisplay = document.getElementById('stars-display');
const scoreDisplay = document.getElementById('score-display');
const timerDisplay = document.getElementById('timer-display');
const levelButtonsEl = document.getElementById('level-buttons');
const winOverlay = document.getElementById('win-overlay');
const winMessage = document.getElementById('win-message');
const nextLevelBtn = document.getElementById('next-level-btn');
const replayBtn = document.getElementById('replay-btn');
const overlayHomeBtn = document.getElementById('overlay-home-btn');
const resetBtn = document.getElementById('reset-btn');
const muteBtn = document.getElementById('mute-btn');
const homeBtn = document.getElementById('home-btn');

const homeScreen = document.getElementById('home-screen');
const gameScreen = document.getElementById('game-screen');
const homeMenu = document.getElementById('home-menu');
const homePlayBtn = document.getElementById('home-play-btn');
const homeLevelsBtn = document.getElementById('home-levels-btn');
const homeInstructionsBtn = document.getElementById('home-instructions-btn');
const homeSoundBtn = document.getElementById('home-sound-btn');
const homeLevelsPanel = document.getElementById('home-levels-panel');
const homeLevelGrid = document.getElementById('home-level-grid');
const homeLevelsBack = document.getElementById('home-levels-back');
const homeInstructionsPanel = document.getElementById('home-instructions-panel');
const homeInstructionsBack = document.getElementById('home-instructions-back');

const COLS = 12;
const ROWS = 9;
const TILE = 60; // 12 * 60 = 720, 9 * 60 = 540

// Mirror angles in degrees (0 = horizontal '-', 45 = '/', 90 = '|', 135 = '\')
const ANGLES = [0, 45, 90, 135];

// Levels definition
const LEVELS = [
  {
    name: 'Tutorial: Mirror Basics',
    maxMirrors: 2,
    emitter: { x: 1, y: 4, dir: { x: 1, y: 0 } },
    portal: { x: 10, y: 1 },
    walls: [],
    stars: [{ x: 10, y: 4 }],
    collectibles: [
      { x: 2, y: 2, type: 'crystal' },
      { x: 3, y: 6, type: 'key' },
      { x: 1, y: 7, type: 'treasure' }
    ],
    targets: [
      { x: 9, y: 2, requiredType: 'crystal' },
      { x: 8, y: 6, requiredType: 'key' },
      { x: 10, y: 7, requiredType: 'treasure' }
    ],
    fixedMirrors: [
      { x: 3, y: 4, angle: 45, fixed: true, variant: 'solar' },
      { x: 3, y: 1, angle: 135, fixed: true, variant: 'celestial' }
    ]
  },
  {
    name: 'Around the Ruin',
    maxMirrors: 3,
    maxActivations: 4,
    emitter: { x: 1, y: 7, dir: { x: 1, y: 0 } },
    portal: { x: 10, y: 7 },
    walls: [
      { x: 5, y: 5 }, { x: 5, y: 6 }, { x: 5, y: 7 }, { x: 5, y: 8 },
      { x: 6, y: 5 }, { x: 5, y: 1 }, { x: 6, y: 1 }, { x: 6, y: 2 }
    ],
    stars: [{ x: 3, y: 2 }, { x: 8, y: 2 }],
    collectibles: [
      { x: 1, y: 1, type: 'crystal' },
      { x: 2, y: 3, type: 'key' },
      { x: 3, y: 6, type: 'treasure' },
      { x: 4, y: 2, type: 'crystal' }
    ],
    targets: [
      { x: 10, y: 1, requiredType: 'crystal' },
      { x: 9, y: 3, requiredType: 'key' },
      { x: 8, y: 6, requiredType: 'treasure' },
      { x: 7, y: 2, requiredType: 'crystal' }
    ],
    fixedMirrors: [
      { x: 3, y: 7, angle: 45, fixed: true, variant: 'solar' },
      { x: 3, y: 2, angle: 135, fixed: true, variant: 'celestial', requiresType: 'crystal' },
      { x: 8, y: 2, angle: 45, fixed: true, variant: 'solar', requiresType: 'key' }
    ],
    hazards: [
      { baseX: 9, baseY: 3, dx: 0, dy: 2, speed: 1.6 },
      { baseX: 8, baseY: 6, dx: 1.5, dy: 0, speed: 1.4 },
      { baseX: 7, baseY: 2, dx: 0, dy: 1.5, speed: 1.8 }
    ]
  },
  {
    name: 'Crystal Corridor',
    maxMirrors: 4,
    emitter: { x: 0, y: 1, dir: { x: 1, y: 0 } },
    portal: { x: 11, y: 7 },
    walls: [
      { x: 4, y: 0 }, { x: 4, y: 1 }, { x: 4, y: 2 },
      { x: 7, y: 5 }, { x: 7, y: 6 }, { x: 7, y: 7 }, { x: 7, y: 8 }
    ],
    stars: [{ x: 2, y: 6 }, { x: 9, y: 2 }],
    fixedMirrors: [
      { x: 2, y: 1, angle: 135, fixed: true }
    ]
  },
  {
    name: 'The Zigzag',
    maxMirrors: 4,
    emitter: { x: 1, y: 1, dir: { x: 0, y: 1 } },
    portal: { x: 10, y: 1 },
    walls: [
      { x: 3, y: 0 }, { x: 3, y: 1 }, { x: 3, y: 2 }, { x: 3, y: 3 }, { x: 3, y: 4 },
      { x: 6, y: 4 }, { x: 6, y: 5 }, { x: 6, y: 6 }, { x: 6, y: 7 }, { x: 6, y: 8 },
      { x: 8, y: 0 }, { x: 8, y: 1 }, { x: 8, y: 2 }, { x: 8, y: 3 }
    ],
    stars: [{ x: 1, y: 7 }, { x: 5, y: 2 }, { x: 10, y: 6 }],
    fixedMirrors: []
  },
  {
    name: 'Arcane Sanctum',
    maxMirrors: 5,
    emitter: { x: 0, y: 4, dir: { x: 1, y: 0 } },
    portal: { x: 11, y: 4 },
    walls: [
      { x: 5, y: 2 }, { x: 5, y: 3 }, { x: 5, y: 4 }, { x: 5, y: 5 }, { x: 5, y: 6 },
      { x: 6, y: 2 }, { x: 6, y: 6 },
      { x: 3, y: 4 }, { x: 8, y: 4 }
    ],
    stars: [{ x: 2, y: 1 }, { x: 6, y: 0 }, { x: 9, y: 7 }],
    fixedMirrors: []
  }
];

let currentLevelIndex = 0;
let unlockedLevel = 0;
let playerMirrors = [];
let beamPath = [];
let collectedStars = new Set();
let collectedItems = new Set();
let completedTargets = new Set();
let score = 0;
let selectedItemIndex = null;
let activeMirrorIndex = null;
let activationsUsed = 0;
let mirrorActivationAnim = 0;
let warningTimer = 0;
let warningPos = null;
let timeRemaining = 90;
let levelWon = false;
let isMuted = false;
let animTime = 0;
let lastTime = 0;
let particles = [];

// Player character
const player = {
  x: 90,
  y: 270,
  radius: 16,
  speed: 200, // pixels per second
  facingX: 1,
  facingY: 0,
  isMoving: false
};

const keys = {};
let fireflies = Array.from({ length: 34 }, () => ({
  x: Math.random() * canvas.width,
  y: Math.random() * canvas.height,
  r: 1.2 + Math.random() * 2.2,
  speedX: (Math.random() - 0.5) * 0.35,
  speedY: -0.15 - Math.random() * 0.35,
  phase: Math.random() * Math.PI * 2,
  color: Math.random() > 0.45 ? '253, 203, 110' : '162, 155, 254' // Gold & Purple motes
}));

// Simple Web Audio API synthesizer for feedback & ambient fantasy music
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
let musicInterval = null;
const FANTASY_NOTES = [261.63, 329.63, 392.0, 493.88, 523.25, 392.0, 329.63, 293.66];
let musicStep = 0;

function startMusic() {
  if (musicInterval || isMuted) return;
  if (audioCtx.state === 'suspended') audioCtx.resume();
  musicInterval = setInterval(() => {
    if (isMuted) return;
    const freq = FANTASY_NOTES[musicStep % FANTASY_NOTES.length];
    playTone(freq, 0.45, 'sine', 0.035);
    musicStep++;
  }, 550);
}

function stopMusic() {
  if (musicInterval) {
    clearInterval(musicInterval);
    musicInterval = null;
  }
}

function playTone(freq, duration = 0.08, type = 'sine', volume = 0.12) {
  if (isMuted) return;
  try {
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(volume, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch (e) {
    // Ignore audio context restrictions
  }
}

function initLevelButtons() {
  levelButtonsEl.innerHTML = '';
  LEVELS.forEach((_, idx) => {
    const btn = document.createElement('button');
    const isLocked = idx > unlockedLevel;
    btn.className = 'level-btn' + (idx === currentLevelIndex ? ' active' : '');
    btn.textContent = isLocked ? `🔒 ${idx + 1}` : `${idx + 1}`;
    btn.disabled = isLocked;
    if (isLocked) btn.style.opacity = '0.45';
    btn.addEventListener('click', () => {
      if (!isLocked) loadLevel(idx);
    });
    levelButtonsEl.appendChild(btn);
  });
}

function loadLevel(index) {
  currentLevelIndex = index;
  playerMirrors = [];
  collectedItems.clear();
  completedTargets.clear();
  selectedItemIndex = null;
  activeMirrorIndex = null;
  activationsUsed = 0;
  mirrorActivationAnim = 0;
  warningTimer = 0;
  warningPos = null;
  timeRemaining = LEVELS[index].timeLimit || 90;
  levelWon = false;
  winOverlay.querySelector('h2').textContent = '🌟 Level Complete!';
  winOverlay.classList.add('hidden');
  initLevelButtons();
  updateBeam();
  updateHUD();

  // Win condition: all target platforms completed
  if (targets.length > 0 && completedTargets.size === targets.length && !levelWon) {
    levelWon = true;
    if (currentLevelIndex + 1 > unlockedLevel && currentLevelIndex + 1 < LEVELS.length) {
      unlockedLevel = currentLevelIndex + 1;
      initLevelButtons();
      initHomeLevelGrid();
    }
    playTone(523.25, 0.12, 'triangle', 0.15);
    setTimeout(() => playTone(659.25, 0.12, 'triangle', 0.15), 90);
    setTimeout(() => playTone(783.99, 0.25, 'triangle', 0.15), 180);
    winOverlay.querySelector('h2').textContent = '🌟 Victory!';
    winMessage.textContent = `All ${targets.length} targets completed! Score: ${score}`;
    nextLevelBtn.style.display = currentLevelIndex < LEVELS.length - 1 ? 'inline-block' : 'none';
    winOverlay.classList.remove('hidden');
  }
}

function updateHUD() {
  const level = LEVELS[currentLevelIndex];
  levelDisplay.textContent = `${currentLevelIndex + 1} / ${LEVELS.length}`;
  const remaining = level.maxMirrors - playerMirrors.length;
  mirrorsDisplay.textContent = `${remaining} left`;
  starsDisplay.textContent = `${collectedStars.size} / ${level.stars.length}`;
  scoreDisplay.textContent = `${score}`;
  const secs = Math.max(0, Math.ceil(timeRemaining));
  timerDisplay.textContent = `${secs}s`;
  timerDisplay.style.color = secs <= 15 ? '#ff7675' : 'var(--gold)';
}

function validateTargets() {
  const targets = LEVELS[currentLevelIndex].targets || [];
  const items = LEVELS[currentLevelIndex].collectibles || [];

  targets.forEach((t, idx) => {
    if (completedTargets.has(idx)) return;
    const matched = items.some(
      (it, i) => !collectedItems.has(i) && it.x === t.x && it.y === t.y && it.type === t.requiredType
    );
    if (matched) {
      completedTargets.add(idx);
      score += 100;
      playTone(783.99, 0.14, 'triangle', 0.16);
      spawnParticles(t.x * TILE + TILE / 2, t.y * TILE + TILE / 2, '#55efc4');
      return;
    }

    // Check for incorrect object placed on this target
    const wrongItem = items.find(
      (it, i) => !collectedItems.has(i) && it.x === t.x && it.y === t.y && it.type !== t.requiredType
    );
    if (wrongItem) {
      score = Math.max(0, score - 25);
      warningTimer = 1.0;
      warningPos = { x: t.x, y: t.y };
      playTone(150, 0.22, 'sawtooth', 0.14);
      spawnParticles(t.x * TILE + TILE / 2, t.y * TILE + TILE / 2, '#ff7675');
    }
  });
  updateHUD();

  // Win condition: all target platforms completed
  if (targets.length > 0 && completedTargets.size === targets.length && !levelWon) {
    levelWon = true;
    if (currentLevelIndex + 1 > unlockedLevel && currentLevelIndex + 1 < LEVELS.length) {
      unlockedLevel = currentLevelIndex + 1;
      initLevelButtons();
      initHomeLevelGrid();
    }
    playTone(523.25, 0.12, 'triangle', 0.15);
    setTimeout(() => playTone(659.25, 0.12, 'triangle', 0.15), 90);
    setTimeout(() => playTone(783.99, 0.25, 'triangle', 0.15), 180);
    winOverlay.querySelector('h2').textContent = '🌟 Victory!';
    winMessage.textContent = `All ${targets.length} targets completed! Score: ${score}`;
    nextLevelBtn.style.display = currentLevelIndex < LEVELS.length - 1 ? 'inline-block' : 'none';
    winOverlay.classList.remove('hidden');
  }
}

function getAllMirrors() {
  const level = LEVELS[currentLevelIndex];
  return [...level.fixedMirrors, ...playerMirrors];
}

function isWall(gx, gy) {
  return LEVELS[currentLevelIndex].walls.some(w => w.x === gx && w.y === gy);
}

function getMirrorAt(gx, gy) {
  return getAllMirrors().find(m => m.x === gx && m.y === gy);
}

function isHazardAt(gx, gy) {
  const hazards = LEVELS[currentLevelIndex].hazards || [];
  return hazards.some(h => {
    const hx = h.baseX + Math.sin(animTime * h.speed) * h.dx;
    const hy = h.baseY + Math.sin(animTime * h.speed) * h.dy;
    return Math.hypot(hx - gx, hy - gy) < 0.75;
  });
}

function isRestrictedForObject(gx, gy) {
  if (gx < 0 || gx >= COLS || gy < 0 || gy >= ROWS) return true;
  if (isOccupied(gx, gy)) return true;
  if (isHazardAt(gx, gy)) return true;
  const items = LEVELS[currentLevelIndex].collectibles || [];
  const hasItem = items.some((it, idx) => !collectedItems.has(idx) && it.x === gx && it.y === gy);
  if (hasItem) return true;
  return false;
}

function findValidMirrorPosition(targetX, targetY) {
  if (!isRestrictedForObject(targetX, targetY)) {
    return { x: targetX, y: targetY };
  }
  for (let radius = 1; radius <= 3; radius++) {
    for (let dy = -radius; dy <= radius; dy++) {
      for (let dx = -radius; dx <= radius; dx++) {
        if (Math.abs(dx) !== radius && Math.abs(dy) !== radius) continue;
        const nx = targetX + dx;
        const ny = targetY + dy;
        if (!isRestrictedForObject(nx, ny)) {
          return { x: nx, y: ny };
        }
      }
    }
  }
  return null;
}

function isOccupied(gx, gy) {
  const level = LEVELS[currentLevelIndex];
  if (level.emitter.x === gx && level.emitter.y === gy) return true;
  if (level.portal.x === gx && level.portal.y === gy) return true;
  if (isWall(gx, gy)) return true;
  if (getMirrorAt(gx, gy)) return true;
  return false;
}

// Raycast beam through the grid
function updateBeam() {
  const level = LEVELS[currentLevelIndex];
  beamPath = [];
  collectedStars.clear();

  let cx = level.emitter.x;
  let cy = level.emitter.y;
  let dx = level.emitter.dir.x;
  let dy = level.emitter.dir.y;

  beamPath.push({ x: cx * TILE + TILE / 2, y: cy * TILE + TILE / 2 });

  const maxSteps = 60;
  let hitPortal = false;

  for (let step = 0; step < maxSteps; step++) {
    cx += dx;
    cy += dy;

    // Out of bounds
    if (cx < 0 || cx >= COLS || cy < 0 || cy >= ROWS) {
      beamPath.push({
        x: (cx - dx * 0.5) * TILE + TILE / 2,
        y: (cy - dy * 0.5) * TILE + TILE / 2
      });
      break;
    }

    const px = cx * TILE + TILE / 2;
    const py = cy * TILE + TILE / 2;

    // Hit wall
    if (isWall(cx, cy)) {
      beamPath.push({ x: px - dx * (TILE / 2), y: py - dy * (TILE / 2) });
      break;
    }

    beamPath.push({ x: px, y: py });

    // Collect star
    level.stars.forEach((s, idx) => {
      if (s.x === cx && s.y === cy) {
        collectedStars.add(idx);
      }
    });

    // Hit portal
    if (level.portal.x === cx && level.portal.y === cy) {
      hitPortal = true;
      break;
    }

    // Hit mirror
    const mirror = getMirrorAt(cx, cy);
    if (mirror) {
      const reflected = reflectDirection(dx, dy, mirror.angle);
      if (!reflected) {
        // Beam absorbed by mirror back/edge
        break;
      }
      dx = reflected.x;
      dy = reflected.y;
    }
  }

  if (hitPortal && !levelWon) {
    levelWon = true;
    if (currentLevelIndex + 1 > unlockedLevel && currentLevelIndex + 1 < LEVELS.length) {
      unlockedLevel = currentLevelIndex + 1;
      initLevelButtons();
      initHomeLevelGrid();
    }
    playTone(523.25, 0.12, 'triangle', 0.15);
    setTimeout(() => playTone(659.25, 0.12, 'triangle', 0.15), 90);
    setTimeout(() => playTone(783.99, 0.25, 'triangle', 0.15), 180);

    const allStars = collectedStars.size === level.stars.length;
    winMessage.textContent = allStars
      ? 'Perfect! You collected all stars and reached the portal!'
      : `Portal reached! (${collectedStars.size}/${level.stars.length} stars collected)`;

    nextLevelBtn.style.display = currentLevelIndex < LEVELS.length - 1 ? 'inline-block' : 'none';
    winOverlay.classList.remove('hidden');
  }

  updateHUD();

  // Win condition: all target platforms completed
  if (targets.length > 0 && completedTargets.size === targets.length && !levelWon) {
    levelWon = true;
    if (currentLevelIndex + 1 > unlockedLevel && currentLevelIndex + 1 < LEVELS.length) {
      unlockedLevel = currentLevelIndex + 1;
      initLevelButtons();
      initHomeLevelGrid();
    }
    playTone(523.25, 0.12, 'triangle', 0.15);
    setTimeout(() => playTone(659.25, 0.12, 'triangle', 0.15), 90);
    setTimeout(() => playTone(783.99, 0.25, 'triangle', 0.15), 180);
    winOverlay.querySelector('h2').textContent = '🌟 Victory!';
    winMessage.textContent = `All ${targets.length} targets completed! Score: ${score}`;
    nextLevelBtn.style.display = currentLevelIndex < LEVELS.length - 1 ? 'inline-block' : 'none';
    winOverlay.classList.remove('hidden');
  }
}

function reflectDirection(dx, dy, angle) {
  // 45 deg = '/' mirror: (1,0)->(0,-1), (-1,0)->(0,1), (0,1)->(-1,0), (0,-1)->(1,0)
  if (angle === 45) {
    return { x: -dy, y: -dx };
  }
  // 135 deg = '\' mirror: (1,0)->(0,1), (-1,0)->(0,-1), (0,1)->(1,0), (0,-1)->(-1,0)
  if (angle === 135) {
    return { x: dy, y: dx };
  }
  // 0 deg = '-' horizontal: reflects vertical beams straight back, passes or blocks horizontal
  if (angle === 0) {
    if (dy !== 0) return { x: dx, y: -dy };
    return null;
  }
  // 90 deg = '|' vertical: reflects horizontal beams straight back
  if (angle === 90) {
    if (dx !== 0) return { x: -dx, y: dy };
    return null;
  }
  return null;
}

// Mouse interaction
function getGridCoords(e) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  const x = (e.clientX - rect.left) * scaleX;
  const y = (e.clientY - rect.top) * scaleY;
  return {
    gx: Math.floor(x / TILE),
    gy: Math.floor(y / TILE)
  };
}

canvas.addEventListener('click', (e) => {
  if (levelWon) return;
  const { gx, gy } = getGridCoords(e);
  if (gx < 0 || gx >= COLS || gy < 0 || gy >= ROWS) return;

  // Core Magic Mirror mechanic:
  // 1st click selects & highlights an object + shows mirror preview
  // 2nd click (or clicking the ghost preview) conjures the duplicate if a mirror is activated
  const items = LEVELS[currentLevelIndex].collectibles || [];
  if (selectedItemIndex !== null && !collectedItems.has(selectedItemIndex)) {
    const sel = items[selectedItemIndex];
    const validPos = findValidMirrorPosition(COLS - 1 - sel.x, sel.y);
    if (validPos && ((gx === sel.x && gy === sel.y) || (gx === validPos.x && gy === validPos.y))) {
      if (activeMirrorIndex === null) {
        // Mirror not activated yet
        playTone(180, 0.12, 'sawtooth', 0.08);
        return;
      }
      items.push({ x: validPos.x, y: validPos.y, type: sel.type, mirrored: true });
      score += 25;
      mirrorActivationAnim = 1.0;
      playTone(587.33, 0.12, 'triangle', 0.15);
      spawnParticles(sel.x * TILE + TILE / 2, sel.y * TILE + TILE / 2, '#a29bfe');
      spawnParticles(validPos.x * TILE + TILE / 2, validPos.y * TILE + TILE / 2, '#fdcb6e');
      selectedItemIndex = null;
      validateTargets();
      return;
    }
  }

  // Activate a mirror when clicked
  const allMirrors = getAllMirrors();
  const clickedMirrorIdx = allMirrors.findIndex(m => m.x === gx && m.y === gy);
  if (clickedMirrorIdx !== -1 && allMirrors[clickedMirrorIdx].fixed) {
    const level = LEVELS[currentLevelIndex];
    if (level.maxActivations !== undefined && activationsUsed >= level.maxActivations) {
      playTone(140, 0.2, 'sawtooth', 0.14);
      spawnParticles(gx * TILE + TILE / 2, gy * TILE + TILE / 2, '#ff7675');
      return;
    }
    const mirror = allMirrors[clickedMirrorIdx];
    if (mirror.requiresType) {
      const selectedItem = selectedItemIndex !== null ? items[selectedItemIndex] : null;
      if (!selectedItem || selectedItem.type !== mirror.requiresType) {
        playTone(160, 0.18, 'sawtooth', 0.12);
        spawnParticles(gx * TILE + TILE / 2, gy * TILE + TILE / 2, '#ff7675');
        return;
      }
    }
    activationsUsed++;
    activeMirrorIndex = clickedMirrorIdx;
    mirrorActivationAnim = 1.0;
    playTone(523.25, 0.1, 'triangle', 0.14);
    spawnParticles(gx * TILE + TILE / 2, gy * TILE + TILE / 2, '#fdcb6e');
    return;
  }

  const clickedItemIdx = items.findIndex((item, idx) => !collectedItems.has(idx) && item.x === gx && item.y === gy);
  if (clickedItemIdx !== -1) {
    selectedItemIndex = clickedItemIdx;
    playTone(440, 0.06, 'sine', 0.1);
    return;
  }

  selectedItemIndex = null;

  const existingPlayerMirror = playerMirrors.find(m => m.x === gx && m.y === gy);
  if (existingPlayerMirror) {
    const idx = ANGLES.indexOf(existingPlayerMirror.angle);
    existingPlayerMirror.angle = ANGLES[(idx + 1) % ANGLES.length];
    playTone(440, 0.06, 'sine', 0.1);
    spawnParticles(gx * TILE + TILE / 2, gy * TILE + TILE / 2, '#a29bfe');
    updateBeam();
    return;
  }

  // Place new mirror if tile is free and mirrors remain
  const level = LEVELS[currentLevelIndex];
  if (!isOccupied(gx, gy) && playerMirrors.length < level.maxMirrors) {
    playerMirrors.push({ x: gx, y: gy, angle: 45, fixed: false });
    playTone(330, 0.07, 'sine', 0.1);
    spawnParticles(gx * TILE + TILE / 2, gy * TILE + TILE / 2, '#74b9ff');
    updateBeam();
  }
});

canvas.addEventListener('contextmenu', (e) => {
  e.preventDefault();
  if (levelWon) return;
  const { gx, gy } = getGridCoords(e);
  const idx = playerMirrors.findIndex(m => m.x === gx && m.y === gy);
  if (idx !== -1) {
    playerMirrors.splice(idx, 1);
    playTone(220, 0.07, 'sine', 0.1);
    updateBeam();
  }
});

function spawnParticles(x, y, color) {
  if (particles.length > 80) particles.splice(0, particles.length - 80);
  for (let i = 0; i < 8; i++) {
    const angle = (Math.PI * 2 * i) / 8;
    particles.push({
      x, y,
      vx: Math.cos(angle) * 1.8,
      vy: Math.sin(angle) * 1.8,
      life: 1,
      color
    });
  }
}

// Rendering
function drawBackground() {
  // Mystical purple & deep blue castle chamber gradient
  const grad = ctx.createRadialGradient(
    canvas.width / 2, canvas.height / 2, 30,
    canvas.width / 2, canvas.height / 2, canvas.width * 0.78
  );
  grad.addColorStop(0, '#221847');
  grad.addColorStop(0.55, '#121330');
  grad.addColorStop(1, '#08091a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Enchanted castle stone arches along the top
  ctx.save();
  ctx.strokeStyle = 'rgba(253, 203, 110, 0.14)';
  ctx.lineWidth = 2;
  for (let x = 0; x < canvas.width; x += 120) {
    ctx.beginPath();
    ctx.arc(x + 60, 0, 56, 0, Math.PI);
    ctx.stroke();
  }
  ctx.restore();

  // Glowing golden & purple arcane floor circle
  ctx.save();
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate(animTime * 0.05);
  ctx.strokeStyle = 'rgba(162, 155, 254, 0.12)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 190, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(253, 203, 110, 0.12)';
  ctx.setLineDash([8, 10]);
  ctx.beginPath();
  ctx.arc(0, 0, 145, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Subtle vertical Magic Mirror symmetry axis
  ctx.save();
  ctx.strokeStyle = 'rgba(162, 155, 254, 0.18)';
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 8]);
  ctx.beginPath();
  ctx.moveTo(canvas.width / 2, 0);
  ctx.lineTo(canvas.width / 2, canvas.height);
  ctx.stroke();
  ctx.restore();
}

function drawFireflies() {
  fireflies.forEach(f => {
    f.x += f.speedX;
    f.y += f.speedY;
    if (f.x < 0) f.x = canvas.width;
    if (f.x > canvas.width) f.x = 0;
    if (f.y < 0) f.y = canvas.height;
    if (f.y > canvas.height) f.y = 0;

    const glow = 0.35 + 0.65 * Math.abs(Math.sin(animTime * 2 + f.phase));
    ctx.save();
    ctx.fillStyle = `rgba(${f.color}, ${glow})`;
    ctx.shadowColor = `rgb(${f.color})`;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  // Draw selection highlight & mirror preview indicator
  if (selectedItemIndex !== null && !collectedItems.has(selectedItemIndex)) {
    const sel = items[selectedItemIndex];
    if (sel) {
      const sx = sel.x * TILE + TILE / 2;
      const sy = sel.y * TILE + TILE / 2;
      const validPos = findValidMirrorPosition(COLS - 1 - sel.x, sel.y);
      const mx = (validPos ? validPos.x : COLS - 1 - sel.x) * TILE + TILE / 2;
      const my = (validPos ? validPos.y : sel.y) * TILE + TILE / 2;

      ctx.save();
      // Highlight ring around selected object
      ctx.strokeStyle = '#fdcb6e';
      ctx.lineWidth = 2.5;
      ctx.shadowColor = '#fdcb6e';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(sx, sy, 23 + Math.sin(animTime * 5) * 2, 0, Math.PI * 2);
      ctx.stroke();

      // Dashed projection line to mirrored position
      ctx.strokeStyle = 'rgba(253, 203, 110, 0.55)';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(mx, my);
      ctx.stroke();

      // Ghost preview ring at mirrored position
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = '#a29bfe';
      ctx.shadowColor = '#a29bfe';
      ctx.beginPath();
      ctx.arc(mx, my, 20, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }
}

function drawGrid() {
  ctx.strokeStyle = 'rgba(162, 155, 254, 0.06)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= COLS; x++) {
    ctx.beginPath();
    ctx.moveTo(x * TILE, 0);
    ctx.lineTo(x * TILE, canvas.height);
    ctx.stroke();
  }
  for (let y = 0; y <= ROWS; y++) {
    ctx.beginPath();
    ctx.moveTo(0, y * TILE);
    ctx.lineTo(canvas.width, y * TILE);
    ctx.stroke();
  }
}

function drawWalls() {
  const walls = LEVELS[currentLevelIndex].walls;
  walls.forEach(w => {
    const x = w.x * TILE + 4;
    const y = w.y * TILE + 4;
    const size = TILE - 8;

    // Ancient mossy stone block
    ctx.fillStyle = '#1e2738';
    ctx.strokeStyle = '#3b4b6b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x, y, size, size, 8);
    ctx.fill();
    ctx.stroke();

    // Mossy top-left accent
    ctx.fillStyle = 'rgba(85, 239, 196, 0.18)';
    ctx.beginPath();
    ctx.roundRect(x + 2, y + 2, size * 0.45, 6, 4);
    ctx.fill();

    // Glowing rune dot in center
    ctx.fillStyle = 'rgba(162, 155, 254, 0.25)';
    ctx.beginPath();
    ctx.arc(x + size / 2, y + size / 2, 4, 0, Math.PI * 2);
    ctx.fill();
  });
}

function drawEmitter() {
  const e = LEVELS[currentLevelIndex].emitter;
  const cx = e.x * TILE + TILE / 2;
  const cy = e.y * TILE + TILE / 2;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = '#6c5ce7';
  ctx.shadowColor = '#a29bfe';
  ctx.shadowBlur = 14;
  ctx.beginPath();
  ctx.arc(0, 0, 18, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(e.dir.x * 8, e.dir.y * 8, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPortal() {
  const p = LEVELS[currentLevelIndex].portal;
  const cx = p.x * TILE + TILE / 2;
  const cy = p.y * TILE + TILE / 2;
  const pulse = Math.sin(animTime * 4) * 3;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = levelWon ? '#55efc4' : '#00cec9';
  ctx.lineWidth = 4;
  ctx.shadowColor = '#00cec9';
  ctx.shadowBlur = 18;
  ctx.beginPath();
  ctx.arc(0, 0, 18 + pulse, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = 'rgba(0, 206, 201, 0.25)';
  ctx.beginPath();
  ctx.arc(0, 0, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawStars() {
  const stars = LEVELS[currentLevelIndex].stars;
  stars.forEach((s, idx) => {
    const cx = s.x * TILE + TILE / 2;
    const cy = s.y * TILE + TILE / 2;
    const collected = collectedStars.has(idx);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(animTime * 1.5);
    ctx.fillStyle = collected ? '#ffeaa7' : 'rgba(253, 203, 110, 0.35)';
    ctx.strokeStyle = '#fdcb6e';
    ctx.lineWidth = 2;
    if (collected) {
      ctx.shadowColor = '#fdcb6e';
      ctx.shadowBlur = 14;
    }

    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const outer = (i * 2 * Math.PI) / 5 - Math.PI / 2;
      const inner = outer + Math.PI / 5;
      ctx.lineTo(Math.cos(outer) * 14, Math.sin(outer) * 14);
      ctx.lineTo(Math.cos(inner) * 6, Math.sin(inner) * 6);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  });

  // Draw selection highlight & mirror preview indicator
  if (selectedItemIndex !== null && !collectedItems.has(selectedItemIndex)) {
    const sel = items[selectedItemIndex];
    if (sel) {
      const sx = sel.x * TILE + TILE / 2;
      const sy = sel.y * TILE + TILE / 2;
      const validPos = findValidMirrorPosition(COLS - 1 - sel.x, sel.y);
      const mx = (validPos ? validPos.x : COLS - 1 - sel.x) * TILE + TILE / 2;
      const my = (validPos ? validPos.y : sel.y) * TILE + TILE / 2;

      ctx.save();
      // Highlight ring around selected object
      ctx.strokeStyle = '#fdcb6e';
      ctx.lineWidth = 2.5;
      ctx.shadowColor = '#fdcb6e';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(sx, sy, 23 + Math.sin(animTime * 5) * 2, 0, Math.PI * 2);
      ctx.stroke();

      // Dashed projection line to mirrored position
      ctx.strokeStyle = 'rgba(253, 203, 110, 0.55)';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(mx, my);
      ctx.stroke();

      // Ghost preview ring at mirrored position
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = '#a29bfe';
      ctx.shadowColor = '#a29bfe';
      ctx.beginPath();
      ctx.arc(mx, my, 20, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }
}

function drawMirrors() {
  if (mirrorActivationAnim > 0) {
    mirrorActivationAnim = Math.max(0, mirrorActivationAnim - 0.025);
  }

  getAllMirrors().forEach((m, index) => {
    const cx = m.x * TILE + TILE / 2;
    const cy = m.y * TILE + TILE / 2;
    const isSolar = m.variant === 'solar' || (m.fixed && index % 2 === 0);
    const isActive = index === activeMirrorIndex;
    const frameColor = isSolar ? '#fdcb6e' : '#00cec9';
    const glowColor = isSolar ? '#f39c12' : '#a29bfe';
    const pulse = (isActive ? 18 : 10) + Math.sin(animTime * 4 + index) * 4;

    ctx.save();
    ctx.translate(cx, cy);

    // Expanding glowing activation shockwave
    if (isActive && mirrorActivationAnim > 0) {
      const waveRadius = 24 + (1 - mirrorActivationAnim) * 28;
      ctx.strokeStyle = `rgba(253, 203, 110, ${mirrorActivationAnim})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, waveRadius, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Magical aura ring around the mirror
    ctx.strokeStyle = isActive
      ? 'rgba(253, 203, 110, 0.75)'
      : (isSolar ? 'rgba(253, 203, 110, 0.25)' : 'rgba(162, 155, 254, 0.28)');
    ctx.lineWidth = isActive ? 3 : 2;
    ctx.beginPath();
    ctx.arc(0, 0, 24 + Math.sin(animTime * 3 + index) * 2, 0, Math.PI * 2);
    ctx.stroke();

    // Orbiting magical spark
    const orbitAngle = animTime * (isSolar ? 2.2 : -2.6) + index;
    ctx.fillStyle = isSolar ? '#ffeaa7' : '#81ecec';
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.arc(Math.cos(orbitAngle) * 24, Math.sin(orbitAngle) * 24, 2.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.rotate((-m.angle * Math.PI) / 180);

    // Unique glowing frame
    ctx.strokeStyle = frameColor;
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = pulse;
    ctx.beginPath();
    ctx.moveTo(-22, 0);
    ctx.lineTo(22, 0);
    ctx.stroke();

    // Shimmering magical glass core
    ctx.strokeStyle = isSolar ? '#fff9db' : '#e0f7fa';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-20, 0);
    ctx.lineTo(20, 0);
    ctx.stroke();

    // Ornate end caps
    ctx.fillStyle = frameColor;
    ctx.beginPath();
    ctx.arc(-22, 0, 4, 0, Math.PI * 2);
    ctx.arc(22, 0, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // Show restriction badge if mirror requires a specific object type
    if (m.requiresType && !isActive) {
      ctx.save();
      ctx.fillStyle = 'rgba(255, 118, 117, 0.9)';
      ctx.font = 'bold 9px Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`🔒 ${m.requiresType.toUpperCase()}`, cx, cy + 27);
      ctx.restore();
    }
  });

  // Draw selection highlight & mirror preview indicator
  if (selectedItemIndex !== null && !collectedItems.has(selectedItemIndex)) {
    const sel = items[selectedItemIndex];
    if (sel) {
      const sx = sel.x * TILE + TILE / 2;
      const sy = sel.y * TILE + TILE / 2;
      const validPos = findValidMirrorPosition(COLS - 1 - sel.x, sel.y);
      const mx = (validPos ? validPos.x : COLS - 1 - sel.x) * TILE + TILE / 2;
      const my = (validPos ? validPos.y : sel.y) * TILE + TILE / 2;

      ctx.save();
      // Highlight ring around selected object
      ctx.strokeStyle = '#fdcb6e';
      ctx.lineWidth = 2.5;
      ctx.shadowColor = '#fdcb6e';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(sx, sy, 23 + Math.sin(animTime * 5) * 2, 0, Math.PI * 2);
      ctx.stroke();

      // Dashed projection line to mirrored position
      ctx.strokeStyle = 'rgba(253, 203, 110, 0.55)';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(mx, my);
      ctx.stroke();

      // Ghost preview ring at mirrored position
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = '#a29bfe';
      ctx.shadowColor = '#a29bfe';
      ctx.beginPath();
      ctx.arc(mx, my, 20, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }
}

function drawBeam() {
  if (beamPath.length < 2) return;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Outer glow
  ctx.strokeStyle = 'rgba(162, 155, 254, 0.45)';
  ctx.lineWidth = 10;
  ctx.shadowColor = '#a29bfe';
  ctx.shadowBlur = 16;
  ctx.beginPath();
  ctx.moveTo(beamPath[0].x, beamPath[0].y);
  for (let i = 1; i < beamPath.length; i++) {
    ctx.lineTo(beamPath[i].x, beamPath[i].y);
  }
  ctx.stroke();

  // Inner bright core
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(beamPath[0].x, beamPath[0].y);
  for (let i = 1; i < beamPath.length; i++) {
    ctx.lineTo(beamPath[i].x, beamPath[i].y);
  }
  ctx.stroke();
  ctx.restore();
}

function drawParticles() {
  particles = particles.filter(p => p.life > 0);
  particles.forEach(p => {
    p.x += p.vx;
    p.y += p.vy;
    p.life -= 0.04;
    ctx.fillStyle = p.color;
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.beginPath();
    ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;
}

function updatePlayer(dt) {
  let moveX = 0;
  let moveY = 0;

  if (keys['ArrowLeft'] || keys['a'] || keys['A']) moveX -= 1;
  if (keys['ArrowRight'] || keys['d'] || keys['D']) moveX += 1;
  if (keys['ArrowUp'] || keys['w'] || keys['W']) moveY -= 1;
  if (keys['ArrowDown'] || keys['s'] || keys['S']) moveY += 1;

  player.isMoving = moveX !== 0 || moveY !== 0;

  if (player.isMoving) {
    const len = Math.hypot(moveX, moveY);
    moveX /= len;
    moveY /= len;
    player.facingX = moveX;
    player.facingY = moveY;

    const nextX = player.x + moveX * player.speed * dt;
    const nextY = player.y + moveY * player.speed * dt;

    // Arena boundary collision
    const minX = player.radius;
    const maxX = canvas.width - player.radius;
    const minY = player.radius;
    const maxY = canvas.height - player.radius;

    player.x = Math.max(minX, Math.min(maxX, nextX));
    player.y = Math.max(minY, Math.min(maxY, nextY));
  }

  // Check player collision with collectibles (crystal, key, treasure)
  const items = LEVELS[currentLevelIndex].collectibles || [];
  items.forEach((item, idx) => {
    if (collectedItems.has(idx)) return;
    const ix = item.x * TILE + TILE / 2;
    const iy = item.y * TILE + TILE / 2;
    if (Math.hypot(player.x - ix, player.y - iy) < player.radius + 16) {
      collectedItems.add(idx);
      playTone(660, 0.1, 'triangle', 0.14);
      spawnParticles(ix, iy, item.type === 'crystal' ? '#81ecec' : '#fdcb6e');
    }
  });
}

function drawTargets() {
  if (warningTimer > 0) {
    warningTimer = Math.max(0, warningTimer - 0.025);
  }

  const targets = LEVELS[currentLevelIndex].targets || [];
  const items = LEVELS[currentLevelIndex].collectibles || [];

  targets.forEach((t, idx) => {
    const cx = t.x * TILE + TILE / 2;
    const cy = t.y * TILE + TILE / 2;
    const isMatched = items.some(
      (it, i) => !collectedItems.has(i) && it.x === t.x && it.y === t.y && it.type === t.requiredType
    );
    const isWarning = warningTimer > 0 && warningPos && warningPos.x === t.x && warningPos.y === t.y;

    ctx.save();
    ctx.translate(cx, cy);

    // Glowing pedestal base
    ctx.fillStyle = isWarning
      ? `rgba(255, 118, 117, ${0.4 * warningTimer})`
      : (isMatched ? 'rgba(85, 239, 196, 0.25)' : 'rgba(108, 92, 231, 0.18)');
    ctx.strokeStyle = isWarning ? '#ff7675' : (isMatched ? '#55efc4' : '#a29bfe');
    ctx.lineWidth = isWarning ? 3.5 : 2.5;
    ctx.shadowColor = isWarning ? '#d63031' : (isMatched ? '#55efc4' : '#a29bfe');
    ctx.shadowBlur = isWarning ? 20 : (isMatched ? 16 : 8);
    ctx.beginPath();
    ctx.roundRect(-22, -22, 44, 44, 10);
    ctx.fill();
    ctx.stroke();

    // Required object label
    ctx.fillStyle = isMatched ? '#55efc4' : '#fdcb6e';
    ctx.font = 'bold 10px Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(t.requiredType.toUpperCase(), 0, 19);

    ctx.restore();
  });
}

function drawCollectibles() {
  const items = LEVELS[currentLevelIndex].collectibles || [];
  items.forEach((item, idx) => {
    if (collectedItems.has(idx)) return;
    const cx = item.x * TILE + TILE / 2;
    const cy = item.y * TILE + TILE / 2 + Math.sin(animTime * 3 + idx) * 2.5;

    ctx.save();
    ctx.translate(cx, cy);

    if (item.type === 'crystal') {
      ctx.fillStyle = '#00cec9';
      ctx.strokeStyle = '#81ecec';
      ctx.lineWidth = 2;
      ctx.shadowColor = '#00cec9';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.moveTo(0, -15);
      ctx.lineTo(10, 0);
      ctx.lineTo(0, 15);
      ctx.lineTo(-10, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (item.type === 'key') {
      ctx.strokeStyle = '#fdcb6e';
      ctx.fillStyle = '#ffeaa7';
      ctx.lineWidth = 3;
      ctx.shadowColor = '#fdcb6e';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(-6, 0, 6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(14, 0);
      ctx.moveTo(10, 0);
      ctx.lineTo(10, 5);
      ctx.moveTo(14, 0);
      ctx.lineTo(14, 5);
      ctx.stroke();
    } else if (item.type === 'treasure') {
      ctx.fillStyle = '#6c5ce7';
      ctx.strokeStyle = '#fdcb6e';
      ctx.lineWidth = 2.5;
      ctx.shadowColor = '#fdcb6e';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.roundRect(-14, -10, 28, 20, 4);
      ctx.fill();
      ctx.stroke();
      // Gold clasp
      ctx.fillStyle = '#fdcb6e';
      ctx.fillRect(-3, -3, 6, 7);
    }

    ctx.restore();
  });

  // Draw selection highlight & mirror preview indicator
  if (selectedItemIndex !== null && !collectedItems.has(selectedItemIndex)) {
    const sel = items[selectedItemIndex];
    if (sel) {
      const sx = sel.x * TILE + TILE / 2;
      const sy = sel.y * TILE + TILE / 2;
      const validPos = findValidMirrorPosition(COLS - 1 - sel.x, sel.y);
      const mx = (validPos ? validPos.x : COLS - 1 - sel.x) * TILE + TILE / 2;
      const my = (validPos ? validPos.y : sel.y) * TILE + TILE / 2;

      ctx.save();
      // Highlight ring around selected object
      ctx.strokeStyle = '#fdcb6e';
      ctx.lineWidth = 2.5;
      ctx.shadowColor = '#fdcb6e';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(sx, sy, 23 + Math.sin(animTime * 5) * 2, 0, Math.PI * 2);
      ctx.stroke();

      // Dashed projection line to mirrored position
      ctx.strokeStyle = 'rgba(253, 203, 110, 0.55)';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(mx, my);
      ctx.stroke();

      // Ghost preview ring at mirrored position
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = '#a29bfe';
      ctx.shadowColor = '#a29bfe';
      ctx.beginPath();
      ctx.arc(mx, my, 20, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }
}

function drawHazards() {
  const hazards = LEVELS[currentLevelIndex].hazards || [];
  hazards.forEach((h, idx) => {
    const hx = (h.baseX + Math.sin(animTime * h.speed) * h.dx) * TILE + TILE / 2;
    const hy = (h.baseY + Math.sin(animTime * h.speed) * h.dy) * TILE + TILE / 2;

    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(animTime * 3 + idx);

    ctx.fillStyle = 'rgba(214, 48, 49, 0.35)';
    ctx.strokeStyle = '#ff7675';
    ctx.lineWidth = 2.5;
    ctx.shadowColor = '#d63031';
    ctx.shadowBlur = 16;

    // Rotating arcane hazard diamond
    ctx.beginPath();
    ctx.moveTo(0, -18);
    ctx.lineTo(18, 0);
    ctx.lineTo(0, 18);
    ctx.lineTo(-18, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fab1a0';
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
}

function drawPlayer() {
  const bob = player.isMoving ? Math.sin(animTime * 14) * 3 : Math.sin(animTime * 3) * 1.5;

  ctx.save();
  ctx.translate(player.x, player.y + bob);

  // Soft arcane shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 16 - bob, 13, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Cloak / body
  ctx.fillStyle = '#6c5ce7';
  ctx.strokeStyle = '#fdcb6e';
  ctx.lineWidth = 2;
  ctx.shadowColor = '#a29bfe';
  ctx.shadowBlur = 12;
  ctx.beginPath();
  ctx.arc(0, 2, player.radius - 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Wizard hood / head
  ctx.fillStyle = '#a29bfe';
  ctx.beginPath();
  ctx.arc(0, -6, 9, 0, Math.PI * 2);
  ctx.fill();

  // Glowing eyes facing movement direction
  ctx.fillStyle = '#fdcb6e';
  ctx.beginPath();
  ctx.arc(player.facingX * 4 - 2, -6 + player.facingY * 2, 1.8, 0, Math.PI * 2);
  ctx.arc(player.facingX * 4 + 2, -6 + player.facingY * 2, 1.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function render(timestamp) {
  try {
    const dt = lastTime ? Math.min((timestamp - lastTime) / 1000, 0.05) : 0;
    lastTime = timestamp;
    animTime = timestamp / 1000;

    if (homeScreen.classList.contains('hidden')) {
      updatePlayer(dt);
      if (!levelWon && timeRemaining > 0) {
        timeRemaining = Math.max(0, timeRemaining - dt);
        const secs = Math.ceil(timeRemaining);
        timerDisplay.textContent = `${secs}s`;
        timerDisplay.style.color = secs <= 15 ? '#ff7675' : 'var(--gold)';
        if (timeRemaining === 0) {
          levelWon = true;
          playTone(140, 0.3, 'sawtooth', 0.15);
          winOverlay.querySelector('h2').textContent = '💀 Game Over';
          winMessage.textContent = 'Time expired! Try again.';
          nextLevelBtn.style.display = 'none';
          winOverlay.classList.remove('hidden');
        }
      }
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawBackground();
    drawFireflies();
    drawGrid();
    drawWalls();
    drawTargets();
    drawStars();
    drawCollectibles();
    drawPortal();
    drawBeam();
    drawEmitter();
    drawMirrors();
    drawHazards();
    drawPlayer();
    drawParticles();
  } catch (err) {
    console.error('Render error:', err);
  }

  requestAnimationFrame(render);
}

// Button listeners
nextLevelBtn.addEventListener('click', () => {
  if (currentLevelIndex < LEVELS.length - 1) {
    loadLevel(currentLevelIndex + 1);
  }
});

replayBtn.addEventListener('click', () => loadLevel(currentLevelIndex));
overlayHomeBtn.addEventListener('click', showHome);
resetBtn.addEventListener('click', () => loadLevel(currentLevelIndex));

function toggleSound() {
  isMuted = !isMuted;
  const label = isMuted ? '🔇 Sound: Off' : '🔊 Sound: On';
  muteBtn.textContent = label;
  homeSoundBtn.textContent = label;
  if (isMuted) {
    stopMusic();
  } else {
    startMusic();
  }
}

function showGame(levelIdx = currentLevelIndex) {
  homeScreen.classList.add('hidden');
  gameScreen.classList.remove('hidden');
  loadLevel(levelIdx);
}

function showHome() {
  gameScreen.classList.add('hidden');
  homeScreen.classList.remove('hidden');
  homeLevelsPanel.classList.add('hidden');
  homeInstructionsPanel.classList.add('hidden');
  homeMenu.classList.remove('hidden');
}

function initHomeLevelGrid() {
  homeLevelGrid.innerHTML = '';
  LEVELS.forEach((lvl, idx) => {
    const btn = document.createElement('button');
    const isLocked = idx > unlockedLevel;
    btn.className = 'level-btn';
    btn.textContent = isLocked ? `🔒 ${idx + 1}` : `${idx + 1}`;
    btn.title = isLocked ? 'Complete previous level to unlock' : lvl.name;
    btn.disabled = isLocked;
    if (isLocked) btn.style.opacity = '0.45';
    btn.addEventListener('click', () => {
      if (isLocked) return;
      playTone(440, 0.08, 'triangle', 0.12);
      showGame(idx);
    });
    homeLevelGrid.appendChild(btn);
  });
}

// Home screen listeners
homePlayBtn.addEventListener('click', () => {
  startMusic();
  playTone(523.25, 0.1, 'triangle', 0.12);
  showGame(0);
});

homeLevelsBtn.addEventListener('click', () => {
  homeMenu.classList.add('hidden');
  homeLevelsPanel.classList.remove('hidden');
});

homeLevelsBack.addEventListener('click', () => {
  homeLevelsPanel.classList.add('hidden');
  homeMenu.classList.remove('hidden');
});

homeInstructionsBtn.addEventListener('click', () => {
  homeMenu.classList.add('hidden');
  homeInstructionsPanel.classList.remove('hidden');
});

homeInstructionsBack.addEventListener('click', () => {
  homeInstructionsPanel.classList.add('hidden');
  homeMenu.classList.remove('hidden');
});

homeSoundBtn.addEventListener('click', toggleSound);
muteBtn.addEventListener('click', toggleSound);
homeBtn.addEventListener('click', showHome);

// Keyboard input handling
window.addEventListener('keydown', (e) => {
  keys[e.key] = true;
  if (homeScreen.classList.contains('hidden')) {
    if (e.key === 'r' || e.key === 'R') {
      loadLevel(currentLevelIndex);
    } else if (e.key === 'm' || e.key === 'M') {
      toggleSound();
    } else if (e.key === 'Escape') {
      showHome();
    } else if (e.key >= '1' && e.key <= String(LEVELS.length)) {
      loadLevel(Number(e.key) - 1);
    }
  }
});

window.addEventListener('keyup', (e) => {
  keys[e.key] = false;
});

// Start game
initHomeLevelGrid();
loadLevel(0);
requestAnimationFrame(render);
