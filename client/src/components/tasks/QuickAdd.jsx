import { useMemo, useState } from 'react';
import { Icon } from '../ui/Icon.jsx';
import { Button } from '../ui/Button.jsx';

function validateTitle(value) {
  const trimmed = value.trim();
  if (!trimmed) return 'Isi judul task dulu.';
  if (trimmed.length > 120) return 'Judul maksimal 120 karakter.';
  return '';
}

export function QuickAdd({ onCreate, onOpenFullForm, isPending }) {
  const [title, setTitle] = useState('');
  const [error, setError] = useState('');
  const [touched, setTouched] = useState(false);

  const liveError = useMemo(() => {
    if (!touched) return '';
    if (!title.trim() && title.length === 0) return '';
    if (title.trim().length > 120) return 'Judul maksimal 120 karakter.';
    return '';
  }, [title, touched]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const message = validateTitle(title);
    setTouched(true);
    setError(message);
    if (message) return;
    try {
      await onCreate({ title: title.trim() });
      setTitle('');
      setError('');
      setTouched(false);
    } catch {
      // Error surfaced by page banner via mutation state; keep input.
    }
  };

  return (
    <form className="card quick-add" onSubmit={handleSubmit}>
      <div className="quick-add-row">
        <div className="field">
          <label className="field-label" htmlFor="quick-add-title">
            Tambah task cepat
          </label>
          <div className="search-field">
            <span className="search-icon" aria-hidden="true">
              <Icon name="add_task" size={20} />
            </span>
            <input
              id="quick-add-title"
              className={`input${error || liveError ? ' has-error' : ''}`}
              type="text"
              placeholder="Tulis judul task, lalu tekan Enter..."
              value={title}
              maxLength={140}
              onChange={(event) => {
                setTitle(event.target.value);
                if (error) setError('');
              }}
              onBlur={() => setTouched(true)}
              aria-invalid={Boolean(error || liveError)}
              aria-describedby="quick-add-error"
              autoComplete="off"
            />
          </div>
          <p className="field-error" id="quick-add-error" role="status" aria-live="polite">
            {error || liveError}
          </p>
        </div>
        <div className="quick-add-actions">
          <Button type="submit" disabled={isPending}>
            Tambah
          </Button>
          <Button type="button" variant="secondary" onClick={onOpenFullForm} aria-label="Buka form tambah lengkap">
            <Icon name="tune" />
            <span>Lengkap</span>
          </Button>
        </div>
      </div>
    </form>
  );
}
