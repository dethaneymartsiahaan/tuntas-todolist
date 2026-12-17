import { Modal } from '../ui/Modal.jsx';
import { TaskForm } from './TaskForm.jsx';
import { useMediaQuery } from '../../hooks/useMediaQuery.js';

export function TaskFormDialog({ open, onClose, onSubmit, isPending, initialValues, mode = 'create' }) {
  const isMobile = useMediaQuery('(max-width: 639px)');
  const title = mode === 'edit' ? 'Edit task' : 'Tambah task';
  const submitLabel = mode === 'edit' ? 'Simpan perubahan' : 'Simpan task';

  return (
    <Modal open={open} title={title} onClose={onClose} variant={isMobile ? 'sheet' : 'modal'}>
      <TaskForm
        key={`${mode}-${open ? 'open' : 'closed'}`}
        initialValues={initialValues}
        onSubmit={async (payload) => {
          await onSubmit(payload);
          onClose();
        }}
        onCancel={onClose}
        submitLabel={submitLabel}
        isPending={isPending}
      />
    </Modal>
  );
}
