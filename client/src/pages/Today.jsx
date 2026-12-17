import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon } from '../components/ui/Icon.jsx';
import { Button } from '../components/ui/Button.jsx';
import { ErrorBanner } from '../components/ui/ErrorBanner.jsx';
import { TaskSkeletonList } from '../components/ui/Skeleton.jsx';
import { QuickAdd } from '../components/tasks/QuickAdd.jsx';
import { TaskList } from '../components/tasks/TaskList.jsx';
import { TaskFormDialog } from '../components/tasks/TaskFormDialog.jsx';
import { TaskDetailDrawer } from '../components/tasks/TaskDetailDrawer.jsx';
import { useTasks } from '../hooks/useTasks.js';
import { useTaskMutations } from '../hooks/useTaskMutations.js';
import { useUndoDelete } from '../hooks/useUndoDelete.js';
import { useToast } from '../components/ui/Toast.jsx';
import { addDaysIso, getDueLabel, getDueStatus, todayLocalIso } from '../lib/date.js';
import { getPriorityMeta } from '../lib/format.js';
import { cn } from '../lib/cn.js';

export function Today() {
  const today = todayLocalIso();
  const navigate = useNavigate();
  const [showCreate, setShowCreate] = useState(false);
  const [detailTask, setDetailTask] = useState(null);
  const { showToast, dismiss } = useToast();
  const { create, update } = useTaskMutations();
  const { scheduleDelete } = useUndoDelete({ showToast, dismissToast: dismiss });

  const overdueQuery = useTasks({
    status: 'active',
    sort: 'dueDate',
    dir: 'asc',
    limit: 100,
    page: 1,
  });
  const allQuery = useTasks({
    status: 'all',
    sort: 'createdAt',
    dir: 'desc',
    limit: 100,
    page: 1,
  });

  const mergedTasks = useMemo(() => {
    const combined = [...(overdueQuery.data?.data ?? []), ...(allQuery.data?.data ?? [])];
    const seen = new Set();
    const list = [];
    for (const task of combined) {
      if (seen.has(task.id)) continue;
      seen.add(task.id);
      list.push(task);
    }
    return list;
  }, [overdueQuery.data, allQuery.data]);

  const focusTask = useMemo(
    () => mergedTasks.find((task) => task.isFocus && !task.done) || null,
    [mergedTasks],
  );

  const overdueTasks = useMemo(
    () =>
      (overdueQuery.data?.data ?? []).filter(
        (task) => task.dueDate && task.dueDate < today && !task.done && task.id !== focusTask?.id,
      ),
    [overdueQuery.data, today, focusTask],
  );

  const todayActiveTasks = useMemo(
    () =>
      (allQuery.data?.data ?? []).filter(
        (task) => task.dueDate === today && !task.done && task.id !== focusTask?.id,
      ),
    [allQuery.data, today, focusTask],
  );

  const todayDoneTasks = useMemo(
    () => (allQuery.data?.data ?? []).filter((task) => task.dueDate === today && task.done),
    [allQuery.data, today],
  );

  const allTodayTasks = useMemo(
    () => (allQuery.data?.data ?? []).filter((task) => task.dueDate === today),
    [allQuery.data, today],
  );

  const categoryStats = useMemo(() => {
    const map = new Map();
    for (const task of mergedTasks) {
      if (task.done || !task.category) continue;
      map.set(task.category, (map.get(task.category) ?? 0) + 1);
    }
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
  }, [mergedTasks]);

  const highPriorityActiveCount = useMemo(
    () => mergedTasks.filter((task) => !task.done && task.priority === 'high').length,
    [mergedTasks],
  );

  const isLoading = overdueQuery.isLoading || allQuery.isLoading;
  const error = overdueQuery.error || allQuery.error;
  const refetchAll = () => {
    overdueQuery.refetch();
    allQuery.refetch();
  };

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.defaultPrevented) return;
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.key !== 'n' && event.key !== 'N') return;
      const target = event.target;
      if (target instanceof HTMLElement) {
        const tag = target.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable) {
          return;
        }
      }
      event.preventDefault();
      setShowCreate(true);
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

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

  const handleSnooze = async (task) => {
    const tomorrow = addDaysIso(today, 1);
    await update.mutateAsync({ id: task.id, patch: { dueDate: tomorrow } });
    showToast({ message: `Task dipindahkan ke besok.` });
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

  const totalToday = allTodayTasks.length;
  const doneToday = todayDoneTasks.length;
  const remainingToday = Math.max(0, totalToday - doneToday);
  const percent = totalToday > 0 ? Math.round((doneToday / totalToday) * 100) : 0;
  const allTodayDone = totalToday > 0 && doneToday === totalToday;

  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percent / 100) * circumference;

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <p className="eyebrow">Fokus hari ini</p>
          <h1 className="page-title">Hari ini</h1>
          <p className="page-subtitle">Rapi, fokus, dan selesai satu per satu.</p>
        </div>
        <Button type="button" onClick={() => setShowCreate(true)}>
          <Icon name="add" size={18} />
          <span>
            Tambah task <kbd className="kbd-hint">N</kbd>
          </span>
        </Button>
      </header>

      <div className="dashboard-grid">
        <div className="task-column">
          <QuickAdd
            onCreate={handleCreate}
            onOpenFullForm={() => setShowCreate(true)}
            isPending={create.isPending}
          />

          {error ? <ErrorBanner onRetry={refetchAll} /> : null}

          {focusTask ? (
            <section className="section" aria-labelledby="focus-heading">
              <div className="section-header">
                <div className="section-title-group">
                  <Icon name="star" size={18} filled />
                  <h2 className="section-title" id="focus-heading">
                    Satu hal utama
                  </h2>
                </div>
              </div>

              <article className="focus-card">
                <div className="focus-orbit orbit-one" aria-hidden="true" />
                <div className="focus-orbit orbit-two" aria-hidden="true" />

                <div className="focus-top">
                  <span className="focus-eyebrow">Sedang diprioritaskan</span>
                  <button
                    type="button"
                    className="icon-btn"
                    style={{ color: 'var(--focus-foreground)' }}
                    aria-label={`Buka detail ${focusTask.title}`}
                    onClick={() => setDetailTask(focusTask)}
                  >
                    <Icon name="edit" size={18} />
                  </button>
                </div>

                <h3 className={cn('focus-card-title', focusTask.done && 'is-done-text')}>
                  {focusTask.title}
                </h3>

                <div className="focus-chips">
                  {focusTask.category ? (
                    <span className="focus-chip focus-chip-highlight">{focusTask.category}</span>
                  ) : null}
                  {(() => {
                    const p = getPriorityMeta(focusTask.priority);
                    return (
                      <span className="focus-chip">
                        <Icon name={p.icon} size={14} />
                        <span>Prioritas {p.label}</span>
                      </span>
                    );
                  })()}
                  {(() => {
                    const lbl = getDueLabel(focusTask.dueDate, today);
                    const st = getDueStatus(focusTask.dueDate, today);
                    if (!lbl) return null;
                    return (
                      <span className="focus-chip">
                        <Icon name={st === 'overdue' ? 'event_busy' : 'event'} size={14} />
                        <span>{lbl}</span>
                      </span>
                    );
                  })()}
                </div>

                <div className="focus-card-actions">
                  <button
                    type="button"
                    className="focus-action"
                    onClick={() => handleToggle(focusTask)}
                  >
                    <Icon name="check_circle" size={18} />
                    <span>Tandai selesai</span>
                  </button>
                  <button
                    type="button"
                    className="focus-ghost-btn"
                    onClick={() => handleToggleFocus(focusTask)}
                  >
                    Lepas fokus
                  </button>
                </div>
              </article>
            </section>
          ) : null}

          {isLoading ? (
            <TaskSkeletonList count={3} />
          ) : (
            <>
              {overdueTasks.length > 0 ? (
                <section className="section overdue-section" aria-labelledby="overdue-heading">
                  <div className="section-header">
                    <div className="section-title-group">
                      <h2 className="section-title" id="overdue-heading">
                        Terlambat
                      </h2>
                      <span className="section-count">{overdueTasks.length}</span>
                    </div>
                  </div>
                  <TaskList
                    tasks={overdueTasks}
                    onToggle={handleToggle}
                    onDelete={handleDelete}
                    onOpenDetail={setDetailTask}
                    onEditTitle={handleEditTitle}
                    onToggleFocus={handleToggleFocus}
                    onSnooze={handleSnooze}
                  />
                </section>
              ) : null}

              <section className="section" aria-labelledby="today-heading">
                <div className="section-header">
                  <div className="section-title-group">
                    <h2 className="section-title" id="today-heading">
                      Hari ini
                    </h2>
                    <span className="section-count">{todayActiveTasks.length}</span>
                  </div>
                </div>
                <TaskList
                  tasks={todayActiveTasks}
                  onToggle={handleToggle}
                  onDelete={handleDelete}
                  onOpenDetail={setDetailTask}
                  onEditTitle={handleEditTitle}
                  onToggleFocus={handleToggleFocus}
                  emptyIcon="task_alt"
                  emptyTitle={
                    allTodayDone
                      ? 'Tuntas! Waktunya istirahat.'
                      : 'Belum ada yang perlu dikerjakan. Tulis satu hal dulu.'
                  }
                  emptyDescription={
                    allTodayDone
                      ? 'Semua task hari ini sudah selesai.'
                      : 'Tambahkan task baru lewat kolom cepat di atas.'
                  }
                />
              </section>

              {todayDoneTasks.length > 0 ? (
                <section className="section completed-section" aria-labelledby="done-today-heading">
                  <div className="section-header">
                    <div className="section-title-group">
                      <h2 className="section-title" id="done-today-heading">
                        Selesai hari ini
                      </h2>
                      <span className="section-count">{todayDoneTasks.length}</span>
                    </div>
                  </div>
                  <TaskList
                    tasks={todayDoneTasks}
                    onToggle={handleToggle}
                    onDelete={handleDelete}
                    onOpenDetail={setDetailTask}
                    onEditTitle={handleEditTitle}
                    onToggleFocus={handleToggleFocus}
                  />
                </section>
              ) : null}
            </>
          )}
        </div>

        <aside className="insights" aria-label="Ringkasan progres hari ini">
          <section className={cn('progress-card', allTodayDone && 'progress-card-complete')}>
            <p className="card-eyebrow">Progres hari ini</p>
            <div className="progress-ring" role="img" aria-label={`Progres ${percent} persen`}>
              <svg viewBox="0 0 140 140" aria-hidden="true">
                <circle className="ring-track" cx="70" cy="70" r={radius} />
                <circle
                  className="ring-value"
                  cx="70"
                  cy="70"
                  r={radius}
                  strokeDasharray={circumference}
                  strokeDashoffset={offset}
                />
              </svg>
              <div className="progress-ring-center">
                <strong>
                  {percent}
                  <small>%</small>
                </strong>
                <span>
                  {doneToday} dari {totalToday}
                </span>
              </div>
            </div>
            <h3 className="progress-card-title">
              {allTodayDone ? 'Tuntas hari ini' : 'Terus bergerak'}
            </h3>
            <p className="progress-card-desc">
              {allTodayDone
                ? 'Semua target hari ini beres.'
                : 'Selesaikan satu task demi satu task.'}
            </p>
            <div className="progress-stats">
              <div>
                <b>{doneToday}</b>
                <span>Selesai</span>
              </div>
              <div>
                <b>{remainingToday}</b>
                <span>Tersisa</span>
              </div>
            </div>
            <div className="progress-extra">
              <span className="progress-extra-label">Prioritas tinggi aktif</span>
              <b className="progress-extra-value">{highPriorityActiveCount}</b>
            </div>
          </section>

          <section className="category-card" aria-labelledby="category-card-heading">
            <h3 id="category-card-heading">Kategori aktif</h3>
            {categoryStats.length === 0 ? (
              <p className="page-subtitle">Belum ada task aktif berkategori.</p>
            ) : (
              <div className="category-list">
                {categoryStats.map(([name, count]) => {
                  const normalized = (name || '').toLowerCase();
                  const dotClass =
                    normalized === 'organisasi'
                      ? 'category-dot-organisasi'
                      : normalized === 'pribadi'
                        ? 'category-dot-pribadi'
                        : 'category-dot-kuliah';
                  return (
                    <button
                      key={name}
                      type="button"
                      className="category-row"
                      onClick={() => navigate(`/semua?category=${encodeURIComponent(name)}`)}
                    >
                      <span className="category-row-left">
                        <span className={cn('category-dot', dotClass)} aria-hidden="true" />
                        <span>{name}</span>
                      </span>
                      <span className="category-row-right">
                        <b>{count}</b>
                        <Icon name="arrow_forward" size={16} />
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          <section className="gentle-note" aria-label="Catatan ringan">
            <span className="gentle-note-label">
              <Icon name="lightbulb" size={15} />
              <span>Pengingat</span>
            </span>
            <p>Mulai dari tugas yang paling ringan untuk membangun ritme hari ini.</p>
          </section>
        </aside>
      </div>

      <footer className="page-footer">
        <span>Tuntas</span>
        <span>Kelola tugas harian secara terstruktur</span>
      </footer>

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
