export const FINGER_VAR = {
  'l-pinky': 'var(--finger-l-pinky)',
  'l-ring': 'var(--finger-l-ring)',
  'l-middle': 'var(--finger-l-middle)',
  'l-index': 'var(--finger-l-index)',
  'r-index': 'var(--finger-r-index)',
  'r-middle': 'var(--finger-r-middle)',
  'r-ring': 'var(--finger-r-ring)',
  'r-pinky': 'var(--finger-r-pinky)',
  thumb: 'var(--finger-thumb)',
};

export const KEYBOARD_ROWS = [
  [
    { id: '`', label: '`', shift: '~', width: 1, finger: 'l-pinky' },
    { id: '1', label: '1', shift: '!', width: 1, finger: 'l-pinky' },
    { id: '2', label: '2', shift: '@', width: 1, finger: 'l-ring' },
    { id: '3', label: '3', shift: '#', width: 1, finger: 'l-middle' },
    { id: '4', label: '4', shift: '$', width: 1, finger: 'l-index' },
    { id: '5', label: '5', shift: '%', width: 1, finger: 'l-index' },
    { id: '6', label: '6', shift: '^', width: 1, finger: 'r-index' },
    { id: '7', label: '7', shift: '&', width: 1, finger: 'r-index' },
    { id: '8', label: '8', shift: '*', width: 1, finger: 'r-middle' },
    { id: '9', label: '9', shift: '(', width: 1, finger: 'r-ring' },
    { id: '0', label: '0', shift: ')', width: 1, finger: 'r-pinky' },
    { id: '-', label: '-', shift: '_', width: 1, finger: 'r-pinky' },
    { id: '=', label: '=', shift: '+', width: 1, finger: 'r-pinky' },
    { id: 'Backspace', label: 'Backspace', width: 2.1, finger: 'r-pinky', isNamed: true },
  ],
  [
    { id: 'Tab', label: 'Tab', width: 1.55, finger: 'l-pinky', isNamed: true },
    { id: 'Q', label: 'Q', width: 1, finger: 'l-pinky' },
    { id: 'W', label: 'W', width: 1, finger: 'l-ring' },
    { id: 'E', label: 'E', width: 1, finger: 'l-middle' },
    { id: 'R', label: 'R', width: 1, finger: 'l-index' },
    { id: 'T', label: 'T', width: 1, finger: 'l-index' },
    { id: 'Y', label: 'Y', width: 1, finger: 'r-index' },
    { id: 'U', label: 'U', width: 1, finger: 'r-index' },
    { id: 'I', label: 'I', width: 1, finger: 'r-middle' },
    { id: 'O', label: 'O', width: 1, finger: 'r-ring' },
    { id: 'P', label: 'P', width: 1, finger: 'r-pinky' },
    { id: '[', label: '[', shift: '{', width: 1, finger: 'r-pinky' },
    { id: ']', label: ']', shift: '}', width: 1, finger: 'r-pinky' },
    { id: '\\', label: '\\', shift: '|', width: 1.55, finger: 'r-pinky' },
  ],
  [
    { id: 'Caps', label: 'Caps', width: 1.8, finger: 'l-pinky', isNamed: true },
    { id: 'A', label: 'A', width: 1, finger: 'l-pinky' },
    { id: 'S', label: 'S', width: 1, finger: 'l-ring' },
    { id: 'D', label: 'D', width: 1, finger: 'l-middle' },
    { id: 'F', label: 'F', width: 1, finger: 'l-index', hasBump: true },
    { id: 'G', label: 'G', width: 1, finger: 'l-index' },
    { id: 'H', label: 'H', width: 1, finger: 'r-index' },
    { id: 'J', label: 'J', width: 1, finger: 'r-index', hasBump: true },
    { id: 'K', label: 'K', width: 1, finger: 'r-middle' },
    { id: 'L', label: 'L', width: 1, finger: 'r-ring' },
    { id: ';', label: ';', shift: ':', width: 1, finger: 'r-pinky' },
    { id: "'", label: "'", shift: '"', width: 1, finger: 'r-pinky' },
    { id: 'Enter', label: 'Enter', width: 2.4, finger: 'r-pinky', isNamed: true },
  ],
  [
    { id: 'LShift', label: 'Shift', width: 2.4, finger: 'l-pinky', isNamed: true },
    { id: 'Z', label: 'Z', width: 1, finger: 'l-pinky' },
    { id: 'X', label: 'X', width: 1, finger: 'l-ring' },
    { id: 'C', label: 'C', width: 1, finger: 'l-middle' },
    { id: 'V', label: 'V', width: 1, finger: 'l-index' },
    { id: 'B', label: 'B', width: 1, finger: 'l-index' },
    { id: 'N', label: 'N', width: 1, finger: 'r-index' },
    { id: 'M', label: 'M', width: 1, finger: 'r-index' },
    { id: ',', label: ',', shift: '<', width: 1, finger: 'r-middle' },
    { id: '.', label: '.', shift: '>', width: 1, finger: 'r-ring' },
    { id: '/', label: '/', shift: '?', width: 1, finger: 'r-pinky' },
    { id: 'RShift', label: 'Shift', width: 2.95, finger: 'r-pinky', isNamed: true },
  ],
  [
    { id: 'LCtrl', label: 'Ctrl', width: 1.25, finger: 'l-pinky', isNamed: true },
    { id: 'LWin', label: 'Win', width: 1.25, finger: 'l-pinky', isNamed: true },
    { id: 'LAlt', label: 'Alt', width: 1.25, finger: 'thumb', isNamed: true },
    { id: 'Space', label: 'Space', width: 6.85, finger: 'thumb', isNamed: true },
    { id: 'RAlt', label: 'Alt', width: 1.25, finger: 'thumb', isNamed: true },
    { id: 'RWin', label: 'Win', width: 1.25, finger: 'r-pinky', isNamed: true },
    { id: 'Menu', label: 'Menu', width: 1.25, finger: 'r-pinky', isNamed: true },
    { id: 'RCtrl', label: 'Ctrl', width: 1.25, finger: 'r-pinky', isNamed: true },
  ],
];

const KEY_BY_ID = new Map();
const SHIFTED_TO_BASE = new Map();

for (const row of KEYBOARD_ROWS) {
  for (const key of row) {
    KEY_BY_ID.set(key.id, key);
    if (key.shift) {
      SHIFTED_TO_BASE.set(key.shift, key.id);
    }
  }
}

function oppositeShiftFor(keyId) {
  const key = KEY_BY_ID.get(keyId);
  if (!key) return null;
  if (key.finger.startsWith('l-')) return 'RShift';
  if (key.finger.startsWith('r-')) return 'LShift';
  return null;
}

export function mapCharToKey(char) {
  if (!char) return { main: null, shift: null };
  if (char === ' ') return { main: 'Space', shift: null };
  if (char === '\n') return { main: 'Enter', shift: null };

  if (char >= 'a' && char <= 'z') {
    return { main: char.toUpperCase(), shift: null };
  }

  if (char >= 'A' && char <= 'Z') {
    return { main: char, shift: oppositeShiftFor(char) };
  }

  if (SHIFTED_TO_BASE.has(char)) {
    const baseId = SHIFTED_TO_BASE.get(char);
    return { main: baseId, shift: oppositeShiftFor(baseId) };
  }

  if (KEY_BY_ID.has(char)) {
    return { main: char, shift: null };
  }

  return { main: null, shift: null };
}
