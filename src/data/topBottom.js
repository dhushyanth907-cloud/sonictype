// Top & bottom row words using ONLY: q w e r t y u i o p z x c v b n m
export const TOP_BOTTOM_WORDS = [
  'be', 'we', 'me', 'to', 'or', 'on', 'in', 'it', 'by', 'my',
  'up', 'no', 'new', 'one', 'two', 'you', 'not', 'out', 'who', 'win',
  'try', 'run', 'cut', 'cup', 'box', 'mix', 'own', 'now', 'men', 'ten',
  'pen', 'net', 'pet', 'wet', 'yet', 'zip', 'top', 'pop', 'mob', 'rob',
  'cow', 'bow', 'row', 'vow', 'tow', 'mow', 'won', 'ton', 'ion', 'con',
  'bun', 'pun', 'urn', 'turn', 'burn', 'corn', 'born', 'worn', 'torn', 'iron',
  'icon', 'coin', 'move', 'more', 'core', 'bore', 'pore', 'wore', 'tore', 'note',
  'vote', 'tote', 'mote', 'rope', 'cope', 'mope', 'type', 'wipe', 'ripe', 'pipe',
  'cube', 'tube', 'tune', 'menu', 'verb', 'curb', 'blur', 'zoom', 'boom', 'room',
  'moon', 'noon', 'over', 'oven', 'open', 'port', 'poor', 'pour', 'pure', 'cure',
  'tour', 'your', 'time', 'mime', 'pine', 'vine', 'wine', 'mine', 'nine', 'bone',
  'cone', 'zone', 'tone', 'none', 'unit', 'emit', 'omit', 'item', 'quit', 'quiz',
  'mint', 'pint', 'tint', 'twin', 'trim', 'brim', 'crib', 'view', 'crew', 'brew',
  'crow', 'brow', 'poem', 'even', 'ever', 'very', 'wry', 'cry', 'pry', 'icy',
  'ivy', 'eye', 'cue', 'tie', 'pie', 'vie', 'owe', 'rue', 'orb', 'cub',
  'pub', 'rub', 'tub', 'cob', 'bob', 'rim', 'bin', 'pin', 'tin', 'pit',
  'bit', 'wit', 'rot', 'pot', 'cot', 'tot', 'bot', 'but', 'rut', 'nut',
  'put', 'vex', 'next', 'text', 'exit', 'zero', 'memo', 'mini', 'into', 'onto',
  'upon', 'been', 'teen', 'vein', 'rein', 'neon', 'tier', 'pier', 'wire', 'tire',
  'cove', 'wove', 'rove', 'norm', 'worm', 'tomb', 'comb', 'womb', 'numb', 'pump',
  'bump', 'cute', 'mute', 'tree', 'free', 'true', 'blue', 'into', 'open', 'copy',
];

export const UNIQUE_TOP_BOTTOM = Array.from(
  new Set(TOP_BOTTOM_WORDS.filter((w) => /^[qwertyuiopzxcvbnm]+$/.test(w)))
);
