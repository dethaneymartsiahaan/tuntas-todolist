import { request } from './httpClient.js';
import { todayLocalIso } from '../lib/date.js';

const BASE = '/api/v1';

function buildQuery(params = {}) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') continue;
    search.set(key, String(value));
  }
  const qs = search.toString();
  return qs ? `?${qs}` : '';
}

export function listTasks(params = {}) {
  return request(`${BASE}/tasks${buildQuery(params)}`);
}

export function getTask(id) {
  return request(`${BASE}/tasks/${id}`);
}

export function createTask(payload) {
  return request(`${BASE}/tasks`, { method: 'POST', body: payload });
}

export function updateTask(id, payload) {
  return request(`${BASE}/tasks/${id}`, { method: 'PATCH', body: payload });
}

export function deleteTask(id, { keepalive = false } = {}) {
  return request(`${BASE}/tasks/${id}`, { method: 'DELETE', keepalive });
}

export function getTodayStats(date = todayLocalIso()) {
  return request(`${BASE}/stats/today${buildQuery({ date })}`);
}
