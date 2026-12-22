// Original short JavaScript and Python snippets using 2-space indentation
export const CODE_SNIPPETS = [
  `function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}`,
  `const sum = (nums) => {
  return nums.reduce((acc, n) => acc + n, 0);
};`,
  `function unique(items) {
  const seen = new Set();
  return items.filter((item) => {
    if (seen.has(item)) return false;
    seen.add(item);
    return true;
  });
}`,
  `function debounce(fn, delay) {
  let timer = null;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}`,
  `function reverseWords(line) {
  return line.trim().split(' ').reverse().join(' ');
}`,
  `async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(res.statusText);
  return res.json();
}`,
  `def average(values):
  if not values:
    return 0
  return sum(values) / len(values)`,
  `def fibonacci(limit):
  a, b = 0, 1
  out = []
  while a < limit:
    out.append(a)
    a, b = b, a + b
  return out`,
  `def count_chars(text):
  counts = {}
  for ch in text:
    counts[ch] = counts.get(ch, 0) + 1
  return counts`,
  `def is_palindrome(word):
  cleaned = word.lower().strip()
  return cleaned == cleaned[::-1]`,
  `def flatten(matrix):
  result = []
  for row in matrix:
    for item in row:
      result.append(item)
  return result`,
  `const pickKeys = (obj, keys) => {
  const next = {};
  for (const key of keys) {
    if (key in obj) next[key] = obj[key];
  }
  return next;
};`,
  `def chunk(items, size):
  return [items[i:i + size] for i in range(0, len(items), size)]`,
  `function groupBy(list, fn) {
  const map = {};
  for (const item of list) {
    const k = fn(item);
    (map[k] ||= []).push(item);
  }
  return map;
}`,
];
