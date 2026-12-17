import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { parseQuickAdd } from './parseQuickAdd.js';

describe('parseQuickAdd', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 17)); // 2026-12-17 (local)
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('parses title, due, priority, and category', () => {
    const result = parseQuickAdd('Laporan PKK besok !tinggi #kuliah');
    expect(result.title).toBe('Laporan PKK');
    expect(result.dueDate).toBe('2026-12-18');
    expect(result.priority).toBe('high');
    expect(result.category).toBe('Kuliah');
    expect(result.chips.map((c) => c.key)).toEqual(['due', 'priority', 'category']);
  });

  it('parses hari ini and lusa', () => {
    const today = parseQuickAdd('Cek email hari ini');
    expect(today.title).toBe('Cek email');
    expect(today.dueDate).toBe('2026-12-17');

    const lusa = parseQuickAdd('Belanja lusa !rendah');
    expect(lusa.title).toBe('Belanja');
    expect(lusa.dueDate).toBe('2026-12-19');
    expect(lusa.priority).toBe('low');
  });

  it('keeps unmatched text as title and handles no matches', () => {
    const result = parseQuickAdd('Beli makanan');
    expect(result.title).toBe('Beli makanan');
    expect(result.dueDate).toBeNull();
    expect(result.priority).toBeNull();
    expect(result.category).toBeNull();
    expect(result.chips).toEqual([]);
  });

  it('uses last priority and last category when duplicated', () => {
    const result = parseQuickAdd('Tugas !sedang lanjutan !tinggi #kuliah #organisasi');
    expect(result.priority).toBe('high');
    expect(result.category).toBe('Organisasi');
    expect(result.title).toBe('Tugas lanjutan');
  });

  it('normalizes common category tokens', () => {
    expect(parseQuickAdd('A #pribadi').category).toBe('Pribadi');
  });
});
