import fs from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { dataFilePath } from '../config/env.js';
import { formatDateOffset } from '../utils/date.js';

let writeQueue = Promise.resolve();
let initPromise = null;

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

function normalizeTaskShape(task, index = 0) {
  const now = new Date().toISOString();
  return {
    id: typeof task.id === 'string' && task.id ? task.id : randomUUID(),
    title: String(task.title ?? '').trim(),
    notes: typeof task.notes === 'string' ? task.notes : '',
    done: Boolean(task.done),
    priority: ['low', 'medium', 'high'].includes(task.priority) ? task.priority : 'medium',
    category:
      task.category === null || task.category === undefined ? null : String(task.category).trim(),
    dueDate: typeof task.dueDate === 'string' || task.dueDate === null ? task.dueDate : null,
    subtasks: Array.isArray(task.subtasks)
      ? task.subtasks.map((subtask) => ({
          id: String(subtask.id ?? randomUUID()),
          title: String(subtask.title ?? '').trim(),
          done: Boolean(subtask.done),
        }))
      : [],
    order: typeof task.order === 'number' ? task.order : index + 1,
    pomodoros:
      typeof task.pomodoros === 'number' && Number.isInteger(task.pomodoros) && task.pomodoros >= 0
        ? task.pomodoros
        : 0,
    isFocus: Boolean(task.isFocus),
    createdAt: typeof task.createdAt === 'string' ? task.createdAt : now,
    updatedAt: typeof task.updatedAt === 'string' ? task.updatedAt : now,
    completedAt: typeof task.completedAt === 'string' || task.completedAt === null ? task.completedAt : null,
  };
}

async function atomicWrite(tasks) {
  const dir = path.dirname(dataFilePath);
  await fs.mkdir(dir, { recursive: true });
  const tempPath = path.join(dir, `.${path.basename(dataFilePath)}.${process.pid}.${Date.now()}.tmp`);
  const payload = JSON.stringify(tasks, null, 2);
  await fs.writeFile(tempPath, payload, 'utf8');
  await fs.rename(tempPath, dataFilePath);
}

function enqueueWrite(operation) {
  const run = writeQueue.then(operation, operation);
  writeQueue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

async function ensureDataFile() {
  if (initPromise) return initPromise;
  initPromise = (async () => {
    await fs.mkdir(path.dirname(dataFilePath), { recursive: true });
    try {
      await fs.access(dataFilePath);
      return;
    } catch {
      // continue to seed init
    }

    const seedCandidates = [
      path.resolve(process.cwd(), 'data', 'tasks.seed.json'),
      path.resolve(process.cwd(), 'server', 'data', 'tasks.seed.json'),
      new URL('../data/tasks.seed.json', import.meta.url).pathname.replace(/^\/+/, ''),
    ];
    let seed = [];
    for (const seedPath of seedCandidates) {
      try {
        const raw = await fs.readFile(seedPath, 'utf8');
        seed = JSON.parse(raw);
        break;
      } catch {
        // try next
      }
    }

    const baseDate = new Date();
    const materialized = materializeSeedValue(seed, baseDate);
    const normalized = Array.isArray(materialized)
      ? materialized.map((task, index) => normalizeTaskShape(task, index))
      : [];
    await atomicWrite(normalized);
  })().catch((error) => {
    initPromise = null;
    throw error;
  });
  return initPromise;
}

async function readTasks() {
  await ensureDataFile();
  try {
    const raw = await fs.readFile(dataFilePath, 'utf8');
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((task, index) => normalizeTaskShape(task, index));
  } catch (error) {
    if (error.code === 'ENOENT') {
      await ensureDataFile();
      return readTasks();
    }
    throw error;
  }
}

export const fileTaskRepository = {
  async getAll(userId) {
    const tasks = await readTasks();
    if (!userId) return tasks;
    return tasks.filter((task) => task.user_id === userId || task.userId === userId || !task.user_id);
  },

  async getById(id, userId) {
    const tasks = await readTasks();
    const task = tasks.find((t) => t.id === id) ?? null;
    if (!task) return null;
    if (userId && task.user_id && task.user_id !== userId && task.userId !== userId) return null;
    return task;
  },

  async create(task, userId) {
    return enqueueWrite(async () => {
      const tasks = await readTasks();
      const toSave = userId ? { ...task, user_id: userId } : task;
      tasks.push(toSave);
      await atomicWrite(tasks);
      return toSave;
    });
  },

  async update(id, updater, userId) {
    return enqueueWrite(async () => {
      const tasks = await readTasks();
      const index = tasks.findIndex((task) => task.id === id);
      if (index === -1) return null;
      if (userId && tasks[index].user_id && tasks[index].user_id !== userId && tasks[index].userId !== userId) return null;
      const updated = typeof updater === 'function' ? updater(tasks[index]) : { ...tasks[index], ...updater };
      tasks[index] = userId ? { ...updated, user_id: userId } : updated;
      await atomicWrite(tasks);
      return tasks[index];
    });
  },

  async remove(id, userId) {
    return enqueueWrite(async () => {
      const tasks = await readTasks();
      const index = tasks.findIndex((task) => task.id === id);
      if (index === -1) return false;
      if (userId && tasks[index].user_id && tasks[index].user_id !== userId && tasks[index].userId !== userId) return false;
      tasks.splice(index, 1);
      await atomicWrite(tasks);
      return true;
    });
  },

  async saveAll(tasks, userId) {
    return enqueueWrite(async () => {
      const existing = await readTasks();
      const others = userId ? existing.filter((t) => t.user_id && t.user_id !== userId && t.userId !== userId) : [];
      const merged = [...others, ...(userId ? tasks.map((t) => ({ ...t, user_id: userId })) : tasks)];
      await atomicWrite(merged);
      return userId ? merged.filter((t) => t.user_id === userId || t.userId === userId) : merged;
    });
  },

  async getNextOrder(userId) {
    const tasks = await readTasks();
    const scoped = userId ? tasks.filter((t) => !t.user_id || t.user_id === userId || t.userId === userId) : tasks;
    if (scoped.length === 0) return 1;
    return Math.max(...scoped.map((task) => (typeof task.order === 'number' ? task.order : 0))) + 1;
  },

  _resetForTests() {
    initPromise = null;
    writeQueue = Promise.resolve();
  },
};
