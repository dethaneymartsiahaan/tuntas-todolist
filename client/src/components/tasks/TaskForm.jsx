import { useState } from 'react';
import { Button } from '../ui/Button.jsx';
import { CATEGORIES, PRIORITIES } from '../../lib/format.js';

const EMPTY = {
  title: '',
  notes: '',
  dueDate: '',
  priority: 'medium',
  category: '',
};

function validate(values) {
  const errors = {};
  const title = values.title.trim();
  if (!title) errors.title = 'Isi judul task dulu.';
  else if (title.length > 120) errors.title = 'Judul maksimal 120 karakter.';
  if (values.notes.length > 500) errors.notes = 'Catatan maksimal 500 karakter.';
  return errors;
}

export function TaskForm({ initialValues, onSubmit, onCancel, submitLabel = 'Simpan', isPending }) {
  const [values, setValues] = useState({ ...EMPTY, ...initialValues });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState(false);

  const setField = (name, value) => {
    setValues((prev) => ({ ...prev, [name]: value }));
    if (touched) {
      const next = { ...values, [name]: value };
      setErrors(validate(next));
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = validate(values);
    setTouched(true);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    const payload = {
      title: values.title.trim(),
      notes: values.notes.trim(),
      dueDate: values.dueDate || null,
      priority: values.priority,
      category: values.category.trim() || null,
    };
    await onSubmit(payload);
  };

  return (
    <form className="form-grid" onSubmit={handleSubmit} noValidate>
      <div className="field">
        <label className="field-label" htmlFor="task-title">
          Judul <span aria-hidden="true">*</span>
        </label>
        <input
          id="task-title"
          className={`input${errors.title ? ' has-error' : ''}`}
          value={values.title}
          onChange={(e) => setField('title', e.target.value)}
          maxLength={140}
          placeholder="Contoh: Kumpulkan laporan PKK"
          aria-invalid={Boolean(errors.title)}
          aria-describedby="task-title-error"
          required
        />
        <p className="field-error" id="task-title-error" role="status" aria-live="polite">
          {errors.title || ''}
        </p>
      </div>

      <div className="field">
        <label className="field-label" htmlFor="task-notes">Catatan</label>
        <textarea
          id="task-notes"
          className={`textarea${errors.notes ? ' has-error' : ''}`}
          value={values.notes}
          onChange={(e) => setField('notes', e.target.value)}
          maxLength={520}
          placeholder="Detail tambahan (opsional)"
          aria-invalid={Boolean(errors.notes)}
          aria-describedby="task-notes-error"
        />
        <p className="field-error" id="task-notes-error" role="status" aria-live="polite">
          {errors.notes || ''}
        </p>
      </div>

      <div className="form-row">
        <div className="field">
          <label className="field-label" htmlFor="task-due-date">Tenggat</label>
          <input
            id="task-due-date"
            className="input"
            type="date"
            value={values.dueDate}
            onChange={(e) => setField('dueDate', e.target.value)}
          />
        </div>

        <div className="field">
          <label className="field-label" htmlFor="task-priority">Prioritas</label>
          <select
            id="task-priority"
            className="select"
            value={values.priority}
            onChange={(e) => setField('priority', e.target.value)}
          >
            {PRIORITIES.map((priority) => (
              <option key={priority.value} value={priority.value}>
                {priority.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="field">
        <label className="field-label" htmlFor="task-category">Kategori</label>
        <div className="category-pills" role="group" aria-label="Pilih kategori cepat">
          {CATEGORIES.map((category) => {
            const isSelected = values.category.trim().toLowerCase() === category.toLowerCase();
            return (
              <button
                key={category}
                type="button"
                className={`category-pill category-pill-${category.toLowerCase()}${isSelected ? ' is-selected' : ''}`}
                aria-pressed={isSelected}
                onClick={() => setField('category', isSelected ? '' : category)}
              >
                {category}
              </button>
            );
          })}
        </div>
        <input
          id="task-category"
          className="input"
          value={values.category}
          onChange={(e) => setField('category', e.target.value)}
          maxLength={30}
          placeholder="Atau ketik kategori lain..."
        />
      </div>

      <div className="modal-footer" style={{ padding: 0, marginTop: 8 }}>
        <Button type="button" variant="secondary" onClick={onCancel}>
          Batal
        </Button>
        <Button type="submit" disabled={isPending}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
