import React from 'react';
import { BrandMark } from '../assets/BrandMark';

export function AuthLayout({ children, heading, subheading }) {
  return (
    <div className="ff-auth-shell">
      <aside className="ff-auth-editorial">
        <div className="ff-brand-lockup">
          <BrandMark size={40} variant="light" />
          <div>
            <div className="ff-brand-name">Finance Fusion Hub</div>
            <span className="ff-brand-tag">Personal Wealth Ledger</span>
          </div>
        </div>

        <div className="my-auto py-4" style={{ maxWidth: '430px' }}>
          <p
            className="text-uppercase mb-3"
            style={{
              fontSize: '0.72rem',
              letterSpacing: '0.14em',
              color: '#DCE7DD',
              fontWeight: 600,
            }}
          >
            Clarity in every ledger entry
          </p>
          <h1
            className="ff-editorial-title text-white mb-3"
            style={{ fontSize: '2.5rem', lineHeight: 1.15 }}
          >
            Calm, disciplined control over your income, budgets, and goals.
          </h1>
          <p style={{ color: 'rgba(237, 243, 239, 0.78)', fontSize: '0.98rem' }}>
            Track daily cashflow, stay ahead of monthly category limits, and measure
            real progress toward your savings milestones from one unified workspace.
          </p>
        </div>

        <div
          className="pt-4"
          style={{
            borderTop: '1px solid rgba(255, 255, 255, 0.14)',
            color: 'rgba(220, 231, 221, 0.72)',
            fontSize: '0.82rem',
          }}
        >
          Built with strict data isolation — every ledger record belongs solely to
          your authenticated account.
        </div>
      </aside>

      <main className="ff-auth-panel">
        <div className="ff-auth-card">
          <div className="d-lg-none d-flex align-items-center gap-2 mb-4">
            <BrandMark size={32} variant="dark" />
            <span className="ff-brand-name" style={{ color: 'var(--ff-primary)' }}>
              Finance Fusion Hub
            </span>
          </div>
          <h2 className="ff-editorial-title mb-1" style={{ fontSize: '1.75rem' }}>
            {heading}
          </h2>
          {subheading && (
            <p className="text-muted mb-4" style={{ fontSize: '0.9rem' }}>
              {subheading}
            </p>
          )}
          {children}
        </div>
      </main>
    </div>
  );
}
