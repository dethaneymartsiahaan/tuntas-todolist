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
import { getDueLabel, getDueStatus } from '../lib/date.js';
import { getPriorityMeta } from '../lib/format.js';
import { cn } from '../lib/cn.js';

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

  const focusTask = useMemo(() => {
    const all = [...(overdueQuery.data?.data ?? []), ...(todayQuery.data?.data ?? [])];
    const seen = new Set();
    const merged = [];
    for (const t of all) {
      if (seen.has(t.id)) continue;
      seen.add(t.id);
      merged.push(t);
    }
    return merged.find((t) => t.isFocus && !t.done) || null;
  }, [overdueQuery.data, todayQuery.data]);
  const overdueTasks = useMemo(() => {
    const list = (overdueQuery.data?.data ?? []).filter((task) => task.dueDate && task.dueDate < today && !task.done);
    if (focusTask) return list.filter((t) => t.id !== focusTask.id);
    return list;
  }, [overdueQuery.data, today, focusTask]);
  const todayTasks = useMemo(() => {
    const list = (todayQuery.data?.data ?? []).filter((task) => task.dueDate === today);
    if (focusTask) return list.filter((t) => t.id !== focusTask.id);
    return list;
  }, [todayQuery.data, today, focusTask]);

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
    const nextDone = !task.done;
    const patch = { done: nextDone };
    if (nextDone && task.isFocus) patch.isFocus = false;
    await update.mutateAsync({ id: task.id, patch });
  };

  const handleEditTitle = async (task, title) => {
    await update.mutateAsync({ id: task.id, patch: { title } });
  };

  const handleToggleFocus = async (task) => {
    await update.mutateAsync({ id: task.id, patch: { isFocus: !task.isFocus } });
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
  const totalToday = stats?.total ?? (overdueTasks.length + todayTasks.filter((t) => !t.done).length);
  const doneToday = stats?.done ?? (todayTasks.filter((t) => t.done).length + overdueTasks.filter((t) => t.done).length);
  const percent = totalToday > 0 ? Math.round((doneToday / totalToday) * 100) : 0;
  const progressText = `${doneToday} dari ${totalToday} selesai`;
  const allTodayDone = totalToday > 0 && doneToday === totalToday;
  const greetingTitle = allTodayDone ? 'Tuntas! Waktunya istirahat.' : 'Selamat datang di Tuntas';

  const headerGradientClass = allTodayDone
    ? 'progress-card progress-card-complete'
    : percent >= 50
      ? 'progress-card progress-card-warm'
      : 'progress-card';

  const circumference = 2 * Math.PI * 34;
  const offset = circumference - (percent / 100) * circumference;

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <p className="page-subtitle">Fokus hari ini</p>
          <h1 className="page-title">Tuntas</h1>
          <p className="page-subtitle">Rapi, fokus, dan selesai satu per satu.</p>
        </div>
      </header>

      <section className={headerGradientClass} aria-label="Progres hari ini">
        <div>
          <p className="progress-label">Progres hari ini</p>
          <p className="progress-value">{progressText}</p>
          <p className="progress-detail">{greetingTitle}</p>
        </div>
        <div className="today-ring-wrap" role="img" aria-label={`Progres hari ini ${percent} persen`}>
          <svg className="today-ring" viewBox="0 0 80 80" aria-hidden="true">
            <circle cx="40" cy="40" r="34" fill="none" stroke="rgba(255,255,255,0.9)" strokeWidth="7" />
            <circle
              cx="40"
              cy="40"
              r="34"
              fill="none"
              stroke="var(--primary)"
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              className="today-ring-circle"
            />
          </svg>
          <span className="today-ring-text">{percent}%</span>
        </div>
      </section>

      <QuickAdd
        onCreate={handleCreate}
        onOpenFullForm={() => setShowCreate(true)}
        isPending={create.isPending}
      />

      {focusTask ? (
        <section className="section" aria-labelledby="focus-heading">
          <div className="section-header">
            <h2 className="section-title" id="focus-heading">Satu hal utama</h2>
          </div>
          <article className="focus-card">
            <div className="focus-card-main">
              <button
                type="button"
                className={cn('task-check', focusTask.done && 'checked')}
                aria-label={focusTask.done ? `Tandai "${focusTask.title}" belum selesai` : `Tandai "${focusTask.title}" selesai`}
                aria-pressed={focusTask.done}
                onClick={() => handleToggle(focusTask)}
              >
                <span className="check-circle" aria-hidden="true">
                  {focusTask.done ? <Icon name="check" size={14} /> : null}
                </span>
              </button>
              <div className="focus-card-content">
                <p className={cn('focus-card-title', focusTask.done && 'is-done-text')}>{focusTask.title}</p>
                <div className="task-meta">
                  {focusTask.category ? <span className="chip chip-category">{focusTask.category}</span> : null}
                  {(() => {
                    const p = getPriorityMeta(focusTask.priority);
                    return (
                      <span className={cn('chip', `chip-priority-${focusTask.priority}`)}>
                        <Icon name={p.icon} size={14} />
                        <span>{p.label}</span>
                      </span>
                    );
                  })()}
                  {(() => {
                    const lbl = getDueLabel(focusTask.dueDate, today);
                    const st = getDueStatus(focusTask.dueDate, today);
                    if (!lbl) return null;
                    return (
                      <span className={cn('meta-item', st === 'overdue' && 'meta-overdue', st === 'today' && 'meta-today', st === 'tomorrow' && 'meta-tomorrow')}>
                        <Icon name={st === 'overdue' ? 'event_busy' : 'event'} size={16} />
                        <span>{lbl}</span>
                      </span>
                    );
                  })()}
                </div>
              </div>
            </div>
            <div className="focus-card-actions">
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleToggleFocus(focusTask)}>
                Lepas fokus
              </button>
              <button type="button" className="icon-btn" aria-label={`Buka detail ${focusTask.title}`} onClick={() => setDetailTask(focusTask)}>
                <Icon name="edit" />
              </button>
            </div>
          </article>
        </section>
      ) : null}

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
                onToggleFocus={handleToggleFocus}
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
              onToggleFocus={handleToggleFocus}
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
