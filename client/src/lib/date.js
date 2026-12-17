const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function todayLocalIso() {
  return formatDateLocal(new Date());
}

export function formatDateLocal(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDaysIso(isoDate, days) {
  const date = parseIsoDate(isoDate);
  date.setDate(date.getDate() + days);
  return formatDateLocal(date);
}

export function parseIsoDate(isoDate) {
  if (typeof isoDate !== 'string' || !ISO_DATE_RE.test(isoDate)) return new Date(NaN);
  const [year, month, day] = isoDate.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function isValidIsoDate(value) {
  if (typeof value !== 'string' || !ISO_DATE_RE.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
}

export function formatDateLabel(isoDate) {
  if (!isValidIsoDate(isoDate)) return '';
  const date = parseIsoDate(isoDate);
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function getDueStatus(dueDate, referenceDate = todayLocalIso()) {
  if (!isValidIsoDate(dueDate)) return null;
  if (dueDate < referenceDate) return 'overdue';
  if (dueDate === referenceDate) return 'today';
  if (dueDate === addDaysIso(referenceDate, 1)) return 'tomorrow';
  return 'upcoming';
}

export function getDueLabel(dueDate, referenceDate = todayLocalIso()) {
  const status = getDueStatus(dueDate, referenceDate);
  if (!status) return '';
  if (status === 'overdue') return 'Terlambat';
  if (status === 'today') return 'Hari ini';
  if (status === 'tomorrow') return 'Besok';
  return formatDateLabel(dueDate);
}
