import { Icon } from '../ui/Icon.jsx';
import { CATEGORIES, PRIORITIES } from '../../lib/format.js';

const STATUS_TABS = [
  { value: 'all', label: 'Semua' },
  { value: 'active', label: 'Aktif' },
  { value: 'done', label: 'Selesai' },
];

export function TaskFilters({ filters, onChange }) {
  const update = (patch) => onChange({ ...filters, ...patch, page: 1 });
  const hasFilter = Boolean(filters.q.trim() || filters.priority || filters.category);

  return (
    <section className="filters-bar" aria-label="Filter dan pencarian task">
      <div className="tabs" role="tablist" aria-label="Filter status">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={filters.status === tab.value}
            className={`tab${filters.status === tab.value ? ' active' : ''}`}
            onClick={() => update({ status: tab.value })}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="filters-row">
        <div className="field">
          <label className="field-label" htmlFor="task-search">
            Cari task
          </label>
          <div className="search-field">
            <span className="search-icon" aria-hidden="true">
              <Icon name="search" size={19} />
            </span>
            <input
              id="task-search"
              className="input"
              type="search"
              placeholder="Cari judul atau catatan..."
              value={filters.q}
              onChange={(event) => update({ q: event.target.value })}
              autoComplete="off"
            />
          </div>
        </div>

        <div className="field">
          <label className="field-label" htmlFor="filter-priority">
            Prioritas
          </label>
          <select
            id="filter-priority"
            className="select"
            value={filters.priority}
            onChange={(event) => update({ priority: event.target.value })}
          >
            <option value="">Semua prioritas</option>
            {PRIORITIES.map((priority) => (
              <option key={priority.value} value={priority.value}>
                {priority.label}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label className="field-label" htmlFor="filter-category">
            Kategori
          </label>
          <select
            id="filter-category"
            className="select"
            value={filters.category}
            onChange={(event) => update({ category: event.target.value })}
          >
            <option value="">Semua kategori</option>
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>
      </div>

      {hasFilter ? (
        <div className="active-filters">
          <span>Filter sedang aktif</span>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => update({ q: '', priority: '', category: '' })}
          >
            Reset filter
          </button>
        </div>
      ) : null}
    </section>
  );
}
