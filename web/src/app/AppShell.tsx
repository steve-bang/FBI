import { NavLink, Outlet } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { BarChart3, Banknote, Landmark, LayoutDashboard, Receipt, Settings, Wallet, type LucideIcon } from 'lucide-react';

const NAV: { to: string; key: string; Icon: LucideIcon }[] = [
  { to: '/overview', key: 'overview', Icon: LayoutDashboard },
  { to: '/revenues', key: 'revenues', Icon: Receipt },
  { to: '/expenses', key: 'expenses', Icon: Wallet },
  { to: '/payments', key: 'payments', Icon: Banknote },
  { to: '/accounts', key: 'accounts', Icon: Landmark },
  { to: '/reports', key: 'reports', Icon: BarChart3 },
  { to: '/settings', key: 'settings', Icon: Settings },
];

export function AppShell() {
  const { t } = useTranslation();
  return (
    <div className="shell">
      <nav className="shell-side" aria-label="Điều hướng chính">
        <div className="shell-brand">Business Financial OS</div>
        {NAV.map(({ to, key, Icon }) => (
          <NavLink key={to} to={to} className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            <Icon size={16} strokeWidth={1.75} aria-hidden />
            {t(`nav.${key}`)}
          </NavLink>
        ))}
      </nav>
      <header className="shell-top">
        {/* Context Selector (Business/Branch) và menu người dùng sẽ vào đây theo canvas 1 */}
        <span className="page-sub">Business mặc định</span>
      </header>
      <main className="shell-main">
        <div className="shell-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
