import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { createTestContext, seedTasks } from './helpers.js';

const TASKS = [
  {
    id: '11111111-1111-4111-8111-111111111111',
    title: 'Tugas hari ini selesai',
    notes: '',
    done: true,
    priority: 'high',
    category: 'Kuliah',
    dueDate: '2026-12-17',
    subtasks: [],
    order: 1,
    pomodoros: 0,
    isFocus: false,
    createdAt: '2026-12-16T08:00:00.000Z',
    updatedAt: '2026-12-17T08:00:00.000Z',
    completedAt: '2026-12-17T08:00:00.000Z',
  },
  {
    id: '22222222-2222-4222-8222-222222222222',
    title: 'Tugas hari ini aktif',
    notes: '',
    done: false,
    priority: 'medium',
    category: 'Kuliah',
    dueDate: '2026-12-17',
    subtasks: [],
    order: 2,
    pomodoros: 0,
    isFocus: false,
    createdAt: '2026-12-16T08:00:00.000Z',
    updatedAt: '2026-12-16T08:00:00.000Z',
    completedAt: null,
  },
  {
    id: '33333333-3333-4333-8333-333333333333',
    title: 'Tugas terlambat',
    notes: '',
    done: false,
    priority: 'low',
    category: 'Pribadi',
    dueDate: '2026-12-16',
    subtasks: [],
    order: 3,
    pomodoros: 0,
    isFocus: false,
    createdAt: '2026-12-15T08:00:00.000Z',
    updatedAt: '2026-12-15T08:00:00.000Z',
    completedAt: null,
  },
  {
    id: '44444444-4444-4444-8444-444444444444',
    title: 'Tugas besok',
    notes: '',
    done: false,
    priority: 'low',
    category: 'Pribadi',
    dueDate: '2026-12-18',
    subtasks: [],
    order: 4,
    pomodoros: 0,
    isFocus: false,
    createdAt: '2026-12-15T08:00:00.000Z',
    updatedAt: '2026-12-15T08:00:00.000Z',
    completedAt: null,
  },
];

describe('GET /api/v1/stats/today', () => {
  let context;

  beforeEach(async () => {
    context = await createTestContext();
    await seedTasks(context.dataFile, TASKS);
  });

  afterEach(async () => {
    await context.cleanup();
  });

  it('mengembalikan statistik hari ini berdasarkan date', async () => {
    const response = await request(context.app)
      .get('/api/v1/stats/today?date=2026-12-17')
      .set('x-test-user-id', context.testUserId);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      data: {
        date: '2026-12-17',
        total: 2,
        done: 1,
        percent: 50,
        overdue: 1,
      },
    });
  });

  it('menolak bila date tidak ada atau tidak valid', async () => {
    const missing = await request(context.app).get('/api/v1/stats/today').set('x-test-user-id', context.testUserId);
    expect(missing.status).toBe(400);
    expect(missing.body.error.code).toBe('BAD_REQUEST');

    const invalid = await request(context.app).get('/api/v1/stats/today?date=17-12-2026').set('x-test-user-id', context.testUserId);
    expect(invalid.status).toBe(400);
    expect(invalid.body.error.code).toBe('BAD_REQUEST');
  });
});
