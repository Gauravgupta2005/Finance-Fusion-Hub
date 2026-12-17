import React from 'react';
import { Calendar, CheckCircle2, Pencil, PlusCircle, Trash2 } from 'lucide-react';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { StatusBadge } from '../common/StatusBadge';

export function GoalCard({ goal, currency = 'INR', onContribute, onEdit, onDelete }) {
  const { goalName, targetAmount, currentAmount, deadline, status, progressPercentage } = goal;
  const isCompleted = status === 'completed' || currentAmount >= targetAmount;
  const pct = Math.min(100, Math.round(progressPercentage || 0));
  const remaining = Math.max(0, targetAmount - currentAmount);

  return (
    <div className="ff-card ff-card-interactive h-100">
      <div className="ff-card-body d-flex flex-column h-100">
        <div className="d-flex align-items-start justify-content-between gap-2 mb-3">
          <div>
            <h6 className="fw-semibold mb-1">{goalName}</h6>
            <StatusBadge variant={isCompleted ? 'completed' : 'pending'}>
              {isCompleted ? (
                <>
                  <CheckCircle2 size={12} />
                  Completed
                </>
              ) : (
                'In Progress'
              )}
            </StatusBadge>
          </div>
          <div className="d-flex gap-1">
            <button
              type="button"
              className="btn btn-ff-ghost btn-sm p-1"
              onClick={() => onEdit(goal)}
              aria-label={`Edit ${goalName}`}
            >
              <Pencil size={15} />
            </button>
            <button
              type="button"
              className="btn btn-ff-ghost btn-sm p-1 text-danger"
              onClick={() => onDelete(goal)}
              aria-label={`Delete ${goalName}`}
            >
              <Trash2 size={15} />
            </button>
          </div>
        </div>

        <div className="d-flex justify-content-between align-items-baseline mb-2">
          <div>
            <span className="text-muted d-block" style={{ fontSize: '0.76rem' }}>
              Saved
            </span>
            <strong className="ff-tabular" style={{ fontSize: '1.25rem', color: 'var(--ff-primary)' }}>
              {formatCurrency(currentAmount, currency)}
            </strong>
          </div>
          <div className="text-end">
            <span className="text-muted d-block" style={{ fontSize: '0.76rem' }}>
              Target
            </span>
            <span className="fw-semibold ff-tabular">
              {formatCurrency(targetAmount, currency)}
            </span>
          </div>
        </div>

        <div className="ff-progress-track mb-2">
          <div
            className={`ff-progress-fill ${isCompleted ? 'is-success' : ''}`}
            style={{ width: `${pct}%` }}
          />
        </div>

        <div className="d-flex justify-content-between align-items-center mb-3" style={{ fontSize: '0.82rem' }}>
          <span className="fw-semibold ff-tabular">{pct}% complete</span>
          <span className="text-muted ff-tabular">
            {isCompleted ? 'Goal reached' : `${formatCurrency(remaining, currency)} to go`}
          </span>
        </div>

        <div
          className="mt-auto pt-3 d-flex align-items-center justify-content-between gap-2"
          style={{ borderTop: '1px solid var(--ff-border)' }}
        >
          <span className="text-muted d-inline-flex align-items-center gap-1" style={{ fontSize: '0.8rem' }}>
            <Calendar size={14} />
            Due {formatDate(deadline)}
          </span>
          {!isCompleted && (
            <button
              type="button"
              className="btn btn-ff-outline btn-sm"
              onClick={() => onContribute(goal)}
            >
              <PlusCircle size={14} />
              <span>Add funds</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
