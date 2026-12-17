import React from 'react';
import { formatCurrency } from '../../utils/formatters';
import { StatusBadge } from '../common/StatusBadge';

export function SavingsOverviewPanel({ savingsOverview, currency = 'INR' }) {
  const goals = savingsOverview?.goals || [];

  return (
    <div className="ff-card h-100">
      <div className="ff-card-header">
        <div>
          <h6 className="mb-0 fw-semibold">Savings Overview &amp; Goal Progress</h6>
          <small className="text-muted">Allocation toward long-term targets</small>
        </div>
        <span className="ff-badge ff-badge-sage ff-tabular">
          {savingsOverview?.overallProgress || 0}% funded
        </span>
      </div>
      <div className="ff-card-body">
        <div className="row g-3 mb-3">
          <div className="col-6">
            <div className="p-3 rounded" style={{ backgroundColor: 'var(--ff-surface-subtle)', border: '1px solid var(--ff-border)' }}>
              <span className="text-muted d-block" style={{ fontSize: '0.76rem' }}>Total Saved</span>
              <strong className="ff-tabular" style={{ fontSize: '1.15rem', color: 'var(--ff-primary)' }}>
                {formatCurrency(savingsOverview?.totalSaved || 0, currency)}
              </strong>
            </div>
          </div>
          <div className="col-6">
            <div className="p-3 rounded" style={{ backgroundColor: 'var(--ff-surface-subtle)', border: '1px solid var(--ff-border)' }}>
              <span className="text-muted d-block" style={{ fontSize: '0.76rem' }}>Target Pool</span>
              <strong className="ff-tabular" style={{ fontSize: '1.15rem' }}>
                {formatCurrency(savingsOverview?.totalTarget || 0, currency)}
              </strong>
            </div>
          </div>
        </div>

        {goals.length === 0 ? (
          <p className="text-muted mb-0" style={{ fontSize: '0.88rem' }}>
            No savings goals created yet. Visit Savings Goals to add your first target.
          </p>
        ) : (
          <div className="d-flex flex-column gap-2">
            {goals.slice(0, 5).map((g) => (
              <div
                key={g._id}
                className="d-flex align-items-center justify-content-between py-2"
                style={{ borderBottom: '1px solid var(--ff-border)' }}
              >
                <div>
                  <div className="fw-medium" style={{ fontSize: '0.88rem' }}>{g.goalName}</div>
                  <div className="text-muted ff-tabular" style={{ fontSize: '0.78rem' }}>
                    {formatCurrency(g.currentAmount, currency)} / {formatCurrency(g.targetAmount, currency)}
                  </div>
                </div>
                <StatusBadge variant={g.status === 'completed' ? 'completed' : 'pending'}>
                  {g.progressPercentage}%
                </StatusBadge>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
