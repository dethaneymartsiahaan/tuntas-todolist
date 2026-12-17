import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import { createTestContext, seedTasks } from './helpers.js';

const TASKS = [
  {
    id: '11111111-1111-4111-8111-111111111111',
    title: 'Laporan kuliah',
    notes: '',
    done: false,
    priority: 'high',
    category: 'Kuliah',
    dueDate: '2026-12-17',
    subtasks: [],
    order: 1,
    pomodoros: 0,
    isFocus: true,
    createdAt: '2026-12-16T08:00:00.000Z',
    updatedAt: '2026-12-16T08:00:00.000Z',
    completedAt: null,
  },
];

function geminiResponse(text = 'Fokus pada Laporan kuliah hari ini.') {
  return {
    ok: true,
    status: 200,
    json: async () => ({
      candidates: [{ content: { parts: [{ text }] } }],
    }),
  };
}

describe('POST /api/v1/ai/chat', () => {
  let context;

  beforeEach(async () => {
    vi.stubEnv('GEMINI_API_KEY', 'test-key');
    vi.stubEnv('GEMINI_MODEL', 'gemini-2.5-flash');
    context = await createTestContext();
    await seedTasks(context.dataFile, TASKS);
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(geminiResponse()));
  });

  afterEach(async () => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    await context.cleanup();
  });

  it('mengembalikan balasan asisten dengan konteks task user', async () => {
    const response = await request(context.app)
      .post('/api/v1/ai/chat')
      .set('x-test-user-id', context.testUserId)
      .send({ message: 'Prioritas hari ini?' });

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ data: { reply: 'Fokus pada Laporan kuliah hari ini.' } });

    const fetchMock = globalThis.fetch;
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const body = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(body.systemInstruction.parts[0].text).toContain('Laporan kuliah');
    expect(body.contents.at(-1)).toEqual({
      role: 'user',
      parts: [{ text: 'Prioritas hari ini?' }],
    });
  });

  it('menolak pesan kosong dan history lebih dari 10', async () => {
    const empty = await request(context.app)
      .post('/api/v1/ai/chat')
      .set('x-test-user-id', context.testUserId)
      .send({ message: '   ' });
    expect(empty.status).toBe(422);
    expect(empty.body.error.code).toBe('VALIDATION_ERROR');

    const longHistory = Array.from({ length: 11 }, (_, index) => ({
      role: 'user',
      text: `Pesan ${index + 1}`,
    }));
    const history = await request(context.app)
      .post('/api/v1/ai/chat')
      .set('x-test-user-id', context.testUserId)
      .send({ message: 'Halo', history: longHistory });
    expect(history.status).toBe(422);
  });

  it('menolak tanpa autentikasi', async () => {
    const response = await request(context.app)
      .post('/api/v1/ai/chat')
      .send({ message: 'Halo' });

    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe('UNAUTHORIZED');
  });

  it('memberi pesan ramah saat API key belum diatur', async () => {
    vi.stubEnv('GEMINI_API_KEY', '');
    vi.stubEnv('GEMINI_API_KEY_2', '');
    vi.stubEnv('GEMINI_API_KEY_3', '');

    const response = await request(context.app)
      .post('/api/v1/ai/chat')
      .set('x-test-user-id', context.testUserId)
      .send({ message: 'Halo' });

    expect(response.status).toBe(502);
    expect(response.body.error.message).toContain('API key Gemini belum diatur');
    expect(globalThis.fetch).not.toHaveBeenCalled();
  });

  it('melakukan fallback ke GEMINI_API_KEY_2 jika key pertama terkena rate limit 429', async () => {
    vi.stubEnv('GEMINI_API_KEY', 'key-utama');
    vi.stubEnv('GEMINI_API_KEY_2', 'key-cadangan');

    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({ ok: false, status: 429, json: async () => ({}) })
      .mockResolvedValueOnce(geminiResponse('Berhasil via key cadangan.'));

    vi.stubGlobal('fetch', fetchMock);

    const response = await request(context.app)
      .post('/api/v1/ai/chat')
      .set('x-test-user-id', context.testUserId)
      .send({ message: 'Halo' });

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ data: { reply: 'Berhasil via key cadangan.' } });
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls[0][0]).toContain('key=key-utama');
    expect(fetchMock.mock.calls[1][0]).toContain('key=key-cadangan');
  });

  it('tidak mencoba key berikutnya jika key pertama mendapat error non-429', async () => {
    vi.stubEnv('GEMINI_API_KEY', 'key-1');
    vi.stubEnv('GEMINI_API_KEY_2', 'key-2');

    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({ ok: false, status: 400, json: async () => ({}) });

    vi.stubGlobal('fetch', fetchMock);

    const response = await request(context.app)
      .post('/api/v1/ai/chat')
      .set('x-test-user-id', context.testUserId)
      .send({ message: 'Halo' });

    expect(response.status).toBe(502);
    expect(response.body.error.message).toContain('asisten sedang tidak bisa merespons');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('memberi pesan ramah saat Gemini rate limit', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({ ok: false, status: 429, json: async () => ({}) }),
    );

    const response = await request(context.app)
      .post('/api/v1/ai/chat')
      .set('x-test-user-id', context.testUserId)
      .send({ message: 'Halo' });

    expect(response.status).toBe(502);
    expect(response.body.error.message).toContain('Terlalu banyak permintaan');
  });

  it('memberi pesan ramah saat Gemini gagal merespons', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({ ok: false, status: 500, json: async () => ({}) }),
    );

    const response = await request(context.app)
      .post('/api/v1/ai/chat')
      .set('x-test-user-id', context.testUserId)
      .send({ message: 'Halo' });

    expect(response.status).toBe(502);
    expect(response.body.error.message).toContain('asisten sedang tidak bisa merespons');
  });
});
