import { fileTaskRepository } from './taskRepository.file.js';
import { createSupabaseTaskRepository } from './taskRepository.supabase.js';

let cachedRepo = null;

function resolveRepo() {
  const useSupabase =
    Boolean(process.env.SUPABASE_URL) && Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY);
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
  return Boolean(process.env.SUPABASE_URL) && Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY);
}

export function resetTaskRepositoryCacheForTests() {
  cachedRepo = null;
  fileTaskRepository._resetForTests?.();
}
