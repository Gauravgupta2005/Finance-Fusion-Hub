import React, { useEffect, useState } from 'react';
import { ModalDialog } from '../common/ModalDialog';
import { formatCurrency } from '../../utils/formatters';

export function ContributionModal({
  isOpen,
  onClose,
  onSubmit,
  goal = null,
  currency = 'INR',
  isSubmitting = false,
}) {
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setAmount('');
    setError('');
  }, [isOpen, goal]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const num = Number(amount);
    if (!amount || Number.isNaN(num) || num <= 0) {
      setError('Enter a contribution amount greater than 0.');
      return;
    }
    onSubmit({ amount: num });
  };

  const remaining = Math.max(0, (goal?.targetAmount || 0) - (goal?.currentAmount || 0));

  return (
    <ModalDialog
      isOpen={isOpen}
      title="Add Savings Contribution"
      subtitle={goal ? `Goal: ${goal.goalName}` : ''}
      onClose={onClose}
      maxWidth="440px"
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
            form="ff-contribution-form"
            className="btn btn-ff-primary"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Updating...' : 'Record deposit'}
          </button>
        </>
      }
    >
      {goal && (
        <div
          className="p-3 rounded mb-3"
          style={{ backgroundColor: 'var(--ff-surface-subtle)', border: '1px solid var(--ff-border)' }}
        >
          <div className="d-flex justify-content-between mb-1" style={{ fontSize: '0.84rem' }}>
            <span className="text-muted">Saved so far</span>
            <strong className="ff-tabular">{formatCurrency(goal.currentAmount, currency)}</strong>
          </div>
          <div className="d-flex justify-content-between" style={{ fontSize: '0.84rem' }}>
            <span className="text-muted">Remaining to target</span>
            <strong className="ff-tabular">{formatCurrency(remaining, currency)}</strong>
          </div>
        </div>
      )}

      <form id="ff-contribution-form" onSubmit={handleSubmit} noValidate>
        <label htmlFor="contrib-amount" className="form-label">
          Contribution amount
        </label>
        <input
          id="contrib-amount"
          type="number"
          min="0.01"
          step="0.01"
          className={`form-control ff-tabular ${error ? 'is-invalid' : ''}`}
          placeholder="e.g. 5000"
          value={amount}
          onChange={(e) => {
            setAmount(e.target.value);
            setError('');
          }}
        />
        {error && <div className="invalid-feedback">{error}</div>}
      </form>
    </ModalDialog>
  );
}
