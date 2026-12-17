export const PRIORITIES = [
  { value: 'low', label: 'Rendah', icon: 'arrow_downward' },
  { value: 'medium', label: 'Sedang', icon: 'remove' },
  { value: 'high', label: 'Tinggi', icon: 'priority_high' },
];

export const CATEGORIES = ['Kuliah', 'Organisasi', 'Pribadi'];

export function getPriorityMeta(value) {
  return PRIORITIES.find((item) => item.value === value) ?? PRIORITIES[1];
}

export function getPriorityLabel(value) {
  return getPriorityMeta(value).label;
}

export function getStatusLabel(done) {
  return done ? 'Selesai' : 'Aktif';
}
