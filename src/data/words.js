export const WORDS = [
  'the', 'be', 'to', 'of', 'and', 'a', 'in', 'that', 'have', 'it',
  'for', 'not', 'on', 'with', 'as', 'you', 'do', 'at', 'this', 'but',
  'by', 'from', 'they', 'we', 'say', 'her', 'she', 'or', 'an', 'will',
  'my', 'one', 'all', 'would', 'there', 'their', 'what', 'so', 'up', 'out',
  'if', 'about', 'who', 'get', 'which', 'go', 'me', 'when', 'make', 'can',
  'like', 'time', 'no', 'just', 'him', 'know', 'take', 'into', 'year', 'your',
  'good', 'some', 'could', 'them', 'see', 'other', 'than', 'then', 'now', 'look',
  'only', 'come', 'its', 'over', 'think', 'also', 'back', 'after', 'use', 'two',
  'how', 'our', 'work', 'first', 'well', 'way', 'even', 'new', 'want', 'find',
  'give', 'day', 'most', 'hand', 'key', 'word', 'line', 'sound', 'flow', 'pace',
  'rhythm', 'focus', 'light', 'still', 'move', 'quiet', 'clear', 'steady', 'place', 'thought',
  'life', 'world', 'great', 'right', 'small', 'large', 'long', 'down', 'side', 'turn',
  'show', 'play', 'live', 'home', 'read', 'need', 'keep', 'last', 'high', 'feel',
  'left', 'part', 'name', 'form', 'open', 'seem', 'help', 'talk', 'start', 'show',
  'might', 'story', 'point', 'city', 'state', 'never', 'same', 'while', 'mean', 'keep',
  'next', 'hard', 'both', 'mark', 'often', 'kind', 'head', 'stand', 'own', 'page',
  'found', 'study', 'learn', 'plant', 'cover', 'food', 'sun', 'four', 'between', 'keep',
  'never', 'let', 'each', 'those', 'much', 'before', 'line', 'right', 'too', 'old',
  'any', 'here', 'must', 'big', 'even', 'such', 'because', 'here', 'why', 'ask',
  'men', 'change', 'went', 'kind', 'off', 'spell', 'air', 'away', 'house', 'try',
  'again', 'near', 'build', 'self', 'earth', 'father', 'night', 'watch', 'color', 'face',
  'wood', 'main', 'close', 'real', 'few', 'north', 'book', 'carry', 'took', 'room',
  'friend', 'began', 'idea', 'fish', 'stop', 'once', 'base', 'hear', 'horse', 'cut',
  'sure', 'paper', 'group', 'always', 'music', 'both', 'river', 'care', 'second', 'later',
  'miss', 'enough', 'plain', 'young', 'ready', 'above', 'ever', 'list', 'though', 'short',
  'ship', 'area', 'half', 'rock', 'order', 'fire', 'south', 'piece', 'pass', 'since',
];

// Deduplicate to guarantee clean unique pool
export const UNIQUE_WORDS = Array.from(new Set(WORDS));

export function generateWords(count, lastWord = '') {
  const result = [];
  let prev = lastWord;

  for (let i = 0; i < count; i += 1) {
    let pick = UNIQUE_WORDS[Math.floor(Math.random() * UNIQUE_WORDS.length)];
    if (UNIQUE_WORDS.length > 1 && pick === prev) {
      pick = UNIQUE_WORDS[(UNIQUE_WORDS.indexOf(pick) + 1) % UNIQUE_WORDS.length];
    }
    result.push(pick);
    prev = pick;
  }

  return result.join(' ');
}
