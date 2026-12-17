import { useMemo, useState } from 'react';
import { Icon } from '../components/ui/Icon.jsx';
import { ErrorBanner } from '../components/ui/ErrorBanner.jsx';
import { TaskSkeletonList } from '../components/ui/Skeleton.jsx';
import { QuickAdd } from '../components/tasks/QuickAdd.jsx';
import { TaskList } from '../components/tasks/TaskList.jsx';
import { TaskFormDialog } from '../components/tasks/TaskFormDialog.jsx';
import { TaskDetailDrawer } from '../components/tasks/TaskDetailDrawer.jsx';
import { useTasks, useTodayStats } from '../hooks/useTasks.js';
import { useTaskMutations } from '../hooks/useTaskMutations.js';
import { useUndoDelete } from '../hooks/useUndoDelete.js';
import { useToast } from '../components/ui/Toast.jsx';
import { todayLocalIso } from '../lib/date.js';

export function Today() {
  const today = todayLocalIso();
  const [showCreate, setShowCreate] = useState(false);
  const [detailTask, setDetailTask] = useState(null);
  const { showToast, dismiss } = useToast();
  const { create, update } = useTaskMutations();
  const { scheduleDelete } = useUndoDelete({ showToast, dismissToast: dismiss });

  const statsQuery = useTodayStats(today);
  const overdueQuery = useTasks({ status: 'active', sort: 'dueDate', dir: 'asc', limit: 100, page: 1 });
  const todayQuery = useTasks({ status: 'all', sort: 'createdAt', dir: 'desc', limit: 100, page: 1 });

  const overdueTasks = useMemo(
    () => (overdueQuery.data?.data ?? []).filter((task) => task.dueDate && task.dueDate < today),
    [overdueQuery.data, today],
  );
  const todayTasks = useMemo(
    () => (todayQuery.data?.data ?? []).filter((task) => task.dueDate === today),
    [todayQuery.data, today],
  );

  const isLoading = overdueQuery.isLoading || todayQuery.isLoading;
  const error = overdueQuery.error || todayQuery.error;
  const refetchAll = () => {
    statsQuery.refetch();
    overdueQuery.refetch();
    todayQuery.refetch();
  };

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

  const stats = statsQuery.data?.data;
  const progressText = stats ? `${stats.done} dari ${stats.total} selesai` : 'Memuat progres...';
  const allTodayDone = stats && stats.total > 0 && stats.done === stats.total;

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <p className="page-subtitle">Fokus hari ini</p>
          <h1 className="page-title">Selamat datang di Tuntas</h1>
          <p className="page-subtitle">Rapi, fokus, dan selesai satu per satu.</p>
        </div>
      </header>

      <section className="progress-card" aria-label="Progres hari ini">
        <div>
          <p className="progress-label">Progres hari ini</p>
          <p className="progress-value">{progressText}</p>
          <p className="progress-detail">
            {allTodayDone ? 'Tuntas! Waktunya istirahat.' : 'Kerjakan yang paling penting dulu.'}
          </p>
        </div>
        <div className="progress-badge" aria-hidden="true">
          <Icon name={allTodayDone ? 'celebration' : 'wb_sunny'} size={24} />
        </div>
      </section>

      <QuickAdd
        onCreate={handleCreate}
        onOpenFullForm={() => setShowCreate(true)}
        isPending={create.isPending}
      />

      {error ? <ErrorBanner onRetry={refetchAll} /> : null}

      {isLoading ? (
        <TaskSkeletonList count={3} />
      ) : (
        <>
          {overdueTasks.length > 0 ? (
            <section className="section" aria-labelledby="overdue-heading">
              <div className="section-header">
                <h2 className="section-title" id="overdue-heading">Terlambat</h2>
                <span className="section-count">{overdueTasks.length}</span>
              </div>
              <TaskList
                tasks={overdueTasks}
                onToggle={handleToggle}
                onDelete={handleDelete}
                onOpenDetail={setDetailTask}
                onEditTitle={handleEditTitle}
              />
            </section>
          ) : null}

          <section className="section" aria-labelledby="today-heading">
            <div className="section-header">
              <h2 className="section-title" id="today-heading">Hari ini</h2>
              <span className="section-count">{todayTasks.length}</span>
            </div>
            <TaskList
              tasks={todayTasks}
              onToggle={handleToggle}
              onDelete={handleDelete}
              onOpenDetail={setDetailTask}
              onEditTitle={handleEditTitle}
              emptyIcon="task_alt"
              emptyTitle="Belum ada yang perlu dikerjakan. Tulis satu hal dulu."
              emptyDescription="Tambahkan task baru lewat kolom cepat di atas."
            />
          </section>
        </>
      )}

      <TaskFormDialog
        open={showCreate}
        onClose={() => setShowCreate(false)}
        onSubmit={handleCreate}
        isPending={create.isPending}
        mode="create"
        initialValues={{ title: '', notes: '', dueDate: today, priority: 'medium', category: '' }}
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
