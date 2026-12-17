import { useMemo, useState } from 'react';
import { Icon } from '../ui/Icon.jsx';
import { Button } from '../ui/Button.jsx';
import { parseQuickAdd } from '../../lib/parseQuickAdd.js';

function validateParsed(parsed) {
  const trimmed = (parsed?.title ?? '').trim();
  if (!trimmed) return 'Isi judul task dulu.';
  if (trimmed.length > 120) return 'Judul maksimal 120 karakter.';
  return '';
}

export function QuickAdd({ onCreate, onOpenFullForm, isPending }) {
  const [title, setTitle] = useState('');
  const [error, setError] = useState('');
  const [touched, setTouched] = useState(false);

  const parsed = useMemo(() => parseQuickAdd(title), [title]);

  const liveError = useMemo(() => {
    if (!touched) return '';
    const msg = validateParsed(parsed);
    return msg;
  }, [parsed, touched]);

  const removeChip = (chip) => {
    let next = title;
    if (chip.key === 'due' && chip.token) {
      // remove keyword variants
      next = next.replace(/\bhari\s+ini\b/i, ' ').replace(/\bbesok\b/i, ' ').replace(/\blusa\b/i, ' ');
    } else if (chip.key === 'priority' && chip.token) {
      next = next.replace(/!(rendah|sedang|tinggi)\b/gi, ' ');
    } else if (chip.key === 'category') {
      next = next.replace(/#([^\s#]+)/g, ' ');
    } else if (chip.token) {
      next = next.replaceAll(chip.token, ' ');
    }
    setTitle(next.replace(/\s+/g, ' ').trim());
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const message = validateParsed(parsed);
    setTouched(true);
    setError(message);
    if (message) return;
    try {
      await onCreate({
        title: parsed.title.trim(),
        dueDate: parsed.dueDate,
        priority: parsed.priority || 'medium',
        category: parsed.category || null,
      });
      setTitle('');
      setError('');
      setTouched(false);
    } catch {
      // Error surfaced by page banner via mutation state; keep input.
    }
  };

  const chips = parsed.chips ?? [];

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
              placeholder="Contoh: Laporan PKK besok !tinggi #kuliah"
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
          {chips.length > 0 ? (
            <div className="quick-add-chips" aria-label="Pratinjau hasil deteksi cepat">
              <span className="quick-add-chips-label">Terdeteksi:</span>
              {chips.map((chip) => (
                <button
                  key={`${chip.key}-${chip.token ?? chip.value}`}
                  type="button"
                  className={`chip chip-preview chip-preview-${chip.key}`}
                  onClick={() => removeChip(chip)}
                  aria-label={`Hapus ${chip.label}`}
                  title="Klik untuk membatalkan deteksi"
                >
                  <span>{chip.label}</span>
                  <span className="chip-x" aria-hidden="true">×</span>
                </button>
              ))}
            </div>
          ) : null}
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
