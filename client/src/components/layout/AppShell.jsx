import { NavLink, Outlet } from 'react-router-dom';
import { Icon } from '../ui/Icon.jsx';

const NAV_ITEMS = [
  { to: '/', label: 'Hari ini', icon: 'today', end: true },
  { to: '/semua', label: 'Semua task', icon: 'checklist', end: false },
];

function NavLinks({ className = '' }) {
  return (
    <nav className={className} aria-label="Navigasi utama">
      {NAV_ITEMS.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
        >
          <Icon name={item.icon} filled={false} />
          <span className="nav-link-label">{item.label}</span>
        </NavLink>
      ))}
    </nav>
  );
}

export function AppShell() {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand" aria-label="Tuntas">
          <span className="brand-mark" aria-hidden="true">
            <Icon name="check" size={18} />
          </span>
          <span className="brand-text">Tuntas</span>
        </div>
        <NavLinks className="sidebar-nav" />
      </aside>

      <div className="main-area">
        <div className="content-wrap">
          <Outlet />
        </div>
      </div>

      <NavLinks className="bottom-nav" />
    </div>
  );
}
