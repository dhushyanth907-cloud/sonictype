const KEYS = {
  theme: 'sonictype_theme',
  sound: 'sonictype_sound',
  bestWpm: 'sonictype_best_wpm',
  streak: 'sonictype_streak',
  weakKeys: 'sonictype_weak_keys',
  mistakePairs: 'sonictype_mistake_pairs',
  classicExercise: 'sonictype_classic_exercise',
  wordSet: 'sonictype_word_set',
  quotesLength: 'sonictype_quotes_length',
  paraLength: 'sonictype_para_length',
  mode: 'sonictype_mode',
};

const VALID_WORD_SETS = new Set(['home-row', 'top-bottom', 'mixed']);
const VALID_QUOTES_LENGTHS = new Set(['15s', '30s', '60s', '120s', 'single', '5quotes']);
const VALID_PARA_LENGTHS = new Set(['15s', '30s', '60s', '120s', '1para', '3paras']);
const VALID_MODES = new Set(['words', 'quotes', 'para', 'code', 'weak-keys', 'classic']);

const VALID_THEMES = new Set(['dark', 'light']);

const VALID_SOUNDS = new Set([
  'mech',
  'membrane',
  'typewriter',
  'mute',
  'voice-prompt',
  'voice-feedback',
]);

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
}

function sanitizeCountMap(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  const out = {};
  for (const [k, v] of Object.entries(value)) {
    if (typeof k === 'string' && typeof v === 'number' && Number.isFinite(v) && v > 0) {
      out[k] = Math.floor(v);
    }
  }
  return out;
}

function sanitizeMistakePairs(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  const out = {};
  for (const [target, inner] of Object.entries(value)) {
    const cleaned = sanitizeCountMap(inner);
    if (Object.keys(cleaned).length > 0) {
      out[target] = cleaned;
    }
  }
  return out;
}

export function getLocalDateString(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getYesterdayDateString(date = new Date()) {
  const prev = new Date(date.getFullYear(), date.getMonth(), date.getDate() - 1);
  return getLocalDateString(prev);
}

export function loadTheme() {
  try {
    const raw = localStorage.getItem(KEYS.theme);
    if (raw && VALID_THEMES.has(raw)) return raw;
  } catch {
    // Ignore storage access errors
  }
  return 'dark';
}

export function saveTheme(theme) {
  if (!VALID_THEMES.has(theme)) return;
  try {
    localStorage.setItem(KEYS.theme, theme);
  } catch {
    // Ignore storage access errors
  }
}

export function loadSound() {
  try {
    const raw = localStorage.getItem(KEYS.sound);
    if (raw && VALID_SOUNDS.has(raw)) return raw;
  } catch {
    // Ignore storage access errors
  }
  return 'mech';
}

export function saveSound(sound) {
  if (!VALID_SOUNDS.has(sound)) return;
  try {
    localStorage.setItem(KEYS.sound, sound);
  } catch {
    // Ignore storage access errors
  }
}

export function loadClassicExercise() {
  try {
    const raw = localStorage.getItem(KEYS.classicExercise);
    const parsed = Number(raw);
    if (Number.isInteger(parsed) && parsed >= 1 && parsed <= 15) {
      return parsed;
    }
  } catch {
    // Ignore storage access errors
  }
  return 1;
}

export function saveClassicExercise(id) {
  if (!Number.isInteger(id) || id < 1 || id > 15) return;
  try {
    localStorage.setItem(KEYS.classicExercise, String(id));
  } catch {
    // Ignore storage access errors
  }
}

export function loadWordSet() {
  try {
    const raw = localStorage.getItem(KEYS.wordSet);
    if (raw && VALID_WORD_SETS.has(raw)) return raw;
  } catch {
    // Ignore storage access errors
  }
  return 'mixed';
}

export function saveWordSet(wordSet) {
  if (!VALID_WORD_SETS.has(wordSet)) return;
  try {
    localStorage.setItem(KEYS.wordSet, wordSet);
  } catch {
    // Ignore storage access errors
  }
}

export function loadQuotesLength() {
  try {
    const raw = localStorage.getItem(KEYS.quotesLength);
    if (raw && VALID_QUOTES_LENGTHS.has(raw)) return raw;
  } catch {
    // Ignore storage access errors
  }
  return 'single';
}

export function saveQuotesLength(value) {
  if (!VALID_QUOTES_LENGTHS.has(value)) return;
  try {
    localStorage.setItem(KEYS.quotesLength, value);
  } catch {
    // Ignore storage access errors
  }
}

export function loadParaLength() {
  try {
    const raw = localStorage.getItem(KEYS.paraLength);
    if (raw && VALID_PARA_LENGTHS.has(raw)) return raw;
  } catch {
    // Ignore storage access errors
  }
  return '1para';
}

export function saveParaLength(value) {
  if (!VALID_PARA_LENGTHS.has(value)) return;
  try {
    localStorage.setItem(KEYS.paraLength, value);
  } catch {
    // Ignore storage access errors
  }
}

export function loadMode() {
  try {
    const raw = localStorage.getItem(KEYS.mode);
    if (raw) {
      const normalized = normalizeLegacyMode(raw, loadWordSet());
      if (VALID_MODES.has(normalized.mode)) return normalized.mode;
    }
  } catch {
    // Ignore storage access errors
  }
  return 'words';
}

export function loadInitialModeState() {
  const savedWordSet = loadWordSet();
  try {
    const raw = localStorage.getItem(KEYS.mode);
    if (raw) {
      const normalized = normalizeLegacyMode(raw, savedWordSet);
      if (VALID_MODES.has(normalized.mode)) {
        return normalized;
      }
    }
  } catch {
    // Ignore storage access errors
  }
  return { mode: 'words', wordSet: savedWordSet };
}

export function saveMode(mode) {
  if (!VALID_MODES.has(mode)) return;
  try {
    localStorage.setItem(KEYS.mode, mode);
  } catch {
    // Ignore storage access errors
  }
}

export function normalizeLegacyMode(rawMode, fallbackWordSet = 'mixed') {
  if (rawMode === 'home-row' || rawMode === 'homeRow') {
    return { mode: 'words', wordSet: 'home-row' };
  }
  if (rawMode === 'top-bottom' || rawMode === 'topBottom') {
    return { mode: 'words', wordSet: 'top-bottom' };
  }
  return {
    mode: rawMode || 'words',
    wordSet: VALID_WORD_SETS.has(fallbackWordSet) ? fallbackWordSet : 'mixed',
  };
}

export function getBestWpmKey(mode, wordSet = 'mixed') {
  if (mode === 'words' && (wordSet === 'home-row' || wordSet === 'top-bottom')) {
    return `words:${wordSet}`;
  }
  return mode;
}

export function loadBestWpm() {
  const raw = readJson(KEYS.bestWpm, {});
  return sanitizeCountMap(raw);
}

export function loadStreak() {
  const raw = readJson(KEYS.streak, null);
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { count: 0, lastDate: null };
  }
  const count =
    typeof raw.count === 'number' && Number.isFinite(raw.count) && raw.count >= 0
      ? Math.floor(raw.count)
      : 0;
  const lastDate = typeof raw.lastDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.lastDate)
    ? raw.lastDate
    : null;
  return { count, lastDate };
}

export function getDisplayStreak(streak, now = new Date()) {
  if (!streak || !streak.lastDate || streak.count <= 0) return 0;
  const today = getLocalDateString(now);
  const yesterday = getYesterdayDateString(now);
  if (streak.lastDate === today || streak.lastDate === yesterday) {
    return streak.count;
  }
  return 0;
}

export function loadWeakKeys() {
  return sanitizeCountMap(readJson(KEYS.weakKeys, {}));
}

export function loadMistakePairs() {
  return sanitizeMistakePairs(readJson(KEYS.mistakePairs, {}));
}

export function mergeCountMaps(base, addition) {
  const merged = { ...base };
  for (const [k, v] of Object.entries(addition || {})) {
    if (typeof v === 'number' && v > 0) {
      merged[k] = (merged[k] || 0) + Math.floor(v);
    }
  }
  return merged;
}

export function mergeMistakePairs(base, addition) {
  const merged = {};
  for (const [target, inner] of Object.entries(base || {})) {
    merged[target] = { ...inner };
  }
  for (const [target, inner] of Object.entries(addition || {})) {
    if (!inner || typeof inner !== 'object') continue;
    merged[target] = mergeCountMaps(merged[target] || {}, inner);
  }
  return merged;
}

export function computeNextStreak(prevStreak, now = new Date()) {
  const today = getLocalDateString(now);
  const yesterday = getYesterdayDateString(now);
  if (prevStreak.lastDate === today) {
    return { count: Math.max(1, prevStreak.count || 0), lastDate: today };
  }
  if (prevStreak.lastDate === yesterday) {
    return { count: Math.max(0, prevStreak.count || 0) + 1, lastDate: today };
  }
  return { count: 1, lastDate: today };
}

/**
 * Persists a finished test's stats once.
 * Ended-early runs still save weakKeys and mistakePairs, but do NOT update
 * personal best WPM or the practice streak.
 * Returns { bestWpm, isNewBest, streak, displayStreak, weakKeys, mistakePairs }.
 */
export function recordFinishedTest(
  { mode, wordSet = 'mixed', wpm, weakKeys, mistakePairs, endedEarly = false },
  now = new Date()
) {
  const bestKey = getBestWpmKey(mode, wordSet);
  const allBest = loadBestWpm();
  const prevBest = allBest[bestKey] || 0;
  const safeWpm = Math.max(0, Math.round(wpm || 0));

  let isNewBest = false;
  let nextBest = prevBest;
  if (!endedEarly) {
    isNewBest = safeWpm > prevBest;
    nextBest = isNewBest ? safeWpm : prevBest;
    if (isNewBest) {
      allBest[bestKey] = nextBest;
      writeJson(KEYS.bestWpm, allBest);
    }
  }

  const prevStreak = loadStreak();
  let nextStreak = prevStreak;
  if (!endedEarly) {
    nextStreak = computeNextStreak(prevStreak, now);
    writeJson(KEYS.streak, nextStreak);
  }

  const nextWeakKeys = mergeCountMaps(loadWeakKeys(), weakKeys);
  writeJson(KEYS.weakKeys, nextWeakKeys);

  const nextMistakePairs = mergeMistakePairs(loadMistakePairs(), mistakePairs);
  writeJson(KEYS.mistakePairs, nextMistakePairs);

  return {
    bestWpm: nextBest,
    isNewBest,
    streak: nextStreak,
    displayStreak: getDisplayStreak(nextStreak, now),
    weakKeys: nextWeakKeys,
    mistakePairs: nextMistakePairs,
  };
}
