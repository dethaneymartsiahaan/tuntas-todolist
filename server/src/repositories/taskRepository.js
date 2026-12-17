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
  // Keep the queue alive even if an operation fails.
  writeQueue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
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

export const taskRepository = {
  async getAll() {
    return readTasks();
  },

  async getById(id) {
    const tasks = await readTasks();
    return tasks.find((task) => task.id === id) ?? null;
  },

  async create(task) {
    return enqueueWrite(async () => {
      const tasks = await readTasks();
      tasks.push(task);
      await atomicWrite(tasks);
      return task;
    });
  },

  async update(id, updater) {
    return enqueueWrite(async () => {
      const tasks = await readTasks();
      const index = tasks.findIndex((task) => task.id === id);
      if (index === -1) return null;
      const updated = typeof updater === 'function' ? updater(tasks[index]) : { ...tasks[index], ...updater };
      tasks[index] = updated;
      await atomicWrite(tasks);
      return updated;
    });
  },

  async remove(id) {
    return enqueueWrite(async () => {
      const tasks = await readTasks();
      const index = tasks.findIndex((task) => task.id === id);
      if (index === -1) return false;
      tasks.splice(index, 1);
      await atomicWrite(tasks);
      return true;
    });
  },

  async saveAll(tasks) {
    return enqueueWrite(async () => {
      await atomicWrite(tasks);
      return tasks;
    });
  },

  async getNextOrder() {
    const tasks = await readTasks();
    if (tasks.length === 0) return 1;
    return Math.max(...tasks.map((task) => (typeof task.order === 'number' ? task.order : 0))) + 1;
  },

  // For tests: reset init state when DATA_FILE changes between test modules.
  _resetForTests() {
    initPromise = null;
    writeQueue = Promise.resolve();
  },
};
