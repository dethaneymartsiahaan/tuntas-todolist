import { fileTaskRepository } from './taskRepository.file.js';
import { createSupabaseTaskRepository } from './taskRepository.supabase.js';

let cachedRepo = null;

function resolveRepo() {
  const isTest = (process.env.NODE_ENV || '').toLowerCase() === 'test';
  const forceFile = process.env.TASKS_REPO === 'file';
  const useSupabase =
    !isTest &&
    !forceFile &&
    Boolean(process.env.SUPABASE_URL) &&
    Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY);
  if (!useSupabase) return fileTaskRepository;
  if (!cachedRepo) cachedRepo = createSupabaseTaskRepository();
  return cachedRepo;
}

export const taskRepository = new Proxy(
  {},
  {
    get(_target, prop) {
      const repo = resolveRepo();
      const val = repo[prop];
      if (typeof val === 'function') return val.bind(repo);
      return val;
    },
  },
);

export function isUsingSupabase() {
  const isTest = (process.env.NODE_ENV || '').toLowerCase() === 'test';
  const forceFile = process.env.TASKS_REPO === 'file';
  if (isTest || forceFile) return false;
  return Boolean(process.env.SUPABASE_URL) && Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY);
}

export function resetTaskRepositoryCacheForTests() {
  cachedRepo = null;
  fileTaskRepository._resetForTests?.();
}
