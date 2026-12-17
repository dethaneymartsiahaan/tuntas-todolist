import { Modal } from '../ui/Modal.jsx';
import { TaskForm } from './TaskForm.jsx';
import { useMediaQuery } from '../../hooks/useMediaQuery.js';

export function TaskDetailDrawer({ open, task, onClose, onSubmit, onDelete, isPending }) {
  const isMobile = useMediaQuery('(max-width: 1023px)');
  if (!task) return null;

  return (
    <Modal open={open} title="Detail task" onClose={onClose} variant={isMobile ? 'sheet' : 'drawer'}>
      <TaskForm
        key={task.id}
        initialValues={{
          title: task.title,
          notes: task.notes || '',
          dueDate: task.dueDate || '',
          priority: task.priority || 'medium',
          category: task.category || '',
        }}
        onSubmit={async (payload) => {
          await onSubmit(payload);
        }}
        onCancel={onClose}
        submitLabel="Simpan perubahan"
        isPending={isPending}
      />
      <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--border)' }}>
        <button type="button" className="btn btn-danger" onClick={() => onDelete(task)}>
          Hapus task
        </button>
      </div>
    </Modal>
  );
}
