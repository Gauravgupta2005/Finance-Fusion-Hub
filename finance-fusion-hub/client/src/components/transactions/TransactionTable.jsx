import React from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { StatusBadge } from '../common/StatusBadge';

export function TransactionTable({
  items = [],
  currency = 'INR',
  showTypeColumn = false,
  showSourceColumn = false,
  onEdit,
  onDelete,
}) {
  return (
    <div className="ff-card">
      <div className="ff-table-wrap">
        <table className="ff-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Description</th>
              {showSourceColumn && <th>Source</th>}
              <th>Category</th>
              {showTypeColumn && <th>Type</th>}
              <th className="text-end">Amount</th>
              <th className="text-end">Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => {
              const isIncome = item.type === 'income';
              return (
                <tr key={item._id}>
                  <td className="text-nowrap" style={{ color: 'var(--ff-text-muted)' }}>
                    {formatDate(item.date)}
                  </td>
                  <td>
                    <div className="fw-medium">{item.description}</div>
                    {!showSourceColumn && item.source && (
                      <div style={{ fontSize: '0.78rem', color: 'var(--ff-text-muted)' }}>
                        Source: {item.source}
                      </div>
                    )}
                  </td>
                  {showSourceColumn && (
                    <td style={{ color: 'var(--ff-text-muted)' }}>{item.source || '—'}</td>
                  )}
                  <td>
                    <StatusBadge variant="neutral">{item.category}</StatusBadge>
                  </td>
                  {showTypeColumn && (
                    <td>
                      <StatusBadge variant={isIncome ? 'income' : 'expense'}>
                        {isIncome ? 'Income' : 'Expense'}
                      </StatusBadge>
                    </td>
                  )}
                  <td
                    className="text-end fw-semibold ff-tabular text-nowrap"
                    style={{ color: isIncome ? 'var(--ff-success)' : 'var(--ff-text)' }}
                  >
                    {isIncome ? '+' : '-'}
                    {formatCurrency(item.amount, currency)}
                  </td>
                  <td className="text-end text-nowrap">
                    <button
                      type="button"
                      className="btn btn-ff-ghost btn-sm me-1"
                      onClick={() => onEdit(item)}
                      aria-label="Edit entry"
                      title="Edit"
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      type="button"
                      className="btn btn-ff-ghost btn-sm text-danger"
                      onClick={() => onDelete(item)}
                      aria-label="Delete entry"
                      title="Delete"
                    >
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
