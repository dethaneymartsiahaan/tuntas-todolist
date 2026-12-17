import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { Icon } from '../ui/Icon.jsx';
import { useTasks } from '../../hooks/useTasks.js';
import { useAuth } from '../../hooks/useAuth.js';
import { AiChatWidget } from '../ai/AiChatWidget.jsx';

const THEME_KEY = 'tuntas-theme';

const NAV_ITEMS = [
  { to: '/', label: 'Hari ini', icon: 'today', end: true },
  { to: '/semua', label: 'Semua task', icon: 'checklist', end: false },
];

function getInitialDark() {
  if (typeof window === 'undefined') return false;
  const saved = window.localStorage.getItem(THEME_KEY);
  if (saved === 'dark') return true;
  if (saved === 'light') return false;
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
}

function formatTodayHeader() {
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());
}

function formatCompactTodayHeader() {
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(new Date());
}

function NavLinks({ className = '', activeCount, todayActiveCount = 0 }) {
  return (
    <nav className={className} aria-label="Navigasi utama">
      {NAV_ITEMS.map((item) => {
        const badgeCount = item.to === '/semua' ? activeCount : todayActiveCount;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
          >
            <Icon name={item.icon} filled={false} />
            <span className="nav-link-label">{item.label}</span>
            {badgeCount > 0 ? (
              <span
                className="nav-badge"
                aria-label={`${badgeCount} task ${item.to === '/semua' ? 'aktif' : 'hari ini'}`}
              >
                {badgeCount}
              </span>
            ) : null}
          </NavLink>
        );
      })}
    </nav>
  );
}

export function AppShell() {
  const [isDark, setIsDark] = useState(getInitialDark);
  const location = useLocation();
  const { profile, signOut } = useAuth();
  const today = new Date().toISOString().slice(0, 10);
  const activeQuery = useTasks({ status: 'active', limit: 100, page: 1 });
  const activeCount = activeQuery.data?.meta?.total ?? 0;
  const todayTasks = (activeQuery.data?.data ?? []).filter((t) => t.dueDate === today);
  const todayActiveCount = todayTasks.length;
  const overdueCount = (activeQuery.data?.data ?? []).filter(
    (t) => t.dueDate && t.dueDate < today,
  ).length;
  const todayDoneCount = 0;
  const todayTotal = todayActiveCount + todayDoneCount;
  const todayPercent = todayTotal > 0 ? Math.round((todayDoneCount / todayTotal) * 100) : 0;
  const currentLabel = location.pathname === '/semua' ? 'Semua task' : 'Hari ini';

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    window.localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light');
  }, [isDark]);

  const toggleTheme = () => setIsDark((prev) => !prev);

  const handleSignOut = async () => {
    await signOut();
  };

  return (
    <div className="app-shell">
      <aside className="sidebar" aria-label="Menu samping">
        <div className="brand">
          <img src="/logo-tuntas.png" alt="Logo Tuntas" className="brand-logo" />
          <span className="brand-text">Tuntas</span>
        </div>

        <p className="workspace-label">Ruang kerja</p>
        <NavLinks
          className="sidebar-nav"
          activeCount={activeCount}
          todayActiveCount={todayActiveCount}
        />

        <div className="sidebar-today-card" aria-label="Ringkas hari ini">
          <p className="sidebar-today-title">Ringkas hari ini</p>
          <div className="sidebar-today-bar" role="img" aria-label={`${todayPercent}% selesai`}>
            <span className="sidebar-today-bar-fill" style={{ width: `${todayPercent}%` }} />
          </div>
          <p className="sidebar-today-text">
            {todayTotal === 0
              ? 'Belum ada task hari ini'
              : `${todayDoneCount}/${todayTotal} selesai`}
          </p>
          {overdueCount > 0 ? (
            <p className="sidebar-today-alert">{overdueCount} task terlambat</p>
          ) : null}
        </div>

        <div className="sidebar-divider" aria-hidden="true" />
        <p className="sidebar-caption">
          Satu task kecil hari ini jauh lebih baik dari <strong>rencana besar yang tertunda</strong>
          .
        </p>

        <div className="sidebar-bottom">
          <button
            type="button"
            className="sidebar-control"
            onClick={toggleTheme}
            aria-pressed={isDark}
            aria-label={isDark ? 'Ubah ke mode terang' : 'Ubah ke mode gelap'}
          >
            <Icon name={isDark ? 'light_mode' : 'dark_mode'} size={18} />
            <span className="sidebar-control-label">{isDark ? 'Mode gelap' : 'Mode terang'}</span>
            <span className="theme-switch" aria-hidden="true">
              <span className="theme-switch-thumb" />
            </span>
          </button>
          <div className="sidebar-profile">
            <div className="sidebar-profile-avatar" aria-hidden="true">
              {profile.initials}
            </div>
            <div className="sidebar-profile-info">
              <p className="sidebar-profile-name">{profile.name}</p>
              <p className="sidebar-profile-email">{profile.email || 'Akun Tuntas'}</p>
            </div>
          </div>
          <button type="button" className="sidebar-logout" onClick={handleSignOut}>
            <Icon name="logout" size={18} />
            <span>Keluar</span>
          </button>
        </div>
      </aside>

      <div className="main-area">
        <div className="page-top">
          <div className="breadcrumb" aria-label="Lokasi halaman">
            <img src="/logo-tuntas.png" alt="Logo Tuntas" className="brand-logo-sm" />
            <span>Tuntas</span>
            <span aria-hidden="true">/</span>
            <strong>{currentLabel}</strong>
          </div>

          <div className="page-top-actions">
            <div className="date-label">
              <Icon name="calendar_today" size={16} />
              <span className="date-label-full">{formatTodayHeader()}</span>
              <span className="date-label-short">{formatCompactTodayHeader()}</span>
            </div>
            <button
              type="button"
              className="mobile-theme-btn"
              onClick={toggleTheme}
              aria-pressed={isDark}
              aria-label={isDark ? 'Ubah ke mode terang' : 'Ubah ke mode gelap'}
              title={isDark ? 'Mode terang' : 'Mode gelap'}
            >
              <Icon name={isDark ? 'light_mode' : 'dark_mode'} size={18} />
            </button>
            <button
              type="button"
              className="mobile-logout-btn"
              onClick={handleSignOut}
              aria-label="Keluar dari akun"
              title="Keluar"
            >
              <Icon name="logout" size={18} />
            </button>
          </div>
        </div>

        <main className="content-wrap">
          <Outlet />
        </main>
      </div>

      <NavLinks
        className="bottom-nav"
        activeCount={activeCount}
        todayActiveCount={todayActiveCount}
      />

      <AiChatWidget />
    </div>
  );
}
