import React from 'react';
import { AlertTriangle, Pencil, Trash2 } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';
import { StatusBadge } from '../common/StatusBadge';

export function BudgetCard({ budget, currency = 'INR', onEdit, onDelete }) {
  const { category, limit, spent, remaining, utilization, isExceeded } = budget;
  const pct = Math.min(100, Math.round(utilization || 0));
  const isNearLimit = !isExceeded && utilization >= 80;

  return (
    <div className="ff-card ff-card-interactive h-100">
      <div className="ff-card-body d-flex flex-column h-100">
        <div className="d-flex align-items-start justify-content-between gap-2 mb-3">
          <div>
            <h6 className="fw-semibold mb-1">{category}</h6>
            <StatusBadge
              variant={isExceeded ? 'exceeded' : isNearLimit ? 'warning' : 'healthy'}
            >
              {isExceeded
                ? 'Limit exceeded'
                : isNearLimit
                  ? 'Nearing limit'
                  : 'On track'}
            </StatusBadge>
          </div>
          <div className="d-flex gap-1">
            <button
              type="button"
              className="btn btn-ff-ghost btn-sm p-1"
              onClick={() => onEdit(budget)}
              aria-label={`Edit ${category} budget`}
            >
              <Pencil size={15} />
            </button>
            <button
              type="button"
              className="btn btn-ff-ghost btn-sm p-1 text-danger"
              onClick={() => onDelete(budget)}
              aria-label={`Delete ${category} budget`}
            >
              <Trash2 size={15} />
            </button>
          </div>
        </div>

        <div className="d-flex justify-content-between align-items-baseline mb-2">
          <div>
            <span className="text-muted d-block" style={{ fontSize: '0.76rem' }}>
              Spent this month
            </span>
            <strong className="ff-tabular" style={{ fontSize: '1.25rem' }}>
              {formatCurrency(spent, currency)}
            </strong>
          </div>
          <div className="text-end">
            <span className="text-muted d-block" style={{ fontSize: '0.76rem' }}>
              Monthly limit
            </span>
            <span className="fw-semibold ff-tabular" style={{ fontSize: '0.96rem' }}>
              {formatCurrency(limit, currency)}
            </span>
          </div>
        </div>

        <div className="ff-progress-track mb-2">
          <div
            className={`ff-progress-fill ${
              isExceeded ? 'is-danger' : isNearLimit ? 'is-warning' : ''
            }`}
            style={{ width: `${pct}%` }}
          />
        </div>

        <div
          className="d-flex justify-content-between align-items-center mt-auto pt-1"
          style={{ fontSize: '0.82rem' }}
        >
          <span className="ff-tabular text-muted">{Math.round(utilization || 0)}% used</span>
          {isExceeded ? (
            <span className="fw-semibold ff-tabular text-danger d-inline-flex align-items-center gap-1">
              <AlertTriangle size={14} />
              Over by {formatCurrency(Math.abs(remaining), currency)}
            </span>
          ) : (
            <span className="fw-medium ff-tabular" style={{ color: 'var(--ff-success)' }}>
              {formatCurrency(remaining, currency)} remaining
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
