import { UNIQUE_WORDS } from '../data/words.js';
import { UNIQUE_HOME_ROW } from '../data/homeRow.js';
import { UNIQUE_TOP_BOTTOM } from '../data/topBottom.js';
import { QUOTES } from '../data/quotes.js';
import { PARAGRAPHS } from '../data/paragraphs.js';
import { CODE_SNIPPETS } from '../data/code.js';
import classicExercises from '../data/classicExercises.json';
import { getTopWeakKeys } from './stats.js';

export const CUSTOM_TEXT_MAX_LENGTH = 5000;

export function cleanCustomText(raw) {
  if (!raw) return '';
  return raw
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/\t/g, '  ')
    .replace(/[\u2018\u2019\u201A\u201B\u2032]/g, "'")
    .replace(/[\u201C\u201D\u201E\u201F\u2033]/g, '"')
    .replace(/[\u2013\u2014\u2015\u2212]/g, '-')
    .replace(/\u2026/g, '...')
    .replace(/\u00A0/g, ' ')
    .split('\n')
    .map((line) => line.replace(/[ ]+$/, ''))
    .join('\n')
    .slice(0, CUSTOM_TEXT_MAX_LENGTH);
}

function pickRandom(pool, avoid) {
  if (!pool.length) return '';
  if (pool.length === 1) return pool[0];
  let pick = pool[Math.floor(Math.random() * pool.length)];
  if (pick === avoid) {
    pick = pool[(pool.indexOf(pick) + 1) % pool.length];
  }
  return pick;
}

const CAPITALIZE_CHANCE = 0.25;

function maybeCapitalize(word) {
  if (!word) return word;
  const first = word[0];
  if (first >= 'a' && first <= 'z' && Math.random() < CAPITALIZE_CHANCE) {
    return first.toUpperCase() + word.slice(1);
  }
  return word;
}

function buildFromWordPool(pool, count, lastItem = '', { capitalize = true } = {}) {
  const result = [];
  let prev = lastItem;
  for (let i = 0; i < count; i += 1) {
    const next = pickRandom(pool, prev);
    result.push(capitalize ? maybeCapitalize(next) : next);
    prev = next;
  }
  return { text: result.join(' '), lastItem: prev };
}

function sliceExactWords(text, wordCount) {
  if (wordCount <= 0) return '';
  let count = 0;
  let inWord = false;
  let end = text.length;

  for (let i = 0; i < text.length; i += 1) {
    const isWs = text[i] === ' ' || text[i] === '\n' || text[i] === '\t';
    if (!isWs && !inWord) {
      inWord = true;
    } else if (isWs && inWord) {
      inWord = false;
      count += 1;
      if (count >= wordCount) {
        end = i;
        break;
      }
    }
  }

  return text.slice(0, end).replace(/[ \n]+$/, '');
}

function countWhitespaceWords(text) {
  if (!text) return 0;
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

function buildCodeText({ wordCount = null, isTimed = false, lastItem = '', snippetCount = 2 }) {
  let prev = lastItem;
  const chunks = [];

  if (isTimed || wordCount === null) {
    for (let i = 0; i < snippetCount; i += 1) {
      const next = pickRandom(CODE_SNIPPETS, prev);
      chunks.push(next);
      prev = next;
    }
    return { text: chunks.join('\n\n'), lastItem: prev };
  }

  let totalWords = 0;
  while (totalWords < wordCount) {
    const next = pickRandom(CODE_SNIPPETS, prev);
    chunks.push(next);
    prev = next;
    totalWords = countWhitespaceWords(chunks.join('\n\n'));
  }

  return {
    text: sliceExactWords(chunks.join('\n\n'), wordCount),
    lastItem: prev,
  };
}

function buildWeightedWords(pool, weakKeys, count, lastItem = '', { capitalize = false } = {}) {
  const focusKeys = getTopWeakKeys(weakKeys, pool, 5);
  if (focusKeys.length === 0) {
    const { text, lastItem: nextLast } = buildFromWordPool(pool, count, lastItem, { capitalize });
    return {
      text,
      lastItem: nextLast,
      focusKeys: [],
    };
  }

  // Case-insensitive cumulative error count per focus letter
  const weightByKey = {};
  for (const [k, v] of Object.entries(weakKeys || {})) {
    if (typeof v !== 'number' || v <= 0 || k.length !== 1) continue;
    const lower = k.toLowerCase();
    if (focusKeys.includes(lower)) {
      weightByKey[lower] = (weightByKey[lower] || 0) + v;
    }
  }

  const weights = pool.map((word) => {
    const lower = word.toLowerCase();
    let score = 1;
    for (let i = 0; i < lower.length; i += 1) {
      const ch = lower[i];
      if (weightByKey[ch]) {
        score += 8 + weightByKey[ch] * 4;
      }
    }
    return score;
  });

  const result = [];
  let prev = lastItem;

  for (let i = 0; i < count; i += 1) {
    let totalWeight = 0;
    for (let j = 0; j < pool.length; j += 1) {
      if (pool.length > 1 && pool[j] === prev) continue;
      totalWeight += weights[j];
    }

    let pick = pool[0];
    if (totalWeight <= 0) {
      pick = pickRandom(pool, prev);
    } else {
      let r = Math.random() * totalWeight;
      for (let j = 0; j < pool.length; j += 1) {
        if (pool.length > 1 && pool[j] === prev) continue;
        r -= weights[j];
        if (r <= 0) {
          pick = pool[j];
          break;
        }
      }
    }

    result.push(capitalize ? maybeCapitalize(pick) : pick);
    prev = pick;
  }

  return {
    text: result.join(' '),
    lastItem: prev,
    focusKeys,
  };
}

function getWordPool(mode, wordSet = 'mixed') {
  if (mode === 'words') {
    if (wordSet === 'home-row') return UNIQUE_HOME_ROW;
    if (wordSet === 'top-bottom') return UNIQUE_TOP_BOTTOM;
    return UNIQUE_WORDS;
  }
  if (mode === 'home-row') return UNIQUE_HOME_ROW;
  if (mode === 'top-bottom') return UNIQUE_TOP_BOTTOM;
  return UNIQUE_WORDS;
}

function finalizeWordText(mode, text) {
  return mode === 'words' || mode === 'weak-keys' ? text.toLowerCase() : text;
}

function shufflePool(pool, avoidFirst = null) {
  const copy = [...pool];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  if (avoidFirst && copy.length > 1 && copy[0] === avoidFirst) {
    [copy[0], copy[1]] = [copy[1], copy[0]];
  }
  return copy;
}

function buildRangeText(items, { baseOffset = 0, getText, buildRange }) {
  const parts = [];
  const ranges = [];
  let offset = baseOffset;

  for (const item of items) {
    const part = getText(item);
    const start = offset;
    const end = start + part.length;
    parts.push(part);
    ranges.push(buildRange(start, end, item));
    offset = end + 1;
  }

  return {
    text: parts.join('\n'),
    ranges,
    lastItem: items[items.length - 1] ?? null,
  };
}

function buildTimedRanges({
  pool,
  minChars = 360,
  lastItem = null,
  baseOffset = 0,
  getText,
  buildRange,
  distinct = false,
  deck = null,
}) {
  const chosen = [];
  let prev = lastItem;
  let totalChars = 0;
  let remainingDeck = distinct
    ? Array.isArray(deck)
      ? [...deck]
      : []
    : null;

  while (totalChars < minChars) {
    let next;
    if (distinct) {
      if (remainingDeck.length === 0) {
        remainingDeck = shufflePool(pool, prev);
      }
      next = remainingDeck.shift();
    } else {
      next = pickRandom(pool, prev);
    }
    const text = getText(next);
    chosen.push(next);
    prev = next;
    totalChars += text.length + (chosen.length > 1 ? 1 : 0);
  }

  const built = buildRangeText(chosen, { baseOffset, getText, buildRange });
  return {
    ...built,
    deck: remainingDeck,
  };
}

function buildCountRanges({ pool, count, lastItem = null, getText, buildRange }) {
  const chosen = shufflePool(pool, lastItem).slice(0, Math.min(count, pool.length));
  return buildRangeText(chosen, { baseOffset: 0, getText, buildRange });
}

const getQuoteText = (quote) => quote.text;
const buildQuoteRange = (start, end, quote) => ({ start, end, author: quote.author });
const getParagraphText = (para) => para;
const buildParagraphRange = (start, end) => ({ start, end });

/**
 * Generates typing text (or appends more for timed tests) for any mode.
 * Returns { text, author, lastItem, focusKeys, quoteRanges, ranges, deck }.
 */
export function generateText({
  mode,
  wordSet = 'mixed',
  isTimed = false,
  wordCount = 25,
  quoteCount = 1,
  sectionCount = null,
  customText = '',
  classicExerciseId = 1,
  weakKeys = {},
  lastItem = '',
  append = false,
  baseOffset = 0,
  expanded = false,
  deck = null,
}) {
  if (mode === 'classic') {
    const exercise =
      classicExercises.find((ex) => ex.id === classicExerciseId) || classicExercises[0];
    return {
      text: exercise ? exercise.text : '',
      author: null,
      lastItem: null,
      focusKeys: [],
      quoteRanges: [],
      ranges: [],
      deck: null,
    };
  }

  if (mode === 'custom') {
    return {
      text: cleanCustomText(customText),
      author: null,
      lastItem: null,
      focusKeys: [],
      quoteRanges: [],
      ranges: [],
      deck: null,
    };
  }

  if (mode === 'para') {
    if (isTimed) {
      const minChars = expanded ? (append ? 550 : 1200) : append ? 300 : 420;
      const built = buildTimedRanges({
        pool: PARAGRAPHS,
        minChars,
        lastItem,
        baseOffset,
        getText: getParagraphText,
        buildRange: buildParagraphRange,
        distinct: true,
        deck,
      });
      return {
        text: built.text,
        author: null,
        lastItem: built.lastItem,
        focusKeys: [],
        quoteRanges: [],
        ranges: built.ranges,
        deck: built.deck,
      };
    }

    const count = sectionCount ?? 1;
    const built = buildCountRanges({
      pool: PARAGRAPHS,
      count,
      lastItem,
      getText: getParagraphText,
      buildRange: buildParagraphRange,
    });
    return {
      text: built.text,
      author: null,
      lastItem: built.lastItem,
      focusKeys: [],
      quoteRanges: [],
      ranges: built.ranges,
      deck: null,
    };
  }

  if (mode === 'quotes') {
    if (isTimed) {
      const minChars = expanded ? (append ? 500 : 1100) : append ? 280 : 380;
      const built = buildTimedRanges({
        pool: QUOTES,
        minChars,
        lastItem,
        baseOffset,
        getText: getQuoteText,
        buildRange: buildQuoteRange,
        distinct: false,
      });
      return {
        text: built.text,
        author: built.ranges[0]?.author ?? null,
        lastItem: built.lastItem,
        focusKeys: [],
        quoteRanges: built.ranges,
        ranges: built.ranges,
        deck: null,
      };
    }

    const count = sectionCount ?? quoteCount;
    if (count > 1) {
      const built = buildCountRanges({
        pool: QUOTES,
        count,
        lastItem,
        getText: getQuoteText,
        buildRange: buildQuoteRange,
      });
      return {
        text: built.text,
        author: built.ranges[0]?.author ?? null,
        lastItem: built.lastItem,
        focusKeys: [],
        quoteRanges: built.ranges,
        ranges: built.ranges,
        deck: null,
      };
    }

    const quote = pickRandom(QUOTES, lastItem);
    const singleRanges = [{ start: 0, end: quote.text.length, author: quote.author }];
    return {
      text: quote.text,
      author: quote.author,
      lastItem: quote,
      focusKeys: [],
      quoteRanges: singleRanges,
      ranges: singleRanges,
      deck: null,
    };
  }

  if (mode === 'code') {
    const snippetCount = expanded ? (append ? 3 : 6) : append ? 1 : 2;
    const { text, lastItem: nextLast } = buildCodeText({
      isTimed,
      wordCount: isTimed ? null : wordCount,
      lastItem,
      snippetCount,
    });
    return {
      text,
      author: null,
      lastItem: nextLast,
      focusKeys: [],
      quoteRanges: [],
    };
  }

  if (mode === 'weak-keys') {
    const count = isTimed
      ? expanded
        ? append
          ? 60
          : 150
        : append
          ? 25
          : 45
      : wordCount;
    const { text, lastItem: nextLast, focusKeys } = buildWeightedWords(
      UNIQUE_WORDS,
      weakKeys,
      count,
      lastItem,
      { capitalize: false }
    );
    return {
      text: finalizeWordText(mode, text),
      author: null,
      lastItem: nextLast,
      focusKeys,
      quoteRanges: [],
    };
  }

  const pool = getWordPool(mode, wordSet);
  const capitalize = mode !== 'words';
  const count = isTimed
    ? expanded
      ? append
        ? 60
        : 150
      : append
        ? 25
        : 45
    : wordCount;
  const { text, lastItem: nextLast } = buildFromWordPool(pool, count, lastItem, { capitalize });
  return {
    text: finalizeWordText(mode, text),
    author: null,
    lastItem: nextLast,
    focusKeys: [],
    quoteRanges: [],
  };
}
