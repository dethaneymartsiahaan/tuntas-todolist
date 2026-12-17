import { TaskItem } from './TaskItem.jsx';
import { EmptyState } from '../ui/EmptyState.jsx';

export function TaskList({
  tasks,
  onToggle,
  onDelete,
  onOpenDetail,
  onEditTitle,
  onToggleFocus,
  onSnooze,
  emptyIcon = 'inbox',
  emptyTitle,
  emptyDescription,
}) {
  if (!tasks || tasks.length === 0) {
    return <EmptyState icon={emptyIcon} title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <ul className="task-list" aria-label="Daftar tugas">
      {tasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          onToggle={onToggle}
          onDelete={onDelete}
          onOpenDetail={onOpenDetail}
          onEditTitle={onEditTitle}
          onToggleFocus={onToggleFocus}
          onSnooze={onSnooze}
        />
      ))}
    </ul>
  );
}
