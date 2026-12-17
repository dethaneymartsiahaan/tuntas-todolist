import { useEffect, useMemo, useRef, useState } from 'react';
import { Icon } from '../ui/Icon.jsx';
import { getDueLabel, getDueStatus, todayLocalIso } from '../../lib/date.js';
import { getPriorityMeta } from '../../lib/format.js';
import { cn } from '../../lib/cn.js';

function getCategoryClass(category) {
  const normalized = (category || '').toLowerCase();
  if (normalized === 'organisasi') return 'category-organisasi';
  if (normalized === 'pribadi') return 'category-pribadi';
  return 'category-kuliah';
}

export function TaskItem({
  task,
  onToggle,
  onDelete,
  onOpenDetail,
  onEditTitle,
  onToggleFocus,
  onSnooze,
}) {
  const [editing, setEditing] = useState(false);
  const [draftTitle, setDraftTitle] = useState(task.title);
  const [editError, setEditError] = useState('');
  const clickTimerRef = useRef(null);

  useEffect(() => () => clearTimeout(clickTimerRef.current), []);

  const today = todayLocalIso();
  const dueStatus = getDueStatus(task.dueDate, today);
  const dueLabel = getDueLabel(task.dueDate, today);
  const priority = getPriorityMeta(task.priority);
  const isOverdue = dueStatus === 'overdue' && !task.done;
  const subtaskTotal = Array.isArray(task.subtasks) ? task.subtasks.length : 0;
  const subtaskDone = subtaskTotal > 0 ? task.subtasks.filter((s) => s.done).length : 0;

  const dueClass = useMemo(() => {
    if (dueStatus === 'overdue') return 'meta-overdue';
    if (dueStatus === 'today') return 'meta-today';
    if (dueStatus === 'tomorrow') return 'meta-tomorrow';
    return '';
  }, [dueStatus]);

  const startEdit = () => {
    setDraftTitle(task.title);
    setEditError('');
    setEditing(true);
  };

  const cancelEdit = () => {
    setDraftTitle(task.title);
    setEditError('');
    setEditing(false);
  };

  const commitEdit = async () => {
    const trimmed = draftTitle.trim();
    if (!trimmed) {
      setEditError('Isi judul task dulu.');
      return;
    }
    if (trimmed.length > 120) {
      setEditError('Judul maksimal 120 karakter.');
      return;
    }
    if (trimmed === task.title) {
      setEditing(false);
      setEditError('');
      return;
    }
    try {
      await onEditTitle(task, trimmed);
      setEditing(false);
      setEditError('');
    } catch {
      setEditError('Gagal menyimpan judul. Coba lagi.');
    }
  };

  return (
    <li className={cn('task-item', task.done && 'is-done', isOverdue && 'is-overdue')}>
      <button
        type="button"
        className={cn('task-check', task.done && 'checked')}
        aria-label={
          task.done ? `Tandai "${task.title}" belum selesai` : `Tandai "${task.title}" selesai`
        }
        aria-pressed={task.done}
        onClick={() => onToggle(task)}
      >
        <span className="check-circle" aria-hidden="true">
          {task.done ? <Icon name="check" size={14} /> : null}
        </span>
      </button>

      <div className="task-main">
        <div className="task-title-row">
          {editing ? (
            <div className="inline-edit">
              <div className="field">
                <label className="sr-only" htmlFor={`edit-title-${task.id}`}>
                  Edit judul task
                </label>
                <input
                  id={`edit-title-${task.id}`}
                  className={`input${editError ? ' has-error' : ''}`}
                  value={draftTitle}
                  maxLength={140}
                  onChange={(event) => {
                    setDraftTitle(event.target.value);
                    if (editError) setEditError('');
                  }}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') {
                      event.preventDefault();
                      commitEdit();
                    }
                    if (event.key === 'Escape') {
                      event.preventDefault();
                      cancelEdit();
                    }
                  }}
                  onBlur={() => {
                    if (draftTitle.trim() !== task.title) commitEdit();
                    else cancelEdit();
                  }}
                  aria-invalid={Boolean(editError)}
                  aria-describedby={`edit-title-error-${task.id}`}
                  autoFocus
                />
                <p
                  className="field-error"
                  id={`edit-title-error-${task.id}`}
                  role="status"
                  aria-live="polite"
                >
                  {editError}
                </p>
              </div>
            </div>
          ) : (
            <button
              type="button"
              className="task-title-button"
              onClick={() => {
                clearTimeout(clickTimerRef.current);
                clickTimerRef.current = setTimeout(() => onOpenDetail(task), 220);
              }}
              onDoubleClick={(event) => {
                event.preventDefault();
                clearTimeout(clickTimerRef.current);
                startEdit();
              }}
              aria-label={`Buka detail task ${task.title}`}
              title="Klik untuk detail, klik dua kali untuk edit judul"
            >
              <span className="task-title">{task.title}</span>
            </button>
          )}
        </div>

        <div className="task-meta">
          {task.category ? (
            <span className={cn('chip', 'chip-category', getCategoryClass(task.category))}>
              {task.category}
            </span>
          ) : null}

          <span className={cn('chip', `chip-priority-${task.priority}`)}>
            <Icon name={priority.icon} size={14} />
            <span>{priority.label}</span>
          </span>

          {dueLabel ? (
            <span className={cn('meta-item', dueClass)}>
              <Icon name={dueStatus === 'overdue' ? 'event_busy' : 'event'} size={15} />
              <span>{dueLabel}</span>
            </span>
          ) : null}

          {subtaskTotal > 0 ? (
            <span className="meta-item">
              <Icon name="checklist" size={15} />
              <span>
                {subtaskDone}/{subtaskTotal} langkah
              </span>
            </span>
          ) : null}

          {task.notes ? (
            <span className="meta-item">
              <Icon name="notes" size={15} />
              <span>Ada catatan</span>
            </span>
          ) : null}
        </div>
      </div>

      <div className="task-actions">
        {isOverdue && onSnooze ? (
          <button
            type="button"
            className="icon-btn"
            aria-label={`Tunda "${task.title}" ke besok`}
            title="Tunda ke besok"
            onClick={() => onSnooze(task)}
          >
            <Icon name="schedule" size={18} />
          </button>
        ) : null}

        {onToggleFocus ? (
          <button
            type="button"
            className={cn('icon-btn', task.isFocus && 'is-focus')}
            aria-label={
              task.isFocus ? `Lepas fokus dari ${task.title}` : `Jadikan fokus: ${task.title}`
            }
            title={task.isFocus ? 'Lepas fokus' : 'Jadikan fokus utama'}
            onClick={() => onToggleFocus(task)}
          >
            <Icon name="star" size={18} filled={Boolean(task.isFocus)} />
          </button>
        ) : null}

        <button
          type="button"
          className="icon-btn"
          aria-label={`Edit task ${task.title}`}
          onClick={() => onOpenDetail(task)}
        >
          <Icon name="edit" size={18} />
        </button>

        <button
          type="button"
          className="icon-btn danger"
          aria-label={`Hapus task ${task.title}`}
          onClick={() => onDelete(task)}
        >
          <Icon name="delete" size={18} />
        </button>
      </div>
    </li>
  );
}
