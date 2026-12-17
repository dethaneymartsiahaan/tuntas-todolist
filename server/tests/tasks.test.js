import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { createTestContext, seedTasks } from './helpers.js';

const FIXED_TASKS = [
  {
    id: '11111111-1111-4111-8111-111111111111',
    title: 'Tugas Aljabar',
    notes: 'Kerjakan latihan bab 2',
    done: false,
    priority: 'high',
    category: 'Kuliah',
    dueDate: '2026-12-18',
    subtasks: [],
    order: 1,
    pomodoros: 0,
    isFocus: false,
    createdAt: '2026-12-16T08:00:00.000Z',
    updatedAt: '2026-12-16T08:00:00.000Z',
    completedAt: null,
  },
  {
    id: '22222222-2222-4222-8222-222222222222',
    title: 'Rapat panitia',
    notes: 'Siapkan agenda rapat',
    done: true,
    priority: 'medium',
    category: 'Organisasi',
    dueDate: '2026-12-17',
    subtasks: [],
    order: 2,
    pomodoros: 1,
    isFocus: false,
    createdAt: '2026-12-15T08:00:00.000Z',
    updatedAt: '2026-12-16T09:00:00.000Z',
    completedAt: '2026-12-16T09:00:00.000Z',
  },
  {
    id: '33333333-3333-4333-8333-333333333333',
    title: 'Beli kebutuhan',
    notes: 'Sabun dan sampo',
    done: false,
    priority: 'low',
    category: 'Pribadi',
    dueDate: null,
    subtasks: [],
    order: 3,
    pomodoros: 0,
    isFocus: false,
    createdAt: '2026-12-14T08:00:00.000Z',
    updatedAt: '2026-12-14T08:00:00.000Z',
    completedAt: null,
  },
];

describe('Tasks API', () => {
  let context;

  beforeEach(async () => {
    context = await createTestContext();
    await seedTasks(context.dataFile, FIXED_TASKS);
  });

  afterEach(async () => {
    await context.cleanup();
  });

  it('membuat task baru dengan nilai bawaan', async () => {
    const response = await request(context.app)
      .post('/api/v1/tasks')
      .set('x-test-user-id', context.testUserId)
      .send({ title: '  Belajar React  ' });

    expect(response.status).toBe(201);
    expect(response.headers.location).toMatch(/^\/api\/v1\/tasks\/.+/);
    expect(response.body.data).toMatchObject({
      title: 'Belajar React',
      notes: '',
      done: false,
      priority: 'medium',
      category: null,
      dueDate: null,
      subtasks: [],
      pomodoros: 0,
      isFocus: false,
      completedAt: null,
    });
    expect(response.body.data.id).toBeTruthy();
    expect(response.body.data.createdAt).toBeTruthy();
    expect(response.body.data.updatedAt).toBeTruthy();
  });

  it('menolak pembuatan task tanpa judul', async () => {
    const response = await request(context.app)
      .post('/api/v1/tasks')
      .set('x-test-user-id', context.testUserId)
      .send({ title: '   ' });

    expect(response.status).toBe(422);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
    expect(response.body.error.details).toEqual(
      expect.arrayContaining([expect.objectContaining({ field: 'title' })]),
    );
  });

  it('menolak pembuatan task dengan judul terlalu panjang', async () => {
    const response = await request(context.app)
      .post('/api/v1/tasks')
      .set('x-test-user-id', context.testUserId)
      .send({ title: 'a'.repeat(121) });

    expect(response.status).toBe(422);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('menolak field yang tidak dikenal saat membuat task', async () => {
    const response = await request(context.app)
      .post('/api/v1/tasks')
      .set('x-test-user-id', context.testUserId)
      .send({ title: 'Task', unknownField: 'x' });

    expect(response.status).toBe(422);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('mengambil daftar task dengan meta', async () => {
    const response = await request(context.app).get('/api/v1/tasks').set('x-test-user-id', context.testUserId);

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(3);
    expect(response.body.meta).toEqual({ total: 3, page: 1, limit: 50, totalPages: 1 });
  });

  it('mendukung filter status, priority, category, dan pencarian q', async () => {
    const active = await request(context.app).get('/api/v1/tasks?status=active').set('x-test-user-id', context.testUserId);
    expect(active.body.data.every((task) => task.done === false)).toBe(true);

    const high = await request(context.app).get('/api/v1/tasks?priority=high').set('x-test-user-id', context.testUserId);
    expect(high.body.data).toHaveLength(1);
    expect(high.body.data[0].title).toBe('Tugas Aljabar');

    const org = await request(context.app).get('/api/v1/tasks?category=Organisasi').set('x-test-user-id', context.testUserId);
    expect(org.body.data).toHaveLength(1);
    expect(org.body.data[0].category).toBe('Organisasi');

    const search = await request(context.app).get('/api/v1/tasks?q=agenda').set('x-test-user-id', context.testUserId);
    expect(search.body.data).toHaveLength(1);
    expect(search.body.data[0].id).toBe(FIXED_TASKS[1].id);
  });

  it('mendukung sort, dir, dan pagination', async () => {
    const sorted = await request(context.app).get('/api/v1/tasks?sort=priority&dir=desc').set('x-test-user-id', context.testUserId);
    expect(sorted.body.data.map((task) => task.priority)).toEqual(['high', 'medium', 'low']);

    const page1 = await request(context.app).get('/api/v1/tasks?sort=createdAt&dir=asc&page=1&limit=2').set('x-test-user-id', context.testUserId);
    expect(page1.body.data).toHaveLength(2);
    expect(page1.body.meta).toEqual({ total: 3, page: 1, limit: 2, totalPages: 2 });

    const page2 = await request(context.app).get('/api/v1/tasks?sort=createdAt&dir=asc&page=2&limit=2').set('x-test-user-id', context.testUserId);
    expect(page2.body.data).toHaveLength(1);
    expect(page2.body.meta.page).toBe(2);
  });

  it('mengambil task berdasarkan id', async () => {
    const response = await request(context.app).get(`/api/v1/tasks/${FIXED_TASKS[0].id}`).set('x-test-user-id', context.testUserId);

    expect(response.status).toBe(200);
    expect(response.body.data.id).toBe(FIXED_TASKS[0].id);
  });

  it('mengembalikan 404 untuk task yang tidak ada', async () => {
    const response = await request(context.app)
      .get('/api/v1/tasks/99999999-9999-4999-8999-999999999999')
      .set('x-test-user-id', context.testUserId);

    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe('NOT_FOUND');
  });

  it('memperbarui task sebagian dan mengatur completedAt saat selesai', async () => {
    const response = await request(context.app)
      .patch(`/api/v1/tasks/${FIXED_TASKS[0].id}`)
      .set('x-test-user-id', context.testUserId)
      .send({ done: true, title: 'Tugas Aljabar Revisi' });

    expect(response.status).toBe(200);
    expect(response.body.data.title).toBe('Tugas Aljabar Revisi');
    expect(response.body.data.done).toBe(true);
    expect(response.body.data.completedAt).toBeTruthy();

    const undone = await request(context.app)
      .patch(`/api/v1/tasks/${FIXED_TASKS[0].id}`)
      .set('x-test-user-id', context.testUserId)
      .send({ done: false });
    expect(undone.status).toBe(200);
    expect(undone.body.data.done).toBe(false);
    expect(undone.body.data.completedAt).toBeNull();
  });

  it('menolak patch kosong atau field tidak dikenal', async () => {
    const empty = await request(context.app)
      .patch(`/api/v1/tasks/${FIXED_TASKS[0].id}`)
      .set('x-test-user-id', context.testUserId)
      .send({});
    expect(empty.status).toBe(422);
    expect(empty.body.error.code).toBe('VALIDATION_ERROR');

    const unknown = await request(context.app)
      .patch(`/api/v1/tasks/${FIXED_TASKS[0].id}`)
      .set('x-test-user-id', context.testUserId)
      .send({ nope: true });
    expect(unknown.status).toBe(422);
    expect(unknown.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('menolak patch ke task yang tidak ada', async () => {
    const response = await request(context.app)
      .patch('/api/v1/tasks/99999999-9999-4999-8999-999999999999')
      .set('x-test-user-id', context.testUserId)
      .send({ title: 'X' });

    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe('NOT_FOUND');
  });

  it('menghapus task dan mengembalikan 404 setelahnya', async () => {
    const del = await request(context.app).delete(`/api/v1/tasks/${FIXED_TASKS[2].id}`).set('x-test-user-id', context.testUserId);
    expect(del.status).toBe(204);

    const after = await request(context.app).get(`/api/v1/tasks/${FIXED_TASKS[2].id}`).set('x-test-user-id', context.testUserId);
    expect(after.status).toBe(404);
  });

  it('menolak query yang tidak dikenal', async () => {
    const response = await request(context.app).get('/api/v1/tasks?foo=bar').set('x-test-user-id', context.testUserId);

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('BAD_REQUEST');
  });

  it('menolak JSON body yang rusak', async () => {
    const response = await request(context.app)
      .post('/api/v1/tasks')
      .set('Content-Type', 'application/json')
      .set('x-test-user-id', context.testUserId)
      .send('{bad json');

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('BAD_REQUEST');
  });

  it('menjaga isFocus eksklusif saat POST dan PATCH', async () => {
    const first = await request(context.app).post('/api/v1/tasks').set('x-test-user-id', context.testUserId).send({ title: 'Fokus A', isFocus: true });
    expect(first.status).toBe(201);
    expect(first.body.data.isFocus).toBe(true);

    const second = await request(context.app).post('/api/v1/tasks').set('x-test-user-id', context.testUserId).send({ title: 'Fokus B', isFocus: true });
    expect(second.status).toBe(201);
    expect(second.body.data.isFocus).toBe(true);

    const listAfterCreate = await request(context.app).get('/api/v1/tasks').set('x-test-user-id', context.testUserId);
    const aAfterCreate = listAfterCreate.body.data.find((t) => t.id === first.body.data.id);
    const bAfterCreate = listAfterCreate.body.data.find((t) => t.id === second.body.data.id);
    expect(aAfterCreate.isFocus).toBe(false);
    expect(bAfterCreate.isFocus).toBe(true);

    const patchA = await request(context.app)
      .patch(`/api/v1/tasks/${first.body.data.id}`)
      .set('x-test-user-id', context.testUserId)
      .send({ isFocus: true });
    expect(patchA.status).toBe(200);
    expect(patchA.body.data.isFocus).toBe(true);

    const listAfterPatch = await request(context.app).get('/api/v1/tasks').set('x-test-user-id', context.testUserId);
    const aAfterPatch = listAfterPatch.body.data.find((t) => t.id === first.body.data.id);
    const bAfterPatch = listAfterPatch.body.data.find((t) => t.id === second.body.data.id);
    expect(aAfterPatch.isFocus).toBe(true);
    expect(bAfterPatch.isFocus).toBe(false);
  });
});
