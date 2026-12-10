import { sound } from './sound.js';
import { generateMathTask, OP_LABELS_HU } from './math.js';
import { cloneLevel, LEVELS } from './levels.js';
import { renderGame } from './renderer.js';
import {
  SHOP_ITEMS,
  STICKERS,
  loadProfile,
  saveProfile,
  recordTaskInProfile,
  recordLevelCompletion,
} from './profile.js';

const LOGICAL_HEIGHT = 540;
const GRAVITY = 1350;
const MOVE_SPEED = 265;
const JUMP_VEL = -565;
const SUPER_JUMP_VEL = -690;
const MUSHROOM_VEL = -760;

const PRAISE_FIRST_TRY = [
  'Szuper! Elsőre sikerült!',
  'Ügyes vagy! Csillagos ötös!',
  'Fantasztikus, Juli!',
  'Bravó! Pontos válasz!',
];

const PRAISE_RETRY = [
  'Ügyes vagy! Megtaláltad!',
  'Sikerült! Szép munka!',
  'Nagyszerű, megvan a megoldás!',
];

// DOM Elements
const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

const hud = document.getElementById('hud');
const hudAcorns = document.getElementById('hud-acorns');
const hudSolved = document.getElementById('hud-solved');
const hudStreak = document.getElementById('hud-streak');
const hudStreakVal = document.getElementById('hud-streak-val');
const hudLevelName = document.getElementById('hud-level-name');
const btnSoundToggle = document.getElementById('btn-sound-toggle');
const btnPause = document.getElementById('btn-pause');
const powerupToast = document.getElementById('powerup-toast');

const touchControls = document.getElementById('touch-controls');
const touchLeft = document.getElementById('touch-left');
const touchRight = document.getElementById('touch-right');
const touchJump = document.getElementById('touch-jump');

const startScreen = document.getElementById('start-screen');
const btnStartGame = document.getElementById('btn-start-game');
const touchModeSelect = document.getElementById('touch-mode-select');
const soundSettingBtn = document.getElementById('sound-setting-btn');
const storySettingBtn = document.getElementById('story-setting-btn');
const bankAcornsEl = document.getElementById('bank-acorns');

const btnOpenMap = document.getElementById('btn-open-map');
const btnOpenShop = document.getElementById('btn-open-shop');
const btnOpenParent = document.getElementById('btn-open-parent');

const mathModal = document.getElementById('math-modal');
const mathBadge = document.getElementById('math-badge');
const mathContextTitle = document.getElementById('math-context-title');
const mathStoryBox = document.getElementById('math-story-box');
const mathStoryText = document.getElementById('math-story-text');
const btnReadAloud = document.getElementById('btn-read-aloud');
const mathEquation = document.getElementById('math-equation');
const mathHint = document.getElementById('math-hint');
const mathHintText = document.getElementById('math-hint-text');
const mathHintVisual = document.getElementById('math-hint-visual');
const mathFeedback = document.getElementById('math-feedback');
const mathOptions = document.getElementById('math-options');

const pauseModal = document.getElementById('pause-modal');
const btnResume = document.getElementById('btn-resume');
const btnRestartLevel = document.getElementById('btn-restart-level');
const btnBackMenu = document.getElementById('btn-back-menu');

const victoryModal = document.getElementById('victory-modal');
const victoryStarsEl = document.getElementById('victory-stars');
const victorySubtitle = document.getElementById('victory-subtitle');
const victoryStickerEl = document.getElementById('victory-sticker');
const statAcorns = document.getElementById('stat-acorns');
const statFirstTry = document.getElementById('stat-first-try');
const statTotalSolved = document.getElementById('stat-total-solved');
const opBreakdown = document.getElementById('op-breakdown');
const btnNextLevel = document.getElementById('btn-next-level');
const btnPlayAgain = document.getElementById('btn-play-again');
const btnVictoryMenu = document.getElementById('btn-victory-menu');

const mapModal = document.getElementById('map-modal');
const mapGrid = document.getElementById('map-grid');
const btnCloseMap = document.getElementById('btn-close-map');

const shopModal = document.getElementById('shop-modal');
const shopBalance = document.getElementById('shop-balance');
const shopCosmeticsPane = document.getElementById('shop-cosmetics-pane');
const shopStickersPane = document.getElementById('shop-stickers-pane');
const btnCloseShop = document.getElementById('btn-close-shop');

const parentModal = document.getElementById('parent-modal');
const parentStatsBody = document.getElementById('parent-stats-body');
const btnResetStats = document.getElementById('btn-reset-stats');
const btnCloseParent = document.getElementById('btn-close-parent');

// Persistent Settings & Profile
const settings = loadSettings();
let profile = loadProfile();
sound.enabled = settings.soundEnabled;

// Game State
const input = { left: false, right: false, jump: false, jumpPressed: false };
let viewW = window.innerWidth;
let viewH = window.innerHeight;
let dpr = Math.min(window.devicePixelRatio || 1, 2);

const state = {
  mode: 'menu', // 'menu' | 'playing' | 'math' | 'paused' | 'victory'
  levelIndex: 0,
  level: cloneLevel(0),
  cameraX: 0,
  time: 0,
  acorns: 0,
  solvedCount: 0,
  firstTryCount: 0,
  streak: 0,
  equipped: profile.equipped,
  opStats: {
    addition: { total: 0, firstTry: 0 },
    subtraction: { total: 0, firstTry: 0 },
    complementation: { total: 0, firstTry: 0 },
  },
  particles: [],
  floatingTexts: [],
  player: createPlayer(80, 390),
  activeChallenge: null,
};

function createPlayer(x, y) {
  return {
    x,
    y,
    w: 38,
    h: 46,
    vx: 0,
    vy: 0,
    facing: 1,
    onGround: false,
    invulnTimer: 0,
    superJumpTimer: 0,
    magnetTimer: 0,
    goalWarnCooldown: 0,
    lastSafeX: x,
    lastSafeY: y,
  };
}

function loadSettings() {
  try {
    const raw = localStorage.getItem('juli_mokica_settings');
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        range: [5, 10, 20].includes(parsed.range) ? parsed.range : 10,
        ops: Array.isArray(parsed.ops) && parsed.ops.length > 0 ? parsed.ops : ['addition', 'subtraction', 'complementation'],
        touchMode: ['auto', 'on', 'off'].includes(parsed.touchMode) ? parsed.touchMode : 'auto',
        soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
        storyEnabled: typeof parsed.storyEnabled === 'boolean' ? parsed.storyEnabled : true,
      };
    }
  } catch {
    // ignore storage errors
  }
  return {
    range: 10,
    ops: ['addition', 'subtraction', 'complementation'],
    touchMode: 'auto',
    soundEnabled: true,
    storyEnabled: true,
  };
}

function saveSettings() {
  try {
    localStorage.setItem('juli_mokica_settings', JSON.stringify(settings));
  } catch {
    // ignore storage errors
  }
}

// Sync UI with settings & profile
function syncSettingsUI() {
  document.querySelectorAll('.seg-btn[data-range]').forEach((btn) => {
    btn.classList.toggle('active', Number(btn.dataset.range) === settings.range);
  });
  document.querySelectorAll('.op-btn[data-op]').forEach((btn) => {
    btn.classList.toggle('active', settings.ops.includes(btn.dataset.op));
  });
  touchModeSelect.value = settings.touchMode;
  sound.enabled = settings.soundEnabled;
  btnSoundToggle.textContent = settings.soundEnabled ? '🔊' : '🔇';
  soundSettingBtn.textContent = settings.soundEnabled ? '🔊 Be' : '🔇 Ki';
  soundSettingBtn.classList.toggle('active', settings.soundEnabled);
  storySettingBtn.textContent = settings.storyEnabled ? '📖 Be' : '📖 Ki';
  storySettingBtn.classList.toggle('active', settings.storyEnabled);
  bankAcornsEl.textContent = profile.totalAcorns;
  state.equipped = profile.equipped;
  updateTouchVisibility();
}

function isTouchDevice() {
  return window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window || navigator.maxTouchPoints > 0;
}

function updateTouchVisibility() {
  if (state.mode !== 'playing') {
    touchControls.classList.add('hidden');
    return;
  }
  const show =
    settings.touchMode === 'on' || (settings.touchMode === 'auto' && isTouchDevice());
  touchControls.classList.toggle('hidden', !show);
}

// Settings Event Listeners
document.querySelectorAll('.seg-btn[data-range]').forEach((btn) => {
  btn.addEventListener('click', () => {
    settings.range = Number(btn.dataset.range);
    saveSettings();
    syncSettingsUI();
  });
});

document.querySelectorAll('.op-btn[data-op]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const op = btn.dataset.op;
    if (settings.ops.includes(op)) {
      if (settings.ops.length > 1) {
        settings.ops = settings.ops.filter((o) => o !== op);
      }
    } else {
      settings.ops = [...settings.ops, op];
    }
    saveSettings();
    syncSettingsUI();
  });
});

touchModeSelect.addEventListener('change', () => {
  settings.touchMode = touchModeSelect.value;
  saveSettings();
  syncSettingsUI();
});

function toggleSound() {
  settings.soundEnabled = !settings.soundEnabled;
  saveSettings();
  syncSettingsUI();
}

soundSettingBtn.addEventListener('click', toggleSound);
btnSoundToggle.addEventListener('click', toggleSound);

storySettingBtn.addEventListener('click', () => {
  settings.storyEnabled = !settings.storyEnabled;
  saveSettings();
  syncSettingsUI();
});

// Navigation & Level Management
function startLevel(index, keepAcorns = false) {
  state.levelIndex = index % LEVELS.length;
  state.level = cloneLevel(state.levelIndex);
  state.player = createPlayer(state.level.spawn.x, state.level.spawn.y);
  state.cameraX = 0;
  state.particles = [];
  state.floatingTexts = [];
  if (!keepAcorns) {
    state.acorns = 0;
  }
  state.solvedCount = 0;
  state.firstTryCount = 0;
  state.streak = 0;
  state.opStats = {
    addition: { total: 0, firstTry: 0 },
    subtraction: { total: 0, firstTry: 0 },
    complementation: { total: 0, firstTry: 0 },
  };
  state.mode = 'playing';

  startScreen.classList.add('hidden');
  mapModal.classList.add('hidden');
  shopModal.classList.add('hidden');
  parentModal.classList.add('hidden');
  pauseModal.classList.add('hidden');
  victoryModal.classList.add('hidden');
  mathModal.classList.add('hidden');
  hud.classList.remove('hidden');

  updateHUD();
  updateTouchVisibility();
}

function updateHUD() {
  const totalTasks = state.level.blocks.length + state.level.guardians.length + 1;
  hudAcorns.textContent = state.acorns;
  hudSolved.textContent = `${state.solvedCount}/${totalTasks}`;
  hudLevelName.textContent = state.level.name;
  if (state.streak >= 2) {
    hudStreakVal.textContent = state.streak;
    hudStreak.classList.remove('hidden');
  } else {
    hudStreak.classList.add('hidden');
  }
}

let toastTimer = null;
function showToast(msg) {
  powerupToast.textContent = msg;
  powerupToast.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    powerupToast.classList.add('hidden');
  }, 2600);
}

function addAcorns(amount) {
  state.acorns += amount;
  profile.totalAcorns += amount;
  saveProfile(profile);
  bankAcornsEl.textContent = profile.totalAcorns;
}

btnStartGame.addEventListener('click', () => startLevel(0, false));
btnPause.addEventListener('click', () => {
  if (state.mode === 'playing') {
    state.mode = 'paused';
    pauseModal.classList.remove('hidden');
    updateTouchVisibility();
  }
});
btnResume.addEventListener('click', () => {
  if (state.mode === 'paused') {
    pauseModal.classList.add('hidden');
    state.mode = 'playing';
    updateTouchVisibility();
  }
});
btnRestartLevel.addEventListener('click', () => startLevel(state.levelIndex, false));
btnBackMenu.addEventListener('click', () => {
  pauseModal.classList.add('hidden');
  hud.classList.add('hidden');
  startScreen.classList.remove('hidden');
  state.mode = 'menu';
  syncSettingsUI();
});

btnNextLevel.addEventListener('click', () => startLevel(state.levelIndex + 1, true));
btnPlayAgain.addEventListener('click', () => startLevel(state.levelIndex, false));
btnVictoryMenu.addEventListener('click', () => {
  victoryModal.classList.add('hidden');
  hud.classList.add('hidden');
  startScreen.classList.remove('hidden');
  state.mode = 'menu';
  syncSettingsUI();
});

// Hub Modals: Level Map, Shop/Stickers, Parent Corner
btnOpenMap.addEventListener('click', () => {
  renderMapModal();
  mapModal.classList.remove('hidden');
});
btnCloseMap.addEventListener('click', () => mapModal.classList.add('hidden'));

function renderMapModal() {
  mapGrid.innerHTML = '';
  LEVELS.forEach((lvl, idx) => {
    const stars = profile.levelStars[lvl.id] || 0;
    const starText = '⭐'.repeat(stars) + '☆'.repeat(3 - stars);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'map-level-btn';
    btn.innerHTML = `<span class="map-level-name">${lvl.name}</span><span class="map-level-stars">${starText}</span>`;
    btn.addEventListener('click', () => startLevel(idx, false));
    mapGrid.appendChild(btn);
  });
}

btnOpenShop.addEventListener('click', () => {
  renderShopModal();
  shopModal.classList.remove('hidden');
});
btnCloseShop.addEventListener('click', () => {
  shopModal.classList.add('hidden');
  syncSettingsUI();
});

document.querySelectorAll('.tab-btn[data-tab]').forEach((tab) => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn[data-tab]').forEach((t) => t.classList.remove('active'));
    tab.classList.add('active');
    const isCosmetics = tab.dataset.tab === 'cosmetics';
    shopCosmeticsPane.classList.toggle('hidden', !isCosmetics);
    shopStickersPane.classList.toggle('hidden', isCosmetics);
  });
});

function renderShopModal() {
  shopBalance.textContent = `${profile.totalAcorns} 🌰`;
  shopCosmeticsPane.innerHTML = '';

  SHOP_ITEMS.forEach((item) => {
    const owned = profile.unlockedItems.includes(item.id);
    const isEquipped = profile.equipped[item.slot] === item.id;

    const card = document.createElement('div');
    card.className = `shop-item${isEquipped ? ' equipped' : ''}`;
    card.innerHTML = `
      <span class="shop-icon">${item.icon}</span>
      <strong>${item.name}</strong>
    `;

    const actionBtn = document.createElement('button');
    actionBtn.type = 'button';
    actionBtn.className = `shop-action-btn${owned ? ' owned' : ''}`;

    if (isEquipped) {
      actionBtn.textContent = 'Levétel';
      actionBtn.addEventListener('click', () => {
        profile.equipped[item.slot] = null;
        saveProfile(profile);
        renderShopModal();
        syncSettingsUI();
      });
    } else if (owned) {
      actionBtn.textContent = 'Felvétel';
      actionBtn.addEventListener('click', () => {
        profile.equipped[item.slot] = item.id;
        saveProfile(profile);
        renderShopModal();
        syncSettingsUI();
      });
    } else {
      actionBtn.textContent = `${item.price} 🌰`;
      actionBtn.disabled = profile.totalAcorns < item.price;
      actionBtn.addEventListener('click', () => {
        if (profile.totalAcorns >= item.price) {
          profile.totalAcorns -= item.price;
          profile.unlockedItems.push(item.id);
          profile.equipped[item.slot] = item.id;
          sound.correct();
          saveProfile(profile);
          renderShopModal();
          syncSettingsUI();
        }
      });
    }

    card.appendChild(actionBtn);
    shopCosmeticsPane.appendChild(card);
  });

  shopStickersPane.innerHTML = '';
  STICKERS.forEach((st) => {
    const unlocked = profile.unlockedStickers.includes(st.levelId);
    const card = document.createElement('div');
    card.className = `sticker-card${unlocked ? '' : ' locked'}`;
    card.innerHTML = `
      <span class="sticker-icon">${unlocked ? st.icon : '❓'}</span>
      <strong>${unlocked ? st.name : `${st.levelId}. pálya`}</strong>
      <p class="sticker-fact">${unlocked ? st.fact : 'Teljesítsd a pályát a feloldáshoz!'}</p>
    `;
    shopStickersPane.appendChild(card);
  });
}

btnOpenParent.addEventListener('click', () => {
  renderParentModal();
  parentModal.classList.remove('hidden');
});
btnCloseParent.addEventListener('click', () => parentModal.classList.add('hidden'));
btnResetStats.addEventListener('click', () => {
  profile.opHistory = {
    addition: { total: 0, firstTry: 0 },
    subtraction: { total: 0, firstTry: 0 },
    complementation: { total: 0, firstTry: 0 },
  };
  profile.rangeHistory = {
    5: { total: 0, firstTry: 0 },
    10: { total: 0, firstTry: 0 },
    20: { total: 0, firstTry: 0 },
  };
  profile.missedQueue = [];
  saveProfile(profile);
  renderParentModal();
});

function renderParentModal() {
  parentStatsBody.innerHTML = '';

  const addSection = (title, entries) => {
    const h = document.createElement('div');
    h.className = 'parent-section-title';
    h.textContent = title;
    parentStatsBody.appendChild(h);

    entries.forEach(([label, data]) => {
      const pct = data.total > 0 ? Math.round((data.firstTry / data.total) * 100) : 0;
      const row = document.createElement('div');
      row.className = 'parent-row';
      row.innerHTML = `
        <div class="parent-row-top">
          <span>${label}</span>
          <span>${data.total > 0 ? `${data.firstTry}/${data.total} (${pct}%)` : 'Még nincs adat'}</span>
        </div>
        <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
      `;
      parentStatsBody.appendChild(row);
    });
  };

  addSection('Műveletek szerint', [
    ['Összeadás (+)', profile.opHistory.addition || { total: 0, firstTry: 0 }],
    ['Kivonás (−)', profile.opHistory.subtraction || { total: 0, firstTry: 0 }],
    ['Pótlás (?)', profile.opHistory.complementation || { total: 0, firstTry: 0 }],
  ]);

  addSection('Számkörök szerint', [
    ['1–5 számkör', profile.rangeHistory['5'] || { total: 0, firstTry: 0 }],
    ['1–10 számkör', profile.rangeHistory['10'] || { total: 0, firstTry: 0 }],
    ['1–20 számkör', profile.rangeHistory['20'] || { total: 0, firstTry: 0 }],
  ]);
}

// Keyboard Controls
window.addEventListener('keydown', (e) => {
  if (state.mode === 'math') {
    if (['Digit1', 'Digit2', 'Digit3', 'Digit4'].includes(e.code)) {
      const idx = Number(e.code.replace('Digit', '')) - 1;
      const btn = mathOptions.children[idx];
      if (btn && !btn.disabled) btn.click();
    }
    return;
  }

  if (e.code === 'Escape') {
    if (state.mode === 'playing') {
      btnPause.click();
    } else if (state.mode === 'paused') {
      btnResume.click();
    }
    return;
  }

  if (e.code === 'ArrowLeft' || e.code === 'KeyA') input.left = true;
  if (e.code === 'ArrowRight' || e.code === 'KeyD') input.right = true;
  if (e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'Space') {
    if (!input.jump) input.jumpPressed = true;
    input.jump = true;
    if (state.mode === 'playing') e.preventDefault();
  }
});

window.addEventListener('keyup', (e) => {
  if (e.code === 'ArrowLeft' || e.code === 'KeyA') input.left = false;
  if (e.code === 'ArrowRight' || e.code === 'KeyD') input.right = false;
  if (e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'Space') input.jump = false;
});

// Multi-touch / Pointer Controls
function bindTouchButton(el, key) {
  const press = (e) => {
    e.preventDefault();
    if (key === 'jump' && !input.jump) {
      input.jumpPressed = true;
    }
    input[key] = true;
    el.classList.add('pressed');
  };
  const release = (e) => {
    e.preventDefault();
    input[key] = false;
    el.classList.remove('pressed');
  };

  el.addEventListener('pointerdown', press);
  el.addEventListener('pointerup', release);
  el.addEventListener('pointercancel', release);
  el.addEventListener('pointerleave', release);
}

bindTouchButton(touchLeft, 'left');
bindTouchButton(touchRight, 'right');
bindTouchButton(touchJump, 'jump');

// Canvas Resize
function handleResize() {
  viewW = window.innerWidth;
  viewH = window.innerHeight;
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(viewW * dpr);
  canvas.height = Math.floor(viewH * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  updateTouchVisibility();
}

window.addEventListener('resize', handleResize);
handleResize();

// Read-Aloud Support (Web Speech API, Hungarian)
btnReadAloud.addEventListener('click', () => {
  if (!('speechSynthesis' in window) || !state.activeChallenge) return;
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(state.activeChallenge.task.storyText || state.activeChallenge.task.equation);
  utter.lang = 'hu-HU';
  utter.rate = 0.92;
  window.speechSynthesis.speak(utter);
});

// Math Challenge System
function openMathChallenge(type, targetObj) {
  state.mode = 'math';
  state.player.vx = 0;
  state.player.vy = 0;
  input.left = false;
  input.right = false;
  input.jump = false;
  input.jumpPressed = false;
  touchLeft.classList.remove('pressed');
  touchRight.classList.remove('pressed');
  touchJump.classList.remove('pressed');
  updateTouchVisibility();

  const task = generateMathTask(settings.range, settings.ops, {
    includeStories: settings.storyEnabled,
    missedQueue: profile.missedQueue,
  });

  state.activeChallenge = {
    type,
    targetObj,
    task,
    attempts: 0,
    resolved: false,
  };

  if (type === 'block') {
    mathBadge.textContent = '❓ Rejtélyes doboz';
    mathContextTitle.textContent = 'Oldd meg a feladatot a jutalomért!';
  } else if (type === 'guardian') {
    mathBadge.textContent = '🦔 Alvó sün';
    mathContextTitle.textContent = 'Ébreszd fel a sünit a helyes válasszal!';
  } else {
    mathBadge.textContent = '🌳 Tölgyfa-kapu';
    mathContextTitle.textContent = 'Utolsó feladat a pálya teljesítéséhez!';
  }

  if (task.storyText) {
    mathStoryText.textContent = task.storyText;
    mathStoryBox.classList.remove('hidden');
  } else {
    mathStoryBox.classList.add('hidden');
  }

  mathEquation.textContent = task.equation;
  mathHint.classList.add('hidden');
  mathFeedback.textContent = '';
  mathFeedback.className = 'math-feedback';
  mathOptions.innerHTML = '';

  task.options.forEach((opt) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'answer-btn';
    btn.textContent = opt;
    btn.addEventListener('click', () => handleMathAnswer(opt, btn));
    mathOptions.appendChild(btn);
  });

  mathModal.classList.remove('hidden');
}

// Ten-Frame / Five-Frame Visual Hints
function renderVisualHint(task) {
  mathHintText.textContent = task.hintText;
  mathHintVisual.innerHTML = '';

  const wrap = document.createElement('div');
  wrap.className = 'ten-frames-wrap';

  const frameSize = task.maxRange <= 5 ? 5 : 10;
  const numFrames = task.total > 10 ? 2 : 1;

  // Build cell states up to numFrames * frameSize
  const cells = [];
  if (task.op === 'addition') {
    for (let i = 0; i < task.a; i++) cells.push({ icon: '🌰', cls: '' });
    for (let i = 0; i < task.b; i++) cells.push({ icon: '🟡', cls: '' });
  } else if (task.op === 'subtraction') {
    for (let i = 0; i < task.a; i++) {
      const isCrossed = i >= task.a - task.b;
      cells.push({ icon: '🌰', cls: isCrossed ? 'crossed' : '' });
    }
  } else {
    for (let i = 0; i < task.a; i++) cells.push({ icon: '🌰', cls: '' });
    for (let i = 0; i < task.answer; i++) cells.push({ icon: '⭕', cls: 'target-slot' });
  }

  for (let f = 0; f < numFrames; f++) {
    const frame = document.createElement('div');
    frame.className = `ten-frame${frameSize === 5 ? ' five-frame' : ''}`;
    for (let c = 0; c < frameSize; c++) {
      const idx = f * frameSize + c;
      const cell = document.createElement('div');
      const data = cells[idx];
      cell.className = `tf-cell${data && data.cls ? ' ' + data.cls : ''}`;
      cell.textContent = data ? data.icon : '';
      frame.appendChild(cell);
    }
    wrap.appendChild(frame);
  }

  mathHintVisual.appendChild(wrap);
  mathHint.classList.remove('hidden');
}

function handleMathAnswer(chosen, btn) {
  const challenge = state.activeChallenge;
  if (!challenge || challenge.resolved) return;

  const { task } = challenge;
  challenge.attempts += 1;

  if (chosen === task.answer) {
    challenge.resolved = true;
    btn.classList.add('correct');
    sound.correct();

    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }

    const isFirstTry = challenge.attempts === 1;
    state.solvedCount += 1;
    if (isFirstTry) {
      state.firstTryCount += 1;
      state.streak += 1;
    } else {
      state.streak = 0;
    }

    state.opStats[task.op].total += 1;
    if (isFirstTry) state.opStats[task.op].firstTry += 1;
    recordTaskInProfile(profile, task, isFirstTry);

    let bonusAcorns = isFirstTry ? 3 : 1;
    let streakMsg = '';
    if (isFirstTry && state.streak >= 3 && state.streak % 3 === 0) {
      bonusAcorns += 2;
      streakMsg = ` 🔥 ${state.streak}x Sorozat!`;
    }

    addAcorns(bonusAcorns);
    updateHUD();

    const praiseList = isFirstTry ? PRAISE_FIRST_TRY : PRAISE_RETRY;
    const praise = praiseList[Math.floor(Math.random() * praiseList.length)];
    mathFeedback.textContent = `${praise} (+${bonusAcorns} makk)${streakMsg}`;
    mathFeedback.className = 'math-feedback success';

    Array.from(mathOptions.children).forEach((b) => (b.disabled = true));

    setTimeout(() => {
      mathModal.classList.add('hidden');
      completeChallengeEffect(challenge);
    }, 850);
  } else {
    state.streak = 0;
    updateHUD();
    btn.classList.add('wrong');
    btn.disabled = true;
    sound.wrong();
    mathFeedback.textContent = 'Majdnem! Számold meg a tízes keretben, és próbáld újra!';
    mathFeedback.className = 'math-feedback try-again';
    renderVisualHint(task);
  }
}

function completeChallengeEffect(challenge) {
  const { type, targetObj } = challenge;

  if (type === 'block') {
    targetObj.used = true;
    spawnSparkles(targetObj.x + 22, targetObj.y + 10, '#f59e0b', 14);
    addFloatingText(targetObj.x + 22, targetObj.y - 10, '+Makk!', '#d97706');

    if (targetObj.reward === 'superjump') {
      state.player.superJumpTimer = 10;
      showToast('🦘 Szuper Ugrás aktiválva 10 másodpercre!');
    } else if (targetObj.reward === 'magnet') {
      state.player.magnetTimer = 10;
      showToast('🧲 Makk-mágnes aktiválva 10 másodpercre!');
    }
    state.mode = 'playing';
    updateTouchVisibility();
  } else if (type === 'guardian') {
    targetObj.awake = true;
    spawnSparkles(targetObj.x + 24, targetObj.y + 10, '#22c55e', 14);
    addFloatingText(targetObj.x + 24, targetObj.y - 10, 'Jó utat!', '#15803d');
    state.mode = 'playing';
    updateTouchVisibility();
  } else if (type === 'goal') {
    sound.victory();
    showVictoryModal();
  }
}

function showVictoryModal() {
  state.mode = 'victory';
  updateTouchVisibility();

  const accuracy =
    state.solvedCount > 0 ? Math.round((state.firstTryCount / state.solvedCount) * 100) : 100;

  const hadSticker = profile.unlockedStickers.includes(state.level.id);
  const stars = recordLevelCompletion(profile, state.level.id, accuracy);

  victoryStarsEl.textContent = '⭐'.repeat(stars) + '☆'.repeat(3 - stars);
  victorySubtitle.textContent = `${state.level.name} teljesítve!`;
  statAcorns.textContent = state.acorns;
  statFirstTry.textContent = `${accuracy}%`;
  statTotalSolved.textContent = state.solvedCount;

  const sticker = STICKERS.find((s) => s.levelId === state.level.id);
  if (!hadSticker && sticker) {
    victoryStickerEl.textContent = `🎉 Új matrica feloldva: ${sticker.icon} ${sticker.name}!`;
    victoryStickerEl.classList.remove('hidden');
  } else {
    victoryStickerEl.classList.add('hidden');
  }

  opBreakdown.innerHTML = '';
  for (const [op, data] of Object.entries(state.opStats)) {
    if (data.total > 0) {
      const pill = document.createElement('span');
      pill.className = 'breakdown-pill';
      pill.textContent = `${OP_LABELS_HU[op]}: ${data.firstTry}/${data.total} elsőre`;
      opBreakdown.appendChild(pill);
    }
  }

  victoryModal.classList.remove('hidden');
}

// Particles & Floating Text
function spawnSparkles(x, y, color, count = 10) {
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
    const speed = 60 + Math.random() * 110;
    state.particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 40,
      size: 3 + Math.random() * 3,
      color,
      life: 0.55 + Math.random() * 0.25,
      maxLife: 0.8,
    });
  }
}

function addFloatingText(x, y, text, color) {
  state.floatingTexts.push({
    x,
    y,
    text,
    color,
    life: 0.9,
    maxLife: 0.9,
  });
}

function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function updateGame(dt) {
  state.time += dt;

  state.particles = state.particles.filter((pt) => {
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.vy += 260 * dt;
    pt.life -= dt;
    return pt.life > 0;
  });

  state.floatingTexts = state.floatingTexts.filter((ft) => {
    ft.y -= 38 * dt;
    ft.life -= dt;
    return ft.life > 0;
  });

  if (state.mode !== 'playing') {
    input.jumpPressed = false;
    return;
  }

  const p = state.player;
  const lvl = state.level;

  if (p.invulnTimer > 0) p.invulnTimer -= dt;
  if (p.superJumpTimer > 0) p.superJumpTimer -= dt;
  if (p.magnetTimer > 0) p.magnetTimer -= dt;
  if (p.goalWarnCooldown > 0) p.goalWarnCooldown -= dt;

  if (input.left && !input.right) {
    p.vx = -MOVE_SPEED;
    p.facing = -1;
  } else if (input.right && !input.left) {
    p.vx = MOVE_SPEED;
    p.facing = 1;
  } else {
    p.vx *= 0.72;
    if (Math.abs(p.vx) < 8) p.vx = 0;
  }

  if (input.jumpPressed && p.onGround) {
    p.vy = p.superJumpTimer > 0 ? SUPER_JUMP_VEL : JUMP_VEL;
    p.onGround = false;
    sound.jump();
    spawnSparkles(p.x + p.w / 2, p.y + p.h, '#ffffff', 5);
  }
  input.jumpPressed = false;

  p.vy += GRAVITY * dt;
  if (p.vy > 820) p.vy = 820;

  p.x += p.vx * dt;
  if (p.x < 0) p.x = 0;
  if (p.x + p.w > lvl.width) p.x = lvl.width - p.w;

  for (const b of lvl.blocks) {
    const bRect = { x: b.x, y: b.y, w: b.size, h: b.size };
    if (rectsOverlap(p, bRect)) {
      if (!b.used) {
        sound.blockBump();
        openMathChallenge('block', b);
        return;
      }
      if (p.vx > 0) p.x = b.x - p.w;
      else if (p.vx < 0) p.x = b.x + b.size;
    } else if (!b.used && p.x + p.w >= b.x + b.size) {
      p.x = b.x + b.size - p.w;
      p.vx = 0;
      sound.blockBump();
      openMathChallenge('block', b);
      return;
    }
  }

  const prevY = p.y;
  p.y += p.vy * dt;
  p.onGround = false;

  for (const plat of lvl.platforms) {
    if (p.x + p.w > plat.x + 4 && p.x < plat.x + plat.w - 4) {
      if (p.vy >= 0 && prevY + p.h <= plat.y + 12 && p.y + p.h >= plat.y) {
        p.y = plat.y - p.h;
        p.vy = 0;
        p.onGround = true;
        if (plat.type === 'ground') {
          p.lastSafeX = Math.max(plat.x + 12, Math.min(p.x, plat.x + plat.w - p.w - 12));
          p.lastSafeY = plat.y - p.h;
        }
      }
    }
  }

  for (const b of lvl.blocks) {
    const bRect = { x: b.x, y: b.y, w: b.size, h: b.size };
    if (rectsOverlap(p, bRect)) {
      if (p.vy < 0 && prevY >= b.y + b.size - 10) {
        p.y = b.y + b.size;
        p.vy = 40;
        if (!b.used) {
          sound.blockBump();
          openMathChallenge('block', b);
          return;
        }
      } else if (p.vy >= 0 && prevY + p.h <= b.y + 12) {
        p.y = b.y - p.h;
        p.vy = 0;
        p.onGround = true;
      }
    }
  }

  for (const m of lvl.mushrooms) {
    if (m.bounceAnim > 0) m.bounceAnim = Math.max(0, m.bounceAnim - dt * 4);
    if (p.vy >= 0 && rectsOverlap(p, m)) {
      p.vy = MUSHROOM_VEL;
      p.onGround = false;
      m.bounceAnim = 1;
      sound.bounce();
      spawnSparkles(m.x + m.w / 2, m.y, '#ef4444', 8);
    }
  }

  // Sleepy Hedgehog Guardians (unbypassable until solved!)
  for (const g of lvl.guardians) {
    if (!g.awake && p.x + p.w >= g.x) {
      p.x = g.x - p.w;
      p.vx = 0;
      openMathChallenge('guardian', g);
      return;
    }
  }

  for (const a of lvl.acorns) {
    if (a.collected) continue;
    const dx = p.x + p.w / 2 - a.x;
    const dy = p.y + p.h / 2 - a.y;
    const dist = Math.hypot(dx, dy);

    if (p.magnetTimer > 0 && dist < 170) {
      a.x += (dx / Math.max(1, dist)) * 340 * dt;
      a.y += (dy / Math.max(1, dist)) * 340 * dt;
    }

    if (dist < 30) {
      a.collected = true;
      addAcorns(1);
      sound.acorn();
      updateHUD();
      spawnSparkles(a.x, a.y, '#eab308', 6);
    }
  }

  for (const beetle of lvl.beetles) {
    beetle.x += beetle.speed * beetle.dir * dt;
    if (beetle.x <= beetle.minX) {
      beetle.x = beetle.minX;
      beetle.dir = 1;
    } else if (beetle.x >= beetle.maxX) {
      beetle.x = beetle.maxX;
      beetle.dir = -1;
    }

    const beetleRect = { x: beetle.x - 14, y: beetle.y, w: 28, h: 24 };
    if (p.invulnTimer <= 0 && rectsOverlap(p, beetleRect)) {
      if (p.vy > 0 && prevY + p.h <= beetle.y + 12) {
        p.vy = -380;
        sound.bounce();
        spawnSparkles(beetle.x, beetle.y, '#e11d48', 8);
      } else {
        p.invulnTimer = 1.2;
        p.vy = -260;
        p.vx = p.x < beetle.x ? -180 : 180;
        sound.bumpHazard();
        addFloatingText(p.x + p.w / 2, p.y - 10, 'Hoppá!', '#dc2626');
      }
    }
  }

  if (p.y > LOGICAL_HEIGHT + 20) {
    sound.bumpHazard();
    p.x = p.lastSafeX;
    p.y = p.lastSafeY - 12;
    p.vx = 0;
    p.vy = 0;
    p.invulnTimer = 1.2;
    addFloatingText(p.x + p.w / 2, p.y - 10, 'Hoppá! Vissza a partra!', '#0284c7');
  }

  // Goal Oak Tree (all tasks on the level must be solved first!)
  if (p.x + p.w >= lvl.goal.x) {
    p.x = lvl.goal.x - p.w;
    p.vx = 0;
    const remaining =
      lvl.blocks.filter((b) => !b.used).length +
      lvl.guardians.filter((g) => !g.awake).length;

    if (remaining > 0) {
      if (!p.goalWarnCooldown || p.goalWarnCooldown <= 0) {
        sound.wrong();
        showToast(`❓ Még ${remaining} feladat vár rád a pályán! Oldd meg mindet!`);
        addFloatingText(p.x + p.w / 2, p.y - 12, `Még ${remaining} feladat!`, '#b45309');
        p.goalWarnCooldown = 2.0;
      }
      return;
    }

    openMathChallenge('goal', lvl.goal);
    return;
  }

  const scale = viewH / LOGICAL_HEIGHT;
  const logicalW = viewW / scale;
  const targetCamX = Math.max(0, Math.min(p.x - logicalW * 0.35, lvl.width - logicalW));
  state.cameraX += (targetCamX - state.cameraX) * Math.min(1, dt * 8);
}

let lastTime = performance.now();
function loop(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;

  updateGame(dt);

  const scale = viewH / LOGICAL_HEIGHT;
  renderGame(ctx, viewW, viewH, scale, state);

  requestAnimationFrame(loop);
}

syncSettingsUI();
requestAnimationFrame(loop);
