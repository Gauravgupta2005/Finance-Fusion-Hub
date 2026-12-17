import React, { useEffect, useState } from 'react';
import { ModalDialog } from '../common/ModalDialog';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../../utils/constants';
import { toInputDate } from '../../utils/formatters';

export function TransactionFormModal({
  isOpen,
  onClose,
  onSubmit,
  initialData = null,
  lockedType = null, // 'income' | 'expense' | null
  isSubmitting = false,
}) {
  const defaultType = lockedType || initialData?.type || 'expense';

  const [form, setForm] = useState({
    type: defaultType,
    category: defaultType === 'income' ? INCOME_CATEGORIES[0] : EXPENSE_CATEGORIES[0],
    source: '',
    amount: '',
    date: toInputDate(),
    description: '',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!isOpen) return;
    const activeType = lockedType || initialData?.type || 'expense';
    const categories = activeType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    setForm({
      type: activeType,
      category: initialData?.category || categories[0],
      source: initialData?.source || '',
      amount: initialData?.amount !== undefined ? String(initialData.amount) : '',
      date: toInputDate(initialData?.date),
      description: initialData?.description || '',
    });
    setErrors({});
  }, [isOpen, initialData, lockedType]);

  const categories = form.type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const handleTypeChange = (nextType) => {
    const nextCats = nextType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    setForm((prev) => ({
      ...prev,
      type: nextType,
      category: nextCats.includes(prev.category) ? prev.category : nextCats[0],
    }));
  };

  const validate = () => {
    const next = {};
    const num = Number(form.amount);
    if (!form.amount || Number.isNaN(num) || num <= 0) {
      next.amount = 'Enter a valid amount greater than 0.';
    }
    if (!form.category) {
      next.category = 'Select a category.';
    }
    if (form.type === 'income' && !form.source.trim()) {
      next.source = 'Enter the income source (e.g. Employer, Client).';
    }
    if (!form.date) {
      next.date = 'Select a transaction date.';
    }
    if (!form.description.trim()) {
      next.description = 'Provide a short description.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      type: form.type,
      category: form.category,
      source: form.type === 'income' ? form.source.trim() : '',
      amount: Number(form.amount),
      date: form.date,
      description: form.description.trim(),
    });
  };

  const isEdit = Boolean(initialData?._id);
  const titleLabel =
    form.type === 'income'
      ? isEdit
        ? 'Edit Income Entry'
        : 'Record Income'
      : isEdit
        ? 'Edit Expense Entry'
        : 'Record Expense';

  return (
    <ModalDialog
      isOpen={isOpen}
      title={titleLabel}
      subtitle={
        form.type === 'income'
          ? 'Log earnings, freelance payments, or investment returns.'
          : 'Log spending against your personal ledger and budgets.'
      }
      onClose={onClose}
      footer={
        <>
          <button
            type="button"
            className="btn btn-ff-outline"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Cancel
          </button>
          <button
            type="submit"
            form="ff-transaction-form"
            className="btn btn-ff-primary"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Saving...' : isEdit ? 'Update entry' : 'Save entry'}
          </button>
        </>
      }
    >
      <form id="ff-transaction-form" onSubmit={handleSubmit} noValidate>
        {!lockedType && (
          <div className="mb-3">
            <label className="form-label">Transaction type</label>
            <div className="btn-group w-100" role="group">
              <button
                type="button"
                className={`btn ${form.type === 'expense' ? 'btn-ff-primary' : 'btn-ff-outline'}`}
                onClick={() => handleTypeChange('expense')}
              >
                Expense
              </button>
              <button
                type="button"
                className={`btn ${form.type === 'income' ? 'btn-ff-primary' : 'btn-ff-outline'}`}
                onClick={() => handleTypeChange('income')}
              >
                Income
              </button>
            </div>
          </div>
        )}

        <div className="row g-3 mb-3">
          <div className="col-sm-6">
            <label htmlFor="tx-amount" className="form-label">
              Amount
            </label>
            <input
              id="tx-amount"
              type="number"
              min="0.01"
              step="0.01"
              className={`form-control ff-tabular ${errors.amount ? 'is-invalid' : ''}`}
              placeholder="0.00"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
            />
            {errors.amount && <div className="invalid-feedback">{errors.amount}</div>}
          </div>

          <div className="col-sm-6">
            <label htmlFor="tx-date" className="form-label">
              Date
            </label>
            <input
              id="tx-date"
              type="date"
              className={`form-control ${errors.date ? 'is-invalid' : ''}`}
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
            />
            {errors.date && <div className="invalid-feedback">{errors.date}</div>}
          </div>
        </div>

        <div className="row g-3 mb-3">
          <div className={form.type === 'income' ? 'col-sm-6' : 'col-12'}>
            <label htmlFor="tx-category" className="form-label">
              Category
            </label>
            <select
              id="tx-category"
              className={`form-select ${errors.category ? 'is-invalid' : ''}`}
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            {errors.category && <div className="invalid-feedback">{errors.category}</div>}
          </div>

          {form.type === 'income' && (
            <div className="col-sm-6">
              <label htmlFor="tx-source" className="form-label">
                Income source
              </label>
              <input
                id="tx-source"
                type="text"
                className={`form-control ${errors.source ? 'is-invalid' : ''}`}
                placeholder="e.g. Acme Corp, Freelance Client"
                value={form.source}
                onChange={(e) => setForm({ ...form, source: e.target.value })}
              />
              {errors.source && <div className="invalid-feedback">{errors.source}</div>}
            </div>
          )}
        </div>

        <div className="mb-1">
          <label htmlFor="tx-desc" className="form-label">
            Description
          </label>
          <textarea
            id="tx-desc"
            rows="2"
            className={`form-control ${errors.description ? 'is-invalid' : ''}`}
            placeholder="Brief note about this transaction"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          {errors.description && <div className="invalid-feedback">{errors.description}</div>}
        </div>
      </form>
    </ModalDialog>
  );
}
