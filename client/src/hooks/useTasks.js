import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { getTodayStats, listTasks } from '../api/tasksApi.js';
import { todayLocalIso } from '../lib/date.js';

export const taskKeys = {
  all: ['tasks'],
  lists: () => ['tasks', 'list'],
  list: (params) => ['tasks', 'list', params],
  statsToday: (date) => ['stats', 'today', date],
};

export function useTasks(params) {
  return useQuery({
    queryKey: taskKeys.list(params),
    queryFn: () => listTasks(params),
    placeholderData: keepPreviousData,
  });
}

export function useTodayStats(date = todayLocalIso()) {
  return useQuery({
    queryKey: taskKeys.statsToday(date),
    queryFn: () => getTodayStats(date),
  });
}
