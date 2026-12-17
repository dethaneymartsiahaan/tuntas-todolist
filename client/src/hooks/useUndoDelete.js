import { useCallback, useEffect, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { deleteTask } from '../api/tasksApi.js';
import { taskKeys } from './useTasks.js';

export function useUndoDelete({ showToast, dismissToast }) {
  const queryClient = useQueryClient();
  const pendingRef = useRef(new Map()); // id -> { snapshots, timerId }

  const restoreSnapshots = useCallback(
    (snapshots) => {
      for (const [key, data] of snapshots) {
        queryClient.setQueryData(key, data);
      }
    },
    [queryClient],
  );

  const removeFromCaches = useCallback(
    (taskId) => {
      const snapshots = queryClient.getQueriesData({ queryKey: taskKeys.lists() });
      for (const [key, data] of snapshots) {
        if (!data?.data) continue;
        queryClient.setQueryData(key, {
          ...data,
          data: data.data.filter((task) => task.id !== taskId),
          meta: data.meta
            ? { ...data.meta, total: Math.max(0, (data.meta.total ?? 1) - 1) }
            : data.meta,
        });
      }
      return snapshots;
    },
    [queryClient],
  );

  const commitDelete = useCallback(
    (id) => {
      const pending = pendingRef.current.get(id);
      if (!pending) return;
      clearTimeout(pending.timerId);
      pendingRef.current.delete(id);
      dismissToast?.();
      deleteTask(id)
        .catch(() => {
          restoreSnapshots(pending.snapshots);
        })
        .finally(() => {
          queryClient.invalidateQueries({ queryKey: taskKeys.lists() });
          queryClient.invalidateQueries({ queryKey: ['stats', 'today'] });
        });
    },
    [queryClient, dismissToast, restoreSnapshots],
  );

  useEffect(() => {
    const handlePageHide = () => {
      for (const [id, pending] of pendingRef.current.entries()) {
        clearTimeout(pending.timerId);
        pendingRef.current.delete(id);
        try {
          fetch(`/api/v1/tasks/${id}`, { method: 'DELETE', keepalive: true });
        } catch {
          // abaikan saat unload
        }
      }
    };
    window.addEventListener('pagehide', handlePageHide);
    return () => window.removeEventListener('pagehide', handlePageHide);
  }, []);

  const scheduleDelete = useCallback(
    (task) => {
      if (pendingRef.current.has(task.id)) {
        commitDelete(task.id);
      }

      const snapshots = removeFromCaches(task.id);
      const timerId = setTimeout(() => {
        commitDelete(task.id);
      }, 5000);
      pendingRef.current.set(task.id, { snapshots, timerId });

      showToast({
        message: 'Task dihapus.',
        actionLabel: 'Urungkan',
        duration: 0,
        onAction: () => {
          const pending = pendingRef.current.get(task.id);
          if (!pending) return;
          clearTimeout(pending.timerId);
          pendingRef.current.delete(task.id);
          restoreSnapshots(pending.snapshots);
        },
      });
    },
    [commitDelete, removeFromCaches, restoreSnapshots, showToast],
  );

  return { scheduleDelete };
}
