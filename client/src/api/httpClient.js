import { supabase } from '../lib/supabaseClient.js';

export class ApiError extends Error {
  constructor(message, { status = 0, code = 'NETWORK_ERROR', details = [] } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

const DEFAULT_HEADERS = {
  'Content-Type': 'application/json',
};

export async function request(path, options = {}) {
  const { method = 'GET', body, headers, keepalive = false, signal } = options;
  const extraHeaders = { ...(headers ?? {}) };

  try {
    const { data } = await supabase.auth.getSession();
    const token = data?.session?.access_token;
    if (token) {
      extraHeaders.Authorization = `Bearer ${token}`;
    }
  } catch {
    // ignore session errors, request will proceed without token
  }

  const config = {
    method,
    headers: { ...DEFAULT_HEADERS, ...extraHeaders },
    keepalive,
    signal,
  };

  if (body !== undefined) {
    config.body = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(path, config);
  } catch (error) {
    if (error?.name === 'AbortError') throw error;
    throw new ApiError('Belum bisa terhubung ke server.', {
      status: 0,
      code: 'NETWORK_ERROR',
      details: [],
    });
  }

  if (response.status === 204) {
    return null;
  }

  let payload = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }
  }

  if (!response.ok) {
    const err = payload?.error;
    throw new ApiError(err?.message || 'Terjadi kesalahan pada server.', {
      status: response.status,
      code: err?.code || 'UNKNOWN_ERROR',
      details: err?.details || [],
    });
  }

  return payload;
}
