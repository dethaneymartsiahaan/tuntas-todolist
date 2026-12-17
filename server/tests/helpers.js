import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { vi } from 'vitest';

export async function createTestContext() {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'tuntas-test-'));
  const dataFile = path.join(tempDir, 'tasks.json');
  process.env.NODE_ENV = 'test';
  process.env.PORT = '3001';
  process.env.CLIENT_ORIGIN = 'http://localhost:5173';
  process.env.DATA_FILE = dataFile;

  vi.resetModules();
  const { app } = await import('../src/app.js');
  const { taskRepository } = await import('../src/repositories/taskRepository.js');
  taskRepository._resetForTests();

  return {
    app,
    dataFile,
    testUserId: 'test-user-1',
    async cleanup() {
      taskRepository._resetForTests();
      await fs.rm(tempDir, { recursive: true, force: true });
    },
  };
}

export async function seedTasks(dataFile, tasks) {
  await fs.writeFile(dataFile, JSON.stringify(tasks, null, 2), 'utf8');
}
