import React from 'react';
import { EDITORIAL_PALETTE } from '../../utils/chartSetup';
import { formatCurrency } from '../../utils/formatters';

export function CategoryAnalysisPanel({ categories = [], currency = 'INR' }) {
  const total = categories.reduce((sum, item) => sum + item.total, 0);

  return (
    <div className="ff-card h-100">
      <div className="ff-card-header">
        <div>
          <h6 className="mb-0 fw-semibold">Category-wise Expense Analysis</h6>
          <small className="text-muted">Share of total spending</small>
        </div>
      </div>
      <div className="ff-card-body">
        {categories.length === 0 ? (
          <div className="ff-empty-state py-4">
            <p className="mb-0">No expenses found for this date range.</p>
          </div>
        ) : (
          <div className="d-flex flex-column gap-3">
            {categories.map((cat, idx) => {
              const pct = total > 0 ? ((cat.total / total) * 100).toFixed(1) : '0.0';
              return (
                <div key={cat.category}>
                  <div className="d-flex justify-content-between align-items-center mb-1" style={{ fontSize: '0.86rem' }}>
                    <span className="fw-medium">
                      {cat.category}{' '}
                      <span className="text-muted" style={{ fontSize: '0.78rem' }}>
                        ({cat.count} {cat.count === 1 ? 'entry' : 'entries'})
                      </span>
                    </span>
                    <span className="ff-tabular">
                      <strong>{formatCurrency(cat.total, currency)}</strong>
                      <span className="text-muted ms-2">{pct}%</span>
                    </span>
                  </div>
                  <div className="ff-progress-track">
                    <div
                      className="ff-progress-fill"
                      style={{
                        width: `${Math.min(100, Number(pct))}%`,
                        backgroundColor: EDITORIAL_PALETTE[idx % EDITORIAL_PALETTE.length],
                      }}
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
