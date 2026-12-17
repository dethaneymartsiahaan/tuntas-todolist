import 'dotenv/config';
import path from 'node:path';
import { z } from 'zod';

const emptyToUndefined = (val) => (typeof val === 'string' && val.trim() === '' ? undefined : val);

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(3001),
  CLIENT_ORIGIN: z.string().trim().min(1).default('http://localhost:5173'),
  DATA_FILE: z.preprocess(emptyToUndefined, z.string().trim().min(1).optional()),
  SUPABASE_URL: z.preprocess(emptyToUndefined, z.string().trim().min(1).optional()),
  SUPABASE_SERVICE_ROLE_KEY: z.preprocess(emptyToUndefined, z.string().trim().min(1).optional()),
  SUPABASE_ANON_KEY: z.preprocess(emptyToUndefined, z.string().trim().min(1).optional()),
  GEMINI_API_KEY: z.preprocess(emptyToUndefined, z.string().trim().min(1).optional()),
  GEMINI_API_KEY_2: z.preprocess(emptyToUndefined, z.string().trim().min(1).optional()),
  GEMINI_API_KEY_3: z.preprocess(emptyToUndefined, z.string().trim().min(1).optional()),
  GEMINI_MODEL: z.preprocess(emptyToUndefined, z.string().trim().min(1).default('gemini-2.5-flash')),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const details = parsed.error.issues.map((issue) => ({
    field: issue.path.join('.'),
    message: issue.message,
  }));
  console.error('Konfigurasi environment tidak valid:', details);
  process.exit(1);
}

const env = parsed.data;

let resolvedDataFile;
if (env.DATA_FILE && env.DATA_FILE.trim().length > 0) {
  resolvedDataFile = path.isAbsolute(env.DATA_FILE)
    ? env.DATA_FILE
    : path.resolve(process.cwd(), env.DATA_FILE);
} else if (process.env.VERCEL) {
  resolvedDataFile = '/tmp/tasks.json';
} else {
  resolvedDataFile = path.resolve(process.cwd(), 'data', 'tasks.json');
}

const dataFilePath = resolvedDataFile;

export { env, dataFilePath };
