// Browser speechSynthesis voice prompts and spoken keystroke feedback.

const PUNCTUATION_NAMES = {
  ' ': 'space',
  '\n': 'enter',
  '\t': 'tab',
  '`': 'backtick',
  '~': 'tilde',
  '!': 'exclamation mark',
  '@': 'at sign',
  '#': 'hash',
  '$': 'dollar',
  '%': 'percent',
  '^': 'caret',
  '&': 'ampersand',
  '*': 'asterisk',
  '(': 'open paren',
  ')': 'close paren',
  '-': 'dash',
  '_': 'underscore',
  '=': 'equals',
  '+': 'plus',
  '[': 'open bracket',
  ']': 'close bracket',
  '{': 'open brace',
  '}': 'close brace',
  '\\': 'backslash',
  '|': 'pipe',
  ';': 'semicolon',
  ':': 'colon',
  "'": 'apostrophe',
  '"': 'quote',
  ',': 'comma',
  '<': 'less than',
  '.': 'period',
  '>': 'greater than',
  '/': 'slash',
  '?': 'question mark',
};

export function isSpeechSupported() {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance !== 'undefined'
  );
}

export function formatSpokenKey(char) {
  if (!char) return '';
  if (char === 'Backspace') return 'backspace';
  if (Object.prototype.hasOwnProperty.call(PUNCTUATION_NAMES, char)) {
    return PUNCTUATION_NAMES[char];
  }
  if (char.length === 1 && char >= 'A' && char <= 'Z') {
    return `capital ${char}`;
  }
  return char;
}

export function cancelSpeech() {
  if (!isSpeechSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore speech synthesis errors
  }
}

export function speakKey(char, { rate = 1.15 } = {}) {
  if (!isSpeechSupported()) return;
  const text = formatSpokenKey(char);
  if (!text) return;

  try {
    window.speechSynthesis.cancel();
    const utterance = new window.SpeechSynthesisUtterance(text);
    utterance.rate = rate;
    utterance.volume = 0.85;
    window.speechSynthesis.speak(utterance);
  } catch {
    // Ignore speech synthesis errors
  }
}
