import React, { useEffect, useState } from 'react';
import { ModalDialog } from '../common/ModalDialog';
import { EXPENSE_CATEGORIES, MONTH_NAMES } from '../../utils/constants';

export function BudgetFormModal({
  isOpen,
  onClose,
  onSubmit,
  initialData = null,
  defaultMonth,
  defaultYear,
  isSubmitting = false,
}) {
  const now = new Date();
  const [form, setForm] = useState({
    category: EXPENSE_CATEGORIES[0],
    limit: '',
    month: defaultMonth || now.getMonth() + 1,
    year: defaultYear || now.getFullYear(),
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!isOpen) return;
    setForm({
      category: initialData?.category || EXPENSE_CATEGORIES[0],
      limit: initialData?.limit !== undefined ? String(initialData.limit) : '',
      month: initialData?.month || defaultMonth || now.getMonth() + 1,
      year: initialData?.year || defaultYear || now.getFullYear(),
    });
    setErrors({});
  }, [isOpen, initialData, defaultMonth, defaultYear]);

  const validate = () => {
    const next = {};
    const num = Number(form.limit);
    if (!form.category) next.category = 'Choose an expense category.';
    if (!form.limit || Number.isNaN(num) || num <= 0) {
      next.limit = 'Enter a monthly limit greater than 0.';
    }
    if (!form.month || form.month < 1 || form.month > 12) {
      next.month = 'Select a valid month.';
    }
    if (!form.year || form.year < 2000 || form.year > 2100) {
      next.year = 'Enter a valid 4-digit year.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      category: form.category,
      limit: Number(form.limit),
      month: Number(form.month),
      year: Number(form.year),
    });
  };

  const isEdit = Boolean(initialData?._id);

  return (
    <ModalDialog
      isOpen={isOpen}
      title={isEdit ? 'Update Monthly Budget' : 'Create Category Budget'}
      subtitle="Set a spending cap to track your monthly expenses against target."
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
            form="ff-budget-form"
            className="btn btn-ff-primary"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Saving...' : isEdit ? 'Update budget' : 'Save budget'}
          </button>
        </>
      }
    >
      <form id="ff-budget-form" onSubmit={handleSubmit} noValidate>
        <div className="mb-3">
          <label htmlFor="budget-category" className="form-label">
            Expense category
          </label>
          <select
            id="budget-category"
            className={`form-select ${errors.category ? 'is-invalid' : ''}`}
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            disabled={isEdit}
          >
            {EXPENSE_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
            <option value="Overall">Overall Monthly Budget</option>
          </select>
          {errors.category && <div className="invalid-feedback">{errors.category}</div>}
        </div>

        <div className="mb-3">
          <label htmlFor="budget-limit" className="form-label">
            Monthly spending limit
          </label>
          <input
            id="budget-limit"
            type="number"
            min="1"
            step="0.01"
            className={`form-control ff-tabular ${errors.limit ? 'is-invalid' : ''}`}
            placeholder="e.g. 8000"
            value={form.limit}
            onChange={(e) => setForm({ ...form, limit: e.target.value })}
          />
          {errors.limit && <div className="invalid-feedback">{errors.limit}</div>}
        </div>

        <div className="row g-3">
          <div className="col-sm-7">
            <label htmlFor="budget-month" className="form-label">
              Month
            </label>
            <select
              id="budget-month"
              className={`form-select ${errors.month ? 'is-invalid' : ''}`}
              value={form.month}
              onChange={(e) => setForm({ ...form, month: Number(e.target.value) })}
              disabled={isEdit}
            >
              {MONTH_NAMES.map((name, idx) => (
                <option key={name} value={idx + 1}>
                  {name}
                </option>
              ))}
            </select>
            {errors.month && <div className="invalid-feedback">{errors.month}</div>}
          </div>

          <div className="col-sm-5">
            <label htmlFor="budget-year" className="form-label">
              Year
            </label>
            <input
              id="budget-year"
              type="number"
              className={`form-control ff-tabular ${errors.year ? 'is-invalid' : ''}`}
              value={form.year}
              onChange={(e) => setForm({ ...form, year: Number(e.target.value) })}
              disabled={isEdit}
            />
            {errors.year && <div className="invalid-feedback">{errors.year}</div>}
          </div>
        </div>
      </form>
    </ModalDialog>
  );
}
