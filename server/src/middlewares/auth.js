import { createClient } from '@supabase/supabase-js';
import { env } from '../config/env.js';

function getSupabaseAuthClient() {
  const url = env.SUPABASE_URL || process.env.SUPABASE_URL;
  const key =
    env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    env.SUPABASE_ANON_KEY ||
    process.env.SUPABASE_ANON_KEY;
  if (!url || !key) {
    return null;
  }
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export async function requireAuth(req, res, next) {
  if ((process.env.NODE_ENV || env.NODE_ENV) === 'test') {
    const testUserId = req.headers['x-test-user-id'];
    if (typeof testUserId === 'string' && testUserId.trim()) {
      req.user = {
        id: testUserId.trim(),
        email:
          typeof req.headers['x-test-user-email'] === 'string'
            ? req.headers['x-test-user-email']
            : 'test@example.com',
        name:
          typeof req.headers['x-test-user-name'] === 'string'
            ? req.headers['x-test-user-name']
            : 'Tester',
      };
      return next();
    }
  }

  const header = req.headers.authorization;
  if (!header || typeof header !== 'string' || !header.startsWith('Bearer ')) {
    return res.status(401).json({
      error: {
        code: 'UNAUTHORIZED',
        message: 'Token autentikasi diperlukan.',
        details: [],
      },
    });
  }

  const token = header.slice(7).trim();
  if (!token) {
    return res.status(401).json({
      error: {
        code: 'UNAUTHORIZED',
        message: 'Token autentikasi diperlukan.',
        details: [],
      },
    });
  }

  const supabase = getSupabaseAuthClient();
  if (!supabase) {
    return res.status(401).json({
      error: {
        code: 'UNAUTHORIZED',
        message: 'Autentikasi belum dikonfigurasi di server.',
        details: [],
      },
    });
  }

  try {
    const { data, error } = await supabase.auth.getUser(token);
    if (error || !data?.user) {
      return res.status(401).json({
        error: {
          code: 'UNAUTHORIZED',
          message: 'Token tidak valid atau sudah kedaluwarsa.',
          details: [],
        },
      });
    }
    const user = data.user;
    const meta = user.user_metadata || {};
    const name =
      (typeof meta.full_name === 'string' && meta.full_name.trim()) ||
      (typeof meta.name === 'string' && meta.name.trim()) ||
      (typeof user.email === 'string' ? user.email.split('@')[0] : 'Pengguna');
    req.user = {
      id: user.id,
      email: user.email || '',
      name,
    };
    return next();
  } catch {
    return res.status(401).json({
      error: {
        code: 'UNAUTHORIZED',
        message: 'Token tidak valid atau sudah kedaluwarsa.',
        details: [],
      },
    });
  }
}
