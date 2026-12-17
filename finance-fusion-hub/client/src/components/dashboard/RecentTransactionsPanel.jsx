import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { StatusBadge } from '../common/StatusBadge';

export function RecentTransactionsPanel({ transactions = [], currency = 'INR' }) {
  return (
    <div className="ff-card h-100">
      <div className="ff-card-header">
        <div>
          <h6 className="mb-0 fw-semibold">Recent Transactions</h6>
          <small className="text-muted">Latest ledger activity</small>
        </div>
        <Link to="/transactions" className="btn btn-ff-ghost btn-sm">
          <span>View all</span>
          <ArrowRight size={14} />
        </Link>
      </div>

      {transactions.length === 0 ? (
        <div className="ff-card-body ff-empty-state py-4">
          <p className="mb-2">No transactions logged yet.</p>
          <Link to="/transactions" className="btn btn-ff-outline btn-sm">
            Record first entry
          </Link>
        </div>
      ) : (
        <div className="ff-table-wrap">
          <table className="ff-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Description</th>
                <th>Category</th>
                <th className="text-end">Amount</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((tx) => {
                const isIncome = tx.type === 'income';
                return (
                  <tr key={tx._id}>
                    <td className="text-nowrap text-muted">{formatDate(tx.date)}</td>
                    <td className="fw-medium">{tx.description}</td>
                    <td>
                      <StatusBadge variant={isIncome ? 'income' : 'neutral'}>
                        {tx.category}
                      </StatusBadge>
                    </td>
                    <td
                      className="text-end fw-semibold ff-tabular text-nowrap"
                      style={{ color: isIncome ? 'var(--ff-success)' : 'var(--ff-text)' }}
                    >
                      {isIncome ? '+' : '-'}
                      {formatCurrency(tx.amount, currency)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
