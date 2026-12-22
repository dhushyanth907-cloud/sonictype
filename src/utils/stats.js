export function countCorrectChars(userInput, targetText) {
  let correct = 0;
  const limit = Math.min(userInput.length, targetText.length);
  for (let i = 0; i < limit; i += 1) {
    if (userInput[i] === targetText[i]) {
      correct += 1;
    }
  }
  return correct;
}

export function calculateWpm(correctChars, elapsedMs) {
  if (elapsedMs < 1000) return 0;
  const minutes = elapsedMs / 60000;
  return Math.round(correctChars / 5 / minutes);
}

export function calculateRawWpm(totalKeystrokes, elapsedMs) {
  if (elapsedMs < 1000) return 0;
  const minutes = elapsedMs / 60000;
  return Math.round(totalKeystrokes / 5 / minutes);
}

export function calculateAccuracy(correctKeystrokes, totalKeystrokes) {
  if (totalKeystrokes <= 0) return 100;
  return Math.min(100, Math.max(0, Math.round((correctKeystrokes / totalKeystrokes) * 100)));
}

export function countTotalWords(targetText) {
  if (!targetText) return 0;
  return targetText.split(/[\s\n]+/).filter(Boolean).length;
}

export function countCompletedWords(userInput, targetText) {
  if (!targetText || !userInput) return 0;

  let completed = 0;
  let i = 0;
  const len = targetText.length;

  while (i < len) {
    while (i < len && (targetText[i] === ' ' || targetText[i] === '\n')) {
      i += 1;
    }
    if (i >= len) break;

    let end = i;
    while (end < len && targetText[end] !== ' ' && targetText[end] !== '\n') {
      end += 1;
    }

    // Completed once user has moved past the word separator, or reached the end of the final word
    if (userInput.length > end || (end === len && userInput.length >= len)) {
      completed += 1;
    } else {
      break;
    }

    i = end;
  }

  return completed;
}

export function formatClock(totalSeconds) {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export function formatKeyName(char) {
  if (char === ' ') return 'space';
  if (char === '\n') return 'enter';
  return char;
}

export function findMostConfusedPair(mistakePairs) {
  if (!mistakePairs || typeof mistakePairs !== 'object') return null;
  let best = null;

  for (const [target, typedMap] of Object.entries(mistakePairs)) {
    if (!typedMap || typeof typedMap !== 'object') continue;
    for (const [typed, count] of Object.entries(typedMap)) {
      if (typeof count === 'number' && count > 0) {
        if (!best || count > best.count) {
          best = { target, typed, count };
        }
      }
    }
  }

  return best;
}

/**
 * Returns up to `limit` highest cumulative weak-key letters (case-insensitive)
 * that appear in the provided word bank.
 */
export function getTopWeakKeys(weakKeys, wordBank = [], limit = 5) {
  if (!weakKeys || typeof weakKeys !== 'object') return [];

  const availableLetters = new Set();
  for (const word of wordBank) {
    for (let i = 0; i < word.length; i += 1) {
      const ch = word[i].toLowerCase();
      if (ch >= 'a' && ch <= 'z') {
        availableLetters.add(ch);
      }
    }
  }

  const folded = {};
  for (const [key, count] of Object.entries(weakKeys)) {
    if (typeof count !== 'number' || count <= 0 || key.length !== 1) continue;
    const lower = key.toLowerCase();
    if (lower >= 'a' && lower <= 'z' && (availableLetters.size === 0 || availableLetters.has(lower))) {
      folded[lower] = (folded[lower] || 0) + count;
    }
  }

  return Object.entries(folded)
    .sort((a, b) => (b[1] !== a[1] ? b[1] - a[1] : a[0].localeCompare(b[0])))
    .slice(0, limit)
    .map(([letter]) => letter);
}
