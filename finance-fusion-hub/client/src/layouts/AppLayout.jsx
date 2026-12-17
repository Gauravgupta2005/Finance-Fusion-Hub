import React, { useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  ArrowLeftRight,
  TrendingUp,
  Receipt,
  Wallet,
  Target,
  BarChart3,
  UserCog,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { BrandMark } from '../assets/BrandMark';
import { getInitials } from '../utils/formatters';

const NAV_GROUPS = [
  {
    label: 'Overview',
    items: [
      { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/transactions', label: 'Transactions', icon: ArrowLeftRight },
    ],
  },
  {
    label: 'Cashflow & Planning',
    items: [
      { to: '/income', label: 'Income', icon: TrendingUp },
      { to: '/expenses', label: 'Expenses', icon: Receipt },
      { to: '/budgets', label: 'Budgets', icon: Wallet },
      { to: '/savings', label: 'Savings Goals', icon: Target },
    ],
  },
  {
    label: 'Insights & Account',
    items: [
      { to: '/reports', label: 'Reports & Analytics', icon: BarChart3 },
      { to: '/profile', label: 'Profile & Settings', icon: UserCog },
    ],
  },
];

const ROUTE_TITLES = {
  '/dashboard': 'Financial Overview',
  '/transactions': 'Transactions Ledger',
  '/income': 'Income Management',
  '/expenses': 'Expense Management',
  '/budgets': 'Monthly Budgets',
  '/savings': 'Savings Goals',
  '/reports': 'Reports & Analytics',
  '/profile': 'Profile & Settings',
};

export function AppLayout({ user, onLogout }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const currentTitle = ROUTE_TITLES[location.pathname] || 'Finance Fusion Hub';

  const closeSidebar = () => setSidebarOpen(false);

  return (
    <div className="ff-shell">
      <div
        className={`ff-sidebar-backdrop ${sidebarOpen ? 'is-open' : ''}`}
        onClick={closeSidebar}
        aria-hidden="true"
      />

      <aside className={`ff-sidebar ${sidebarOpen ? 'is-open' : ''}`}>
        <div className="ff-sidebar-brand">
          <div className="ff-brand-lockup">
            <BrandMark size={34} variant="light" />
            <div>
              <div className="ff-brand-name">Finance Fusion</div>
              <span className="ff-brand-tag">Wealth Hub</span>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-sm text-white d-lg-none p-1"
            onClick={closeSidebar}
            aria-label="Close navigation"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="ff-nav-section" aria-label="Main navigation">
          {NAV_GROUPS.map((group) => (
            <div key={group.label}>
              <div className="ff-nav-label">{group.label}</div>
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={closeSidebar}
                    className={({ isActive }) =>
                      `ff-nav-link ${isActive ? 'active' : ''}`
                    }
                  >
                    <Icon size={18} strokeWidth={1.9} />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="ff-sidebar-footer">
          <div className="ff-user-pill mb-2">
            <div className="ff-user-avatar">{getInitials(user?.name)}</div>
            <div className="min-w-0 flex-grow-1">
              <div
                className="text-white fw-semibold text-truncate"
                style={{ fontSize: '0.86rem' }}
              >
                {user?.name || 'Account Member'}
              </div>
              <div
                className="text-truncate"
                style={{ fontSize: '0.75rem', color: 'rgba(220, 231, 221, 0.72)' }}
              >
                {user?.email || ''}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="btn btn-sm w-100 justify-content-start"
            style={{
              backgroundColor: 'rgba(255,255,255,0.08)',
              color: '#edf3ef',
              border: '1px solid rgba(255,255,255,0.1)',
            }}
          >
            <LogOut size={15} />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      <div className="ff-main-wrapper">
        <header className="ff-topbar">
          <div className="d-flex align-items-center gap-3">
            <button
              type="button"
              className="btn btn-ff-outline btn-sm d-lg-none"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={18} />
            </button>
            <div>
              <div
                className="text-uppercase"
                style={{
                  fontSize: '0.68rem',
                  letterSpacing: '0.09em',
                  color: 'var(--ff-text-subtle)',
                  fontWeight: 600,
                }}
              >
                Finance Fusion Hub
              </div>
              <div className="fw-semibold" style={{ fontSize: '0.96rem' }}>
                {currentTitle}
              </div>
            </div>
          </div>

          <div className="d-flex align-items-center gap-2">
            <span
              className="ff-badge ff-badge-sage d-none d-sm-inline-flex"
              title="Display currency"
            >
              Currency: {user?.currency || 'INR'}
            </span>
          </div>
        </header>

        <main className="ff-main-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
