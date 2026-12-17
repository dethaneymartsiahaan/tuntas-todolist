import { randomUUID } from 'node:crypto';
import { taskRepository } from '../repositories/taskRepository.js';
import { AppError } from '../utils/AppError.js';
import { nowIso } from '../utils/date.js';

const PRIORITY_RANK = { high: 3, medium: 2, low: 1 };

function normalizeCategory(value) {
  if (value === null || value === undefined) return null;
  const trimmed = String(value).trim();
  return trimmed.length === 0 ? null : trimmed;
}

function buildTask(payload, order) {
  const timestamp = nowIso();
  const done = Boolean(payload.done);
  return {
    id: randomUUID(),
    title: payload.title,
    notes: payload.notes ?? '',
    done,
    priority: payload.priority ?? 'medium',
    category: normalizeCategory(payload.category ?? null),
    dueDate: payload.dueDate ?? null,
    subtasks: payload.subtasks ?? [],
    order,
    pomodoros: payload.pomodoros ?? 0,
    isFocus: Boolean(payload.isFocus),
    createdAt: timestamp,
    updatedAt: timestamp,
    completedAt: done ? timestamp : null,
  };
}

function sortTasks(tasks, sort, dir) {
  const direction = dir === 'asc' ? 1 : -1;
  const sorted = [...tasks].sort((a, b) => {
    let result = 0;
    switch (sort) {
      case 'dueDate': {
        const aDate = a.dueDate ?? null;
        const bDate = b.dueDate ?? null;
        if (aDate === bDate) result = 0;
        else if (aDate === null) result = 1;
        else if (bDate === null) result = -1;
        else result = aDate.localeCompare(bDate);
        break;
      }
      case 'priority':
        result = (PRIORITY_RANK[a.priority] ?? 0) - (PRIORITY_RANK[b.priority] ?? 0);
        break;
      case 'order':
        result = (a.order ?? 0) - (b.order ?? 0);
        break;
      case 'createdAt':
      default:
        result = a.createdAt.localeCompare(b.createdAt);
        break;
    }
    if (result === 0) {
      result = a.createdAt.localeCompare(b.createdAt);
    }
    return result * direction;
  });
  return sorted;
}

function paginate(items, page, limit) {
  const total = items.length;
  const totalPages = total === 0 ? 0 : Math.ceil(total / limit);
  const start = (page - 1) * limit;
  const data = start >= total ? [] : items.slice(start, start + limit);
  return { data, meta: { total, page, limit, totalPages } };
}

export const taskService = {
  async list(query, userId) {
    const { status, priority, category, q, sort, dir, page, limit } = query;
    let tasks = await taskRepository.getAll(userId);

    if (status === 'active') tasks = tasks.filter((task) => !task.done);
    if (status === 'done') tasks = tasks.filter((task) => task.done);
    if (priority) tasks = tasks.filter((task) => task.priority === priority);
    if (category) {
      const needle = category.toLowerCase();
      tasks = tasks.filter((task) => (task.category ?? '').toLowerCase() === needle);
    }
    if (q) {
      const needle = q.toLowerCase();
      tasks = tasks.filter((task) => {
        const title = task.title.toLowerCase();
        const notes = (task.notes ?? '').toLowerCase();
        return title.includes(needle) || notes.includes(needle);
      });
    }

    const sorted = sortTasks(tasks, sort, dir);
    return paginate(sorted, page, limit);
  },

  async getById(id, userId) {
    const task = await taskRepository.getById(id, userId);
    if (!task) {
      throw AppError.notFound('Task tidak ditemukan');
    }
    return task;
  },

  async create(payload, userId) {
    const order =
      typeof payload.order === 'number' ? payload.order : await taskRepository.getNextOrder(userId);
    const task = buildTask(payload, order);
    const created = await taskRepository.create(task, userId);
    if (created.isFocus) {
      const all = await taskRepository.getAll(userId);
      const changed = all.filter((t) => t.id !== created.id && t.isFocus);
      if (changed.length > 0) {
        const updatedAll = all.map((t) => (t.id === created.id ? t : { ...t, isFocus: false, updatedAt: nowIso() }));
        await taskRepository.saveAll(updatedAll, userId);
        return updatedAll.find((t) => t.id === created.id) ?? created;
      }
    }
    return created;
  },

  async update(id, payload, userId) {
    const existing = await taskRepository.getById(id, userId);
    if (!existing) {
      throw AppError.notFound('Task tidak ditemukan');
    }

    const timestamp = nowIso();
    const next = { ...existing };

    if (Object.prototype.hasOwnProperty.call(payload, 'title')) next.title = payload.title;
    if (Object.prototype.hasOwnProperty.call(payload, 'notes')) next.notes = payload.notes;
    if (Object.prototype.hasOwnProperty.call(payload, 'priority')) next.priority = payload.priority;
    if (Object.prototype.hasOwnProperty.call(payload, 'category'))
      next.category = normalizeCategory(payload.category);
    if (Object.prototype.hasOwnProperty.call(payload, 'dueDate')) next.dueDate = payload.dueDate;
    if (Object.prototype.hasOwnProperty.call(payload, 'subtasks')) next.subtasks = payload.subtasks;
    if (Object.prototype.hasOwnProperty.call(payload, 'order')) next.order = payload.order;
    if (Object.prototype.hasOwnProperty.call(payload, 'pomodoros')) next.pomodoros = payload.pomodoros;
    if (Object.prototype.hasOwnProperty.call(payload, 'isFocus')) next.isFocus = payload.isFocus;

    if (Object.prototype.hasOwnProperty.call(payload, 'done')) {
      next.done = payload.done;
      if (payload.done && !existing.done) {
        next.completedAt = timestamp;
      } else if (!payload.done && existing.done) {
        next.completedAt = null;
      } else if (payload.done && existing.done) {
        next.completedAt = existing.completedAt ?? timestamp;
      } else {
        next.completedAt = null;
      }
    }

    next.updatedAt = timestamp;

    const updated = await taskRepository.update(id, () => next, userId);
    if (!updated) {
      throw AppError.notFound('Task tidak ditemukan');
    }

    if (payload.isFocus === true) {
      const all = await taskRepository.getAll(userId);
      const others = all.filter((t) => t.id !== id && t.isFocus);
      if (others.length > 0) {
        const updatedAll = all.map((t) => {
          if (t.id === id) return updated;
          if (t.isFocus) return { ...t, isFocus: false, updatedAt: timestamp };
          return t;
        });
        await taskRepository.saveAll(updatedAll, userId);
        return updatedAll.find((t) => t.id === id) ?? updated;
      }
    }

    return updated;
  },

  async remove(id, userId) {
    const removed = await taskRepository.remove(id, userId);
    if (!removed) {
      throw AppError.notFound('Task tidak ditemukan');
    }
  },
};
