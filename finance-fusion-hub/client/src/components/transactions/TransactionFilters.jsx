import React from 'react';
import { RotateCcw, Search } from 'lucide-react';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../../utils/constants';

export function TransactionFilters({
  filters,
  onChange,
  onReset,
  mode = 'all', // 'income' | 'expense' | 'all'
}) {
  const categoryOptions =
    mode === 'income'
      ? INCOME_CATEGORIES
      : mode === 'expense'
        ? EXPENSE_CATEGORIES
        : Array.from(new Set([...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES]));

  return (
    <div className="ff-card ff-card-body mb-4">
      <div className="row g-2 align-items-end">
        <div className="col-md-4 col-lg-3">
          <label className="form-label">Search</label>
          <div className="input-group">
            <span
              className="input-group-text bg-white"
              style={{ borderColor: 'var(--ff-border-strong)' }}
            >
              <Search size={15} className="text-muted" />
            </span>
            <input
              type="text"
              className="form-control border-start-0 ps-0"
              placeholder={mode === 'income' ? 'Description or source...' : 'Search description...'}
              value={filters.search}
              onChange={(e) => onChange({ ...filters, search: e.target.value })}
            />
          </div>
        </div>

        {mode === 'all' && (
          <div className="col-6 col-md-2">
            <label className="form-label">Type</label>
            <select
              className="form-select"
              value={filters.type}
              onChange={(e) => onChange({ ...filters, type: e.target.value })}
            >
              <option value="">All types</option>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>
          </div>
        )}

        <div className="col-6 col-md-3 col-lg-2">
          <label className="form-label">Category</label>
          <select
            className="form-select"
            value={filters.category}
            onChange={(e) => onChange({ ...filters, category: e.target.value })}
          >
            <option value="">All categories</option>
            {categoryOptions.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="col-6 col-md-3 col-lg-2">
          <label className="form-label">From date</label>
          <input
            type="date"
            className="form-control"
            value={filters.startDate}
            onChange={(e) => onChange({ ...filters, startDate: e.target.value })}
          />
        </div>

        <div className="col-6 col-md-3 col-lg-2">
          <label className="form-label">To date</label>
          <input
            type="date"
            className="form-control"
            value={filters.endDate}
            onChange={(e) => onChange({ ...filters, endDate: e.target.value })}
          />
        </div>

        <div className="col-md-auto">
          <button
            type="button"
            className="btn btn-ff-outline w-100"
            onClick={onReset}
            title="Clear filters"
          >
            <RotateCcw size={15} />
            <span>Reset</span>
          </button>
        </div>
      </div>
    </div>
  );
}
