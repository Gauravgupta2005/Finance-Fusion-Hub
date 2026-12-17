import React, { useEffect, useState } from 'react';
import { ModalDialog } from '../common/ModalDialog';
import { toInputDate } from '../../utils/formatters';

export function GoalFormModal({
  isOpen,
  onClose,
  onSubmit,
  initialData = null,
  isSubmitting = false,
}) {
  const [form, setForm] = useState({
    goalName: '',
    targetAmount: '',
    currentAmount: '0',
    deadline: toInputDate(),
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!isOpen) return;
    const defaultDeadline = new Date();
    defaultDeadline.setMonth(defaultDeadline.getMonth() + 6);

    setForm({
      goalName: initialData?.goalName || '',
      targetAmount:
        initialData?.targetAmount !== undefined ? String(initialData.targetAmount) : '',
      currentAmount:
        initialData?.currentAmount !== undefined ? String(initialData.currentAmount) : '0',
      deadline: initialData?.deadline
        ? toInputDate(initialData.deadline)
        : toInputDate(defaultDeadline),
    });
    setErrors({});
  }, [isOpen, initialData]);

  const validate = () => {
    const next = {};
    const target = Number(form.targetAmount);
    const current = Number(form.currentAmount || 0);

    if (!form.goalName.trim()) next.goalName = 'Enter a name for this savings goal.';
    if (!form.targetAmount || Number.isNaN(target) || target <= 0) {
      next.targetAmount = 'Target amount must be greater than 0.';
    }
    if (Number.isNaN(current) || current < 0) {
      next.currentAmount = 'Current saved amount cannot be negative.';
    }
    if (!form.deadline) {
      next.deadline = 'Choose a target deadline.';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      goalName: form.goalName.trim(),
      targetAmount: Number(form.targetAmount),
      currentAmount: Number(form.currentAmount || 0),
      deadline: form.deadline,
    });
  };

  const isEdit = Boolean(initialData?._id);

  return (
    <ModalDialog
      isOpen={isOpen}
      title={isEdit ? 'Edit Savings Goal' : 'Create Savings Goal'}
      subtitle="Set a measurable financial milestone with a target amount and deadline."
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
            form="ff-goal-form"
            className="btn btn-ff-primary"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Saving...' : isEdit ? 'Update goal' : 'Create goal'}
          </button>
        </>
      }
    >
      <form id="ff-goal-form" onSubmit={handleSubmit} noValidate>
        <div className="mb-3">
          <label htmlFor="goal-name" className="form-label">
            Goal name
          </label>
          <input
            id="goal-name"
            type="text"
            className={`form-control ${errors.goalName ? 'is-invalid' : ''}`}
            placeholder="e.g. Emergency Reserve, Higher Studies Fund"
            value={form.goalName}
            onChange={(e) => setForm({ ...form, goalName: e.target.value })}
          />
          {errors.goalName && <div className="invalid-feedback">{errors.goalName}</div>}
        </div>

        <div className="row g-3 mb-3">
          <div className="col-sm-6">
            <label htmlFor="goal-target" className="form-label">
              Target amount
            </label>
            <input
              id="goal-target"
              type="number"
              min="1"
              step="0.01"
              className={`form-control ff-tabular ${errors.targetAmount ? 'is-invalid' : ''}`}
              placeholder="e.g. 100000"
              value={form.targetAmount}
              onChange={(e) => setForm({ ...form, targetAmount: e.target.value })}
            />
            {errors.targetAmount && (
              <div className="invalid-feedback">{errors.targetAmount}</div>
            )}
          </div>

          <div className="col-sm-6">
            <label htmlFor="goal-current" className="form-label">
              Saved so far
            </label>
            <input
              id="goal-current"
              type="number"
              min="0"
              step="0.01"
              className={`form-control ff-tabular ${errors.currentAmount ? 'is-invalid' : ''}`}
              value={form.currentAmount}
              onChange={(e) => setForm({ ...form, currentAmount: e.target.value })}
            />
            {errors.currentAmount && (
              <div className="invalid-feedback">{errors.currentAmount}</div>
            )}
          </div>
        </div>

        <div className="mb-1">
          <label htmlFor="goal-deadline" className="form-label">
            Target deadline
          </label>
          <input
            id="goal-deadline"
            type="date"
            className={`form-control ${errors.deadline ? 'is-invalid' : ''}`}
            value={form.deadline}
            onChange={(e) => setForm({ ...form, deadline: e.target.value })}
          />
          {errors.deadline && <div className="invalid-feedback">{errors.deadline}</div>}
        </div>
      </form>
    </ModalDialog>
  );
}
