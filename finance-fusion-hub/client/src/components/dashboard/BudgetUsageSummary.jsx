import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, AlertTriangle } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';

export function BudgetUsageSummary({ budgets = [], currency = 'INR' }) {
  return (
    <div className="ff-card h-100">
      <div className="ff-card-header">
        <div>
          <h6 className="mb-0 fw-semibold">Budget Usage Summary</h6>
          <small className="text-muted">Monthly category thresholds</small>
        </div>
        <Link to="/budgets" className="btn btn-ff-ghost btn-sm">
          <span>Manage</span>
          <ArrowRight size={14} />
        </Link>
      </div>
      <div className="ff-card-body">
        {budgets.length === 0 ? (
          <div className="ff-empty-state py-4">
            <p className="mb-2">No monthly budgets configured yet.</p>
            <Link to="/budgets" className="btn btn-ff-outline btn-sm">
              Set monthly limits
            </Link>
          </div>
        ) : (
          <div className="d-flex flex-column gap-3">
            {budgets.slice(0, 5).map((b) => {
              const pct = Math.min(100, Math.round(b.utilization || 0));
              const isNear = !b.isExceeded && b.utilization >= 80;
              return (
                <div key={b._id}>
                  <div className="d-flex justify-content-between align-items-center mb-1" style={{ fontSize: '0.86rem' }}>
                    <span className="fw-medium d-inline-flex align-items-center gap-1">
                      {b.category}
                      {b.isExceeded && (
                        <AlertTriangle size={13} className="text-danger" />
                      )}
                    </span>
                    <span className="ff-tabular text-muted">
                      <strong style={{ color: 'var(--ff-text)' }}>
                        {formatCurrency(b.spent, currency)}
                      </strong>{' '}
                      / {formatCurrency(b.limit, currency)}
                    </span>
                  </div>
                  <div className="ff-progress-track">
                    <div
                      className={`ff-progress-fill ${
                        b.isExceeded ? 'is-danger' : isNear ? 'is-warning' : ''
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
