import { useMemo, useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Icon } from '../components/ui/Icon.jsx';
import { Button } from '../components/ui/Button.jsx';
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

const SORT_OPTIONS = [
  { label: 'Terbaru', sort: 'createdAt', dir: 'desc' },
  { label: 'Tenggat terdekat', sort: 'dueDate', dir: 'asc' },
  { label: 'Prioritas tertinggi', sort: 'priority', dir: 'desc' },
];

export function All() {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlCategory = searchParams.get('category') || '';
  const [filters, setFilters] = useState({ ...DEFAULT_FILTERS, category: urlCategory });
  const [showCreate, setShowCreate] = useState(false);
  const [detailTask, setDetailTask] = useState(null);
  const { showToast, dismiss } = useToast();
  const { create, update } = useTaskMutations();
  const { scheduleDelete } = useUndoDelete({ showToast, dismissToast: dismiss });
  const debouncedQ = useDebounce(filters.q, 250);

  const effectiveFilters = useMemo(() => {
    if (urlCategory && urlCategory !== filters.category) {
      return { ...filters, category: urlCategory, page: 1 };
    }
    return filters;
  }, [urlCategory, filters]);

  const handleFiltersChange = (nextFilters) => {
    setFilters(nextFilters);
    if (nextFilters.category) {
      setSearchParams({ category: nextFilters.category }, { replace: true });
    } else if (searchParams.has('category')) {
      setSearchParams({}, { replace: true });
    }
  };

  const queryParams = useMemo(
    () => ({
      status: effectiveFilters.status,
      priority: effectiveFilters.priority || undefined,
      category: effectiveFilters.category || undefined,
      q: debouncedQ.trim() || undefined,
      sort: effectiveFilters.sort,
      dir: effectiveFilters.dir,
      page: effectiveFilters.page,
      limit: effectiveFilters.limit,
    }),
    [
      effectiveFilters.status,
      effectiveFilters.priority,
      effectiveFilters.category,
      effectiveFilters.sort,
      effectiveFilters.dir,
      effectiveFilters.page,
      effectiveFilters.limit,
      debouncedQ,
    ],
  );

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

  const tasksQuery = useTasks(queryParams);
  const allTasksQuery = useTasks({ status: 'all', sort: 'createdAt', dir: 'desc', limit: 100 });

  const tasks = tasksQuery.data?.data ?? [];
  const allTasks = allTasksQuery.data?.data ?? [];
  const totalAll = allTasksQuery.data?.meta?.total ?? allTasks.length;
  const doneAll = allTasks.filter((t) => t.done).length;
  const activeAll = allTasks.filter((t) => !t.done).length;
  const overdueAll = allTasks.filter(
    (t) => !t.done && t.dueDate && t.dueDate < todayLocalIso(),
  ).length;
  const highPriorityAll = allTasks.filter((t) => !t.done && t.priority === 'high').length;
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
  } else if (effectiveFilters.status === 'done' && tasks.length === 0) {
    emptyTitle = 'Belum ada task yang selesai.';
    emptyDescription = 'Selesaikan satu task, nanti tampil di sini.';
    emptyIcon = 'check_circle';
  } else if (effectiveFilters.status === 'active' && allDone) {
    emptyTitle = 'Tuntas! Waktunya istirahat.';
    emptyDescription = 'Semua task sudah selesai.';
    emptyIcon = 'celebration';
  } else if (effectiveFilters.status === 'active' && tasks.length === 0 && hasAnyTask) {
    emptyTitle = 'Tidak ada task aktif.';
    emptyDescription = 'Semua task di filter ini sudah selesai atau tidak cocok.';
    emptyIcon = 'task_alt';
  } else if ((effectiveFilters.priority || effectiveFilters.category) && tasks.length === 0) {
    emptyTitle = 'Tidak ada task yang cocok. Coba kata lain.';
    emptyDescription = 'Coba ubah filter kategori atau prioritas.';
    emptyIcon = 'filter_alt_off';
  }

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <p className="eyebrow">Kelola semua tugas</p>
          <h1 className="page-title">Semua task</h1>
          <p className="page-subtitle">Cari, filter, dan selesaikan tugasmu.</p>
        </div>
        <Button type="button" onClick={() => setShowCreate(true)}>
          <Icon name="add" size={18} />
          <span>
            Tambah task <kbd className="kbd-hint">N</kbd>
          </span>
        </Button>
      </header>

      <div className="task-column">
        <QuickAdd
          onCreate={handleCreate}
          onOpenFullForm={() => setShowCreate(true)}
          isPending={create.isPending}
        />

        <TaskFilters filters={effectiveFilters} onChange={handleFiltersChange} />

        <section className="all-summary-strip" aria-label="Ringkasan semua task">
          <div className="summary-progress-card">
            <p className="summary-title">Sebaran status</p>
            <div
              className="segmented-bar"
              role="img"
              aria-label={`Selesai ${doneAll}, aktif ${activeAll}, terlambat ${overdueAll}`}
            >
              <span
                className="seg-done"
                style={{ width: totalAll > 0 ? `${(doneAll / totalAll) * 100}%` : '0%' }}
              />
              <span
                className="seg-active"
                style={{ width: totalAll > 0 ? `${(activeAll / totalAll) * 100}%` : '0%' }}
              />
              <span
                className="seg-overdue"
                style={{ width: totalAll > 0 ? `${(overdueAll / totalAll) * 100}%` : '0%' }}
              />
            </div>
            <div className="segmented-legend">
              <span>
                <i className="legend-dot dot-done" /> Selesai {doneAll}
              </span>
              <span>
                <i className="legend-dot dot-active" /> Aktif {activeAll}
              </span>
              <span>
                <i className="legend-dot dot-overdue" /> Terlambat {overdueAll}
              </span>
              <span>
                <i className="legend-dot dot-warning" /> Prioritas tinggi {highPriorityAll}
              </span>
            </div>
          </div>
        </section>

        <div className="list-toolbar">
          <div className="section-title-group">
            <h2 className="section-title" id="all-tasks-heading">
              Daftar task
            </h2>
            <span className="section-count">{tasksQuery.data?.meta?.total ?? tasks.length}</span>
          </div>
          <div className="sort-row">
            <label className="field-label" htmlFor="all-sort-select">
              Urutkan
            </label>
            <select
              id="all-sort-select"
              className="select sort-select"
              value={`${effectiveFilters.sort}__${effectiveFilters.dir}`}
              onChange={(event) => {
                const value = event.target.value;
                const found = SORT_OPTIONS.find((item) => `${item.sort}__${item.dir}` === value);
                if (!found) return;
                handleFiltersChange({
                  ...effectiveFilters,
                  sort: found.sort,
                  dir: found.dir,
                  page: 1,
                });
              }}
            >
              {SORT_OPTIONS.map((item) => (
                <option key={`${item.sort}__${item.dir}`} value={`${item.sort}__${item.dir}`}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {tasksQuery.error ? <ErrorBanner onRetry={() => tasksQuery.refetch()} /> : null}

        {tasksQuery.isLoading ? (
          <TaskSkeletonList count={4} />
        ) : (
          <section className="section" aria-labelledby="all-tasks-heading">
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
        initialValues={{
          title: '',
          notes: '',
          dueDate: todayLocalIso(),
          priority: 'medium',
          category: '',
        }}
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
