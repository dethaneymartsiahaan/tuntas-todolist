import { useMemo, useState } from 'react';
import { ErrorBanner } from '../components/ui/ErrorBanner.jsx';
import { TaskSkeletonList } from '../components/ui/Skeleton.jsx';
import { QuickAdd } from '../components/tasks/QuickAdd.jsx';
import { TaskList } from '../components/tasks/TaskList.jsx';
import { TaskFormDialog } from '../components/tasks/TaskFormDialog.jsx';
import { TaskDetailDrawer } from '../components/tasks/TaskDetailDrawer.jsx';
import { TaskFilters } from '../components/tasks/TaskFilters.jsx';
import { useTasks } from '../hooks/useTasks.js';
import { useTaskMutations } from '../hooks/useTaskMutations.js';
import { useUndoDelete } from '../hooks/useUndoDelete.js';
import { useToast } from '../components/ui/Toast.jsx';
import { useDebounce } from '../hooks/useDebounce.js';
import { todayLocalIso } from '../lib/date.js';

const DEFAULT_FILTERS = {
  status: 'all',
  priority: '',
  category: '',
  q: '',
  sort: 'createdAt',
  dir: 'desc',
  page: 1,
  limit: 50,
};

export function All() {
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [showCreate, setShowCreate] = useState(false);
  const [detailTask, setDetailTask] = useState(null);
  const { showToast, dismiss } = useToast();
  const { create, update } = useTaskMutations();
  const { scheduleDelete } = useUndoDelete({ showToast, dismissToast: dismiss });
  const debouncedQ = useDebounce(filters.q, 250);

  const queryParams = useMemo(
    () => ({
      status: filters.status,
      priority: filters.priority || undefined,
      category: filters.category || undefined,
      q: debouncedQ.trim() || undefined,
      sort: filters.sort,
      dir: filters.dir,
      page: filters.page,
      limit: filters.limit,
    }),
    [filters.status, filters.priority, filters.category, filters.sort, filters.dir, filters.page, filters.limit, debouncedQ],
  );

  const tasksQuery = useTasks(queryParams);
  const allTasksQuery = useTasks({ status: 'all', sort: 'createdAt', dir: 'desc', limit: 100 });

  const tasks = tasksQuery.data?.data ?? [];
  const allTasks = allTasksQuery.data?.data ?? [];
  const totalAll = allTasksQuery.data?.meta?.total ?? allTasks.length;
  const hasAnyTask = totalAll > 0;
  const allDone = hasAnyTask && allTasks.length > 0 && allTasks.every((task) => task.done);

  const handleCreate = async (payload) => {
    await create.mutateAsync(payload);
  };

  const handleToggle = async (task) => {
    await update.mutateAsync({ id: task.id, patch: { done: !task.done } });
  };

  const handleEditTitle = async (task, title) => {
    await update.mutateAsync({ id: task.id, patch: { title } });
  };

  const handleDetailSave = async (payload) => {
    if (!detailTask) return;
    await update.mutateAsync({ id: detailTask.id, patch: payload });
    setDetailTask((current) => (current ? { ...current, ...payload } : current));
  };

  const handleDelete = (task) => {
    if (detailTask?.id === task.id) setDetailTask(null);
    scheduleDelete(task);
  };

  let emptyTitle = 'Belum ada yang perlu dikerjakan. Tulis satu hal dulu.';
  let emptyDescription = 'Tambahkan task pertamamu lewat kolom cepat di atas.';
  let emptyIcon = 'inbox';
  if (debouncedQ.trim()) {
    emptyTitle = 'Tidak ada task yang cocok. Coba kata lain.';
    emptyDescription = 'Coba kata kunci lain atau hapus filter pencarian.';
    emptyIcon = 'search_off';
  } else if (filters.status === 'done' && tasks.length === 0) {
    emptyTitle = 'Belum ada task yang selesai.';
    emptyDescription = 'Selesaikan satu task, nanti tampil di sini.';
    emptyIcon = 'check_circle';
  } else if (filters.status === 'active' && allDone) {
    emptyTitle = 'Tuntas! Waktunya istirahat.';
    emptyDescription = 'Semua task sudah selesai.';
    emptyIcon = 'celebration';
  } else if (filters.status === 'active' && tasks.length === 0 && hasAnyTask) {
    emptyTitle = 'Tidak ada task aktif.';
    emptyDescription = 'Semua task di filter ini sudah selesai atau tidak cocok.';
    emptyIcon = 'task_alt';
  } else if ((filters.priority || filters.category) && tasks.length === 0) {
    emptyTitle = 'Tidak ada task yang cocok. Coba kata lain.';
    emptyDescription = 'Coba ubah filter kategori atau prioritas.';
    emptyIcon = 'filter_alt_off';
  }

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <p className="page-subtitle">Kelola semua tugas</p>
          <h1 className="page-title">Semua task</h1>
          <p className="page-subtitle">Cari, filter, dan selesaikan tugasmu.</p>
        </div>
      </header>

      <QuickAdd
        onCreate={handleCreate}
        onOpenFullForm={() => setShowCreate(true)}
        isPending={create.isPending}
      />

      <TaskFilters filters={filters} onChange={setFilters} />

      {tasksQuery.error ? <ErrorBanner onRetry={() => tasksQuery.refetch()} /> : null}

      {tasksQuery.isLoading ? (
        <TaskSkeletonList count={4} />
      ) : (
        <section className="section" aria-labelledby="all-tasks-heading">
          <div className="section-header">
            <h2 className="section-title" id="all-tasks-heading">Daftar task</h2>
            <span className="section-count">{tasksQuery.data?.meta?.total ?? tasks.length}</span>
          </div>
          <TaskList
            tasks={tasks}
            onToggle={handleToggle}
            onDelete={handleDelete}
            onOpenDetail={setDetailTask}
            onEditTitle={handleEditTitle}
            emptyIcon={emptyIcon}
            emptyTitle={emptyTitle}
            emptyDescription={emptyDescription}
          />
        </section>
      )}

      <TaskFormDialog
        open={showCreate}
        onClose={() => setShowCreate(false)}
        onSubmit={handleCreate}
        isPending={create.isPending}
        mode="create"
        initialValues={{ title: '', notes: '', dueDate: todayLocalIso(), priority: 'medium', category: '' }}
      />

      <TaskDetailDrawer
        open={Boolean(detailTask)}
        task={detailTask}
        onClose={() => setDetailTask(null)}
        onSubmit={handleDetailSave}
        onDelete={handleDelete}
        isPending={update.isPending}
      />
    </div>
  );
}
