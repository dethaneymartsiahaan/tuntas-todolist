import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createTask, deleteTask, updateTask } from '../api/tasksApi.js';
import { taskKeys } from './useTasks.js';

function patchTaskInCaches(queryClient, taskId, updater) {
  const queries = queryClient.getQueriesData({ queryKey: taskKeys.lists() });
  for (const [key, data] of queries) {
    if (!data?.data) continue;
    queryClient.setQueryData(key, {
      ...data,
      data: data.data.map((task) => (task.id === taskId ? updater(task) : task)),
    });
  }
}

function applyFocusExclusivelyInCaches(queryClient, taskId, isFocus) {
  const queries = queryClient.getQueriesData({ queryKey: taskKeys.lists() });
  for (const [key, data] of queries) {
    if (!data?.data) continue;
    queryClient.setQueryData(key, {
      ...data,
      data: data.data.map((task) => {
        if (task.id === taskId) return { ...task, isFocus };
        if (isFocus && task.isFocus) return { ...task, isFocus: false };
        return task;
      }),
    });
  }
}

function removeTaskFromCaches(queryClient, taskId) {
  const snapshots = queryClient.getQueriesData({ queryKey: taskKeys.lists() });
  for (const [key, data] of snapshots) {
    if (!data?.data) continue;
    queryClient.setQueryData(key, {
      ...data,
      data: data.data.filter((task) => task.id !== taskId),
      meta: data.meta ? { ...data.meta, total: Math.max(0, (data.meta.total ?? 1) - 1) } : data.meta,
    });
  }
  return snapshots;
}

function restoreSnapshots(queryClient, snapshots) {
  for (const [key, data] of snapshots) {
    queryClient.setQueryData(key, data);
  }
}

export function useTaskMutations() {
  const queryClient = useQueryClient();

  const invalidateTasks = () => {
    queryClient.invalidateQueries({ queryKey: taskKeys.lists() });
    queryClient.invalidateQueries({ queryKey: ['stats', 'today'] });
  };

  const create = useMutation({
    mutationFn: (payload) => createTask(payload),
    onSuccess: invalidateTasks,
  });

  const update = useMutation({
    mutationFn: ({ id, patch }) => updateTask(id, patch),
    onMutate: async ({ id, patch }) => {
      await queryClient.cancelQueries({ queryKey: taskKeys.lists() });
      const snapshots = queryClient.getQueriesData({ queryKey: taskKeys.lists() });
      if (Object.prototype.hasOwnProperty.call(patch, 'isFocus')) {
        applyFocusExclusivelyInCaches(queryClient, id, Boolean(patch.isFocus));
        // also apply other non-focus patches to the target if any
        const otherPatch = { ...patch };
        delete otherPatch.isFocus;
        if (Object.keys(otherPatch).length > 0) {
          patchTaskInCaches(queryClient, id, (task) => ({
            ...task,
            ...otherPatch,
          }));
        }
      } else {
        patchTaskInCaches(queryClient, id, (task) => ({
          ...task,
          ...patch,
          completedAt:
            Object.prototype.hasOwnProperty.call(patch, 'done')
              ? patch.done
                ? task.completedAt || new Date().toISOString()
                : null
              : task.completedAt,
        }));
      }
      return { snapshots };
    },
    onError: (_err, _vars, context) => {
      if (context?.snapshots) restoreSnapshots(queryClient, context.snapshots);
    },
    onSettled: invalidateTasks,
  });

  const remove = useMutation({
    mutationFn: ({ id, keepalive }) => deleteTask(id, { keepalive }),
    onMutate: async ({ id, optimistic = true }) => {
      if (!optimistic) return { snapshots: [] };
      await queryClient.cancelQueries({ queryKey: taskKeys.lists() });
      const snapshots = removeTaskFromCaches(queryClient, id);
      return { snapshots };
    },
    onError: (_err, _vars, context) => {
      if (context?.snapshots?.length) restoreSnapshots(queryClient, context.snapshots);
    },
    onSettled: invalidateTasks,
  });

  return { create, update, remove, removeTaskFromCaches, restoreSnapshots };
}
