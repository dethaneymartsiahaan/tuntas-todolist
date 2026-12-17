import { createClient } from '@supabase/supabase-js';
import { randomUUID } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { formatDateOffset } from '../utils/date.js';

function resolveDateToken(token, baseDate) {
  if (token === '__TODAY__') return formatDateOffset(0, baseDate);
  if (token === '__TOMORROW__') return formatDateOffset(1, baseDate);
  if (token === '__YESTERDAY__') return formatDateOffset(-1, baseDate);
  return token;
}

function materializeSeedValue(value, baseDate) {
  if (typeof value === 'string') {
    let out = value;
    out = out.replace(/__TODAY__/g, resolveDateToken('__TODAY__', baseDate));
    out = out.replace(/__TOMORROW__/g, resolveDateToken('__TOMORROW__', baseDate));
    out = out.replace(/__YESTERDAY__/g, resolveDateToken('__YESTERDAY__', baseDate));
    return out;
  }
  if (Array.isArray(value)) return value.map((item) => materializeSeedValue(item, baseDate));
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, val]) => [key, materializeSeedValue(val, baseDate)]),
    );
  }
  return value;
}

function normalizeSubtasks(subtasks) {
  if (!Array.isArray(subtasks)) return [];
  return subtasks.map((subtask) => ({
    id: String(subtask.id ?? randomUUID()),
    title: String(subtask.title ?? '').trim(),
    done: Boolean(subtask.done),
  }));
}

function toCamel(row) {
  if (!row) return null;
  return {
    id: row.id,
    title: row.title,
    notes: row.notes ?? '',
    done: Boolean(row.done),
    priority: row.priority ?? 'medium',
    category: row.category ?? null,
    dueDate: row.due_date ?? null,
    subtasks: Array.isArray(row.subtasks) ? row.subtasks : [],
    order: typeof (row.sort_order ?? row.order) === 'number' ? (row.sort_order ?? row.order) : 0,
    pomodoros: typeof row.pomodoros === 'number' ? row.pomodoros : 0,
    isFocus: Boolean(row.is_focus),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    completedAt: row.completed_at ?? null,
  };
}

function toSnake(task, userId) {
  const row = {
    id: task.id,
    title: task.title,
    notes: task.notes ?? '',
    done: task.done,
    priority: task.priority,
    category: task.category ?? null,
    due_date: task.dueDate ?? null,
    subtasks: normalizeSubtasks(task.subtasks),
    sort_order: task.order,
    pomodoros: task.pomodoros ?? 0,
    is_focus: Boolean(task.isFocus),
    created_at: task.createdAt,
    updated_at: task.updatedAt,
    completed_at: task.completedAt ?? null,
  };
  if (userId) row.user_id = userId;
  return row;
}

function getSupabaseClient() {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !supabaseKey) {
    throw new Error('SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY wajib di-set untuk repository Supabase');
  }
  return createClient(supabaseUrl, supabaseKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

let seedDone = false;

async function loadSeedTasks() {
  const seedCandidates = [
    path.resolve(process.cwd(), 'data', 'tasks.seed.json'),
    path.resolve(process.cwd(), 'server', 'data', 'tasks.seed.json'),
    new URL('../data/tasks.seed.json', import.meta.url).pathname.replace(/^\/+/, ''),
  ];
  for (const seedPath of seedCandidates) {
    try {
      const raw = await fs.readFile(seedPath, 'utf8');
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const baseDate = new Date();
        return materializeSeedValue(parsed, baseDate).map((t, i) => ({
          id: t.id || randomUUID(),
          title: String(t.title ?? '').trim(),
          notes: typeof t.notes === 'string' ? t.notes : '',
          done: Boolean(t.done),
          priority: ['low', 'medium', 'high'].includes(t.priority) ? t.priority : 'medium',
          category: t.category ?? null,
          due_date: t.dueDate ?? t.due_date ?? null,
          subtasks: normalizeSubtasks(t.subtasks),
        sort_order: typeof t.order === 'number' ? t.order : i + 1,
        pomodoros: typeof t.pomodoros === 'number' ? t.pomodoros : 0,
        is_focus: Boolean(t.isFocus ?? t.is_focus),
        created_at: t.createdAt ?? t.created_at ?? new Date().toISOString(),
        updated_at: t.updatedAt ?? t.updated_at ?? new Date().toISOString(),
        completed_at: t.completedAt ?? t.completed_at ?? null,
      }));
      }
    } catch {
      // try next
    }
  }
  return [];
}

async function ensureSeeded(supabase) {
  if (seedDone) return;
  const { count, error: countErr } = await supabase.from('tasks').select('id', { count: 'exact', head: true });
  if (countErr) {
    console.error('Supabase seed count error:', { message: countErr.message, code: countErr.code, details: countErr.details, hint: countErr.hint });
    throw countErr;
  }
  if (count && count > 0) {
    seedDone = true;
    return;
  }
  const seedRows = await loadSeedTasks();
  if (seedRows.length === 0) {
    seedDone = true;
    return;
  }
  const { error: insErr } = await supabase.from('tasks').insert(seedRows);
  if (insErr) {
    console.error('Supabase seed insert error:', {
      message: insErr.message,
      code: insErr.code,
      details: insErr.details,
      hint: insErr.hint,
      sampleRow: seedRows[0] ?? null,
    });
    throw insErr;
  }
  seedDone = true;
}

export function createSupabaseTaskRepository() {
  const supabase = getSupabaseClient();
  return {
    async getAll(userId) {
      await ensureSeeded(supabase);
      let query = supabase.from('tasks').select('*');
      if (userId) query = query.eq('user_id', userId);
      const { data, error } = await query;
      if (error) throw error;
      return (data ?? []).map(toCamel);
    },
    async getById(id, userId) {
      await ensureSeeded(supabase);
      let query = supabase.from('tasks').select('*').eq('id', id);
      if (userId) query = query.eq('user_id', userId);
      const { data, error } = await query.maybeSingle();
      if (error) throw error;
      return toCamel(data);
    },
    async create(task, userId) {
      await ensureSeeded(supabase);
      const row = toSnake(task, userId);
      const { data, error } = await supabase.from('tasks').insert(row).select('*').single();
      if (error) throw error;
      return toCamel(data);
    },
    async update(id, updater, userId) {
      await ensureSeeded(supabase);
      const existing = await this.getById(id, userId);
      if (!existing) return null;
      const next = typeof updater === 'function' ? updater(existing) : { ...existing, ...updater };
      const row = toSnake(next, userId);
      let query = supabase
        .from('tasks')
        .update({
          title: row.title,
          notes: row.notes,
          done: row.done,
          priority: row.priority,
          category: row.category,
          due_date: row.due_date,
          subtasks: row.subtasks,
          sort_order: row.sort_order,
          pomodoros: row.pomodoros,
          is_focus: row.is_focus,
          updated_at: row.updated_at,
          completed_at: row.completed_at,
        })
        .eq('id', id);
      if (userId) query = query.eq('user_id', userId);
      const { data, error } = await query.select('*').single();
      if (error) throw error;
      return toCamel(data);
    },
    async remove(id, userId) {
      await ensureSeeded(supabase);
      let query = supabase.from('tasks').delete().eq('id', id);
      if (userId) query = query.eq('user_id', userId);
      const { data, error } = await query.select('id');
      if (error) throw error;
      return Array.isArray(data) && data.length > 0;
    },
    async saveAll(tasks, userId) {
      await ensureSeeded(supabase);
      if (!Array.isArray(tasks) || tasks.length === 0) return tasks;
      const rows = tasks.map((t) => toSnake(t, userId));
      const { data, error } = await supabase.from('tasks').upsert(rows, { onConflict: 'id' }).select('*');
      if (error) throw error;
      const filtered = userId ? (data ?? []).filter((r) => r.user_id === userId) : data ?? [];
      return filtered.map(toCamel);
    },
    async getNextOrder(userId) {
      await ensureSeeded(supabase);
      let query = supabase.from('tasks').select('sort_order');
      if (userId) query = query.eq('user_id', userId);
      const { data, error } = await query;
      if (error) throw error;
      const orders = (data ?? []).map((r) => (typeof r.sort_order === 'number' ? r.sort_order : 0));
      if (orders.length === 0) return 1;
      return Math.max(...orders) + 1;
    },
    _resetForTests() {
      seedDone = false;
    },
  };
}
