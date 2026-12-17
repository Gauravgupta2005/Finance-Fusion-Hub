import React from 'react';

const VARIANT_MAP = {
  income: 'ff-badge-success',
  completed: 'ff-badge-success',
  healthy: 'ff-badge-success',
  expense: 'ff-badge-warning',
  warning: 'ff-badge-warning',
  pending: 'ff-badge-sage',
  exceeded: 'ff-badge-danger',
  neutral: 'ff-badge-neutral',
};

export function StatusBadge({ variant = 'neutral', children }) {
  const cls = VARIANT_MAP[variant] || 'ff-badge-neutral';
  return <span className={`ff-badge ${cls}`}>{children}</span>;
}
