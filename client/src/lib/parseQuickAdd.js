import { addDaysIso, todayLocalIso } from './date.js';

const PRIORITY_MAP = new Map([
  ['!rendah', 'low'],
  ['!sedang', 'medium'],
  ['!tinggi', 'high'],
]);

const PRIORITY_LABEL = {
  low: 'Prioritas Rendah',
  medium: 'Prioritas Sedang',
  high: 'Prioritas Tinggi',
};

const DUE_LABEL = {
  today: 'Hari ini',
  tomorrow: 'Besok',
  dayafter: 'Lusa',
};

const CATEGORY_MAP = new Map([
  ['kuliah', 'Kuliah'],
  ['organisasi', 'Organisasi'],
  ['pribadi', 'Pribadi'],
]);

function normalizeSpaces(text) {
  return text.replace(/\s+/g, ' ').trim();
}

function normalizeCategory(rawCategory) {
  const trimmed = String(rawCategory ?? '').trim();
  if (!trimmed) return null;
  const key = trimmed.toLowerCase();
  if (CATEGORY_MAP.has(key)) return CATEGORY_MAP.get(key);
  // fallback: capitalize first char
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

export function parseQuickAdd(input) {
  const raw = typeof input === 'string' ? input : '';
  const chips = [];
  let working = raw;

  // Extract due date keywords (hari ini, besok, lusa)
  const duePatterns = [
    { re: /\bhari\s+ini\b/i, key: 'today', offset: 0 },
    { re: /\bbesok\b/i, key: 'tomorrow', offset: 1 },
    { re: /\blusa\b/i, key: 'dayafter', offset: 2 },
  ];

  let dueKey = null;
  for (const p of duePatterns) {
    if (p.re.test(working)) {
      dueKey = p.key;
      working = working.replace(p.re, ' ');
      break;
    }
  }

  // Extract priority (last match wins)
  let priority = null;
  const priorityRe = /!(rendah|sedang|tinggi)\b/gi;
  let pMatch;
  while ((pMatch = priorityRe.exec(raw)) !== null) {
    const token = `!${pMatch[1].toLowerCase()}`;
    priority = PRIORITY_MAP.get(token) ?? null;
  }
  if (priority) {
    working = working.replace(/!(rendah|sedang|tinggi)\b/gi, ' ');
    chips.push({
      key: 'priority',
      label: PRIORITY_LABEL[priority] ?? 'Prioritas',
      value: priority,
      token: `!${priority === 'low' ? 'rendah' : priority === 'medium' ? 'sedang' : 'tinggi'}`,
    });
  }

  // Extract category (last #token wins)
  let category = null;
  const categoryRe = /#([^\s#]+)/g;
  let cMatch;
  while ((cMatch = categoryRe.exec(raw)) !== null) {
    category = cMatch[1].trim();
  }
  if (category) {
    working = working.replace(/#([^\s#]+)/g, ' ');
    const normalizedCategory = normalizeCategory(category);
    chips.push({
      key: 'category',
      label: `# ${normalizedCategory}`,
      value: normalizedCategory,
      token: `#${category}`,
    });
    category = normalizedCategory;
  } else {
    category = null;
  }

  // Due chip
  let dueDate = null;
  if (dueKey) {
    const today = todayLocalIso();
    const offset = dueKey === 'today' ? 0 : dueKey === 'tomorrow' ? 1 : 2;
    dueDate = addDaysIso(today, offset);
    chips.unshift({
      key: 'due',
      label: DUE_LABEL[dueKey] ?? 'Tanggal',
      value: dueDate,
      token: dueKey === 'today' ? 'hari ini' : dueKey === 'tomorrow' ? 'besok' : 'lusa',
    });
  }

  const title = normalizeSpaces(working);

  return {
    title,
    dueDate,
    priority,
    category,
    chips,
  };
}
