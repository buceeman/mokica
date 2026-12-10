// Persistent player profile: acorn bank, stars per level, shop cosmetics, stickers, and learning stats

const STORAGE_KEY = 'juli_mokica_profile_v1';

export const SHOP_ITEMS = [
  { id: 'crown', name: 'Virágkorona', icon: '🌸', price: 45, slot: 'hat' },
  { id: 'scarf', name: 'Piros sál', icon: '🧣', price: 60, slot: 'neck' },
  { id: 'explorer', name: 'Felfedező kalap', icon: '👒', price: 75, slot: 'hat' },
  { id: 'butterfly', name: 'Pillangó barát', icon: '🦋', price: 105, slot: 'companion' },
  { id: 'bird', name: 'Kismadár barát', icon: '🐦', price: 135, slot: 'companion' },
];

export const STICKERS = [
  { levelId: 1, icon: '🐿️', name: 'Juli a mókus', fact: 'A mókusok télen is emlékeznek, hova rejtették a makkokat!' },
  { levelId: 2, icon: '🦔', name: 'Álmos Sün', fact: 'Egy sünön több ezer tüske van, amelyek megvédik őt.' },
  { levelId: 3, icon: '🦉', name: 'Bölcs Bagoly', fact: 'A baglyok majdnem körbe tudják fordítani a fejüket!' },
  { levelId: 4, icon: '🦋', name: 'Réti Pillangó', fact: 'A pillangók a lábaikkal is érzik a virágok ízét.' },
  { levelId: 5, icon: '🐸', name: 'Pataki Béka', fact: 'A békák nagyot tudnak ugrani a hátsó lábaikkal.' },
  { levelId: 6, icon: '🦊', name: 'Ravasz Róka', fact: 'A róka bozontos farka télen meleg takaróként szolgál.' },
  { levelId: 7, icon: '🐞', name: 'Katica Bogár', fact: 'A katicák nagyon hasznosak, mert megvédik a növényeket.' },
  { levelId: 8, icon: '🦌', name: 'Erdei Őzike', fact: 'Az őzek kiválóan hallanak, és nagyon gyorsan futnak.' },
  { levelId: 9, icon: '🐇', name: 'Ugró Nyuszi', fact: 'A nyuszik hosszú füle segít meghallani minden neszt.' },
  { levelId: 10, icon: '🌳', name: 'Nagy Tölgyfa', fact: 'Egy öreg tölgyfa több száz állatnak ad otthont!' },
];

function defaultProfile() {
  return {
    totalAcorns: 0,
    levelStars: {},
    unlockedItems: [],
    equipped: { hat: null, neck: null, companion: null },
    unlockedStickers: [],
    missedQueue: [],
    opHistory: {
      addition: { total: 0, firstTry: 0 },
      subtraction: { total: 0, firstTry: 0 },
      complementation: { total: 0, firstTry: 0 },
    },
    rangeHistory: {
      5: { total: 0, firstTry: 0 },
      10: { total: 0, firstTry: 0 },
      20: { total: 0, firstTry: 0 },
    },
  };
}

export function loadProfile() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return { ...defaultProfile(), ...parsed };
    }
  } catch {
    // ignore storage errors
  }
  return defaultProfile();
}

export function saveProfile(profile) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // ignore storage errors
  }
}

export function recordTaskInProfile(profile, task, isFirstTry) {
  if (!profile.opHistory[task.op]) {
    profile.opHistory[task.op] = { total: 0, firstTry: 0 };
  }
  profile.opHistory[task.op].total += 1;
  if (isFirstTry) profile.opHistory[task.op].firstTry += 1;

  const rKey = String(task.maxRange);
  if (!profile.rangeHistory[rKey]) {
    profile.rangeHistory[rKey] = { total: 0, firstTry: 0 };
  }
  profile.rangeHistory[rKey].total += 1;
  if (isFirstTry) profile.rangeHistory[rKey].firstTry += 1;

  if (!isFirstTry) {
    // Add to adaptive retry queue if not already there
    const exists = profile.missedQueue.some((m) => m.equation === task.equation);
    if (!exists) {
      profile.missedQueue.push({
        op: task.op,
        maxRange: task.maxRange,
        a: task.a,
        b: task.b,
        total: task.total,
        answer: task.answer,
        equation: task.equation,
        hintText: task.hintText,
      });
      if (profile.missedQueue.length > 6) {
        profile.missedQueue.shift();
      }
    }
  } else if (task.isRetryFromQueue) {
    // Mastered! Remove from queue
    profile.missedQueue = profile.missedQueue.filter((m) => m.equation !== task.equation);
  }

  saveProfile(profile);
}

export function recordLevelCompletion(profile, levelId, accuracyPercent) {
  const stars = accuracyPercent >= 90 ? 3 : accuracyPercent >= 65 ? 2 : 1;
  const prev = profile.levelStars[levelId] || 0;
  if (stars > prev) {
    profile.levelStars[levelId] = stars;
  }
  if (!profile.unlockedStickers.includes(levelId)) {
    profile.unlockedStickers.push(levelId);
  }
  saveProfile(profile);
  return stars;
}
