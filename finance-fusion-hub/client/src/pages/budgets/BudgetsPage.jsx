import React, { useState } from 'react';
import { AlertTriangle, Plus, Wallet } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { StatCard } from '../../components/common/StatCard';
import { EmptyState, ErrorState, LoadingState } from '../../components/common/DataState';
import { ConfirmModal } from '../../components/common/ConfirmModal';
import { BudgetCard } from '../../components/budgets/BudgetCard';
import { BudgetFormModal } from '../../components/budgets/BudgetFormModal';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useFetch } from '../../hooks/useFetch';
import { useModal } from '../../hooks/useModal';
import { budgetService } from '../../services/budgetService';
import { MONTH_NAMES } from '../../utils/constants';
import { formatCurrency } from '../../utils/formatters';

export function BudgetsPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const now = new Date();

  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());

  const formModal = useModal();
  const deleteModal = useModal();
  const [submitting, setSubmitting] = useState(false);

  const { data, loading, error, refetch } = useFetch(
    () => budgetService.list({ month, year }),
    [month, year]
  );

  const handleSave = async (payload) => {
    setSubmitting(true);
    try {
      if (formModal.selectedItem?._id) {
        await budgetService.update(formModal.selectedItem._id, payload);
        showToast('Budget limit updated.', 'success');
      } else {
        await budgetService.create(payload);
        showToast('Category budget created.', 'success');
      }
      formModal.close();
      refetch();
    } catch (err) {
      showToast(err.friendlyMessage || 'Could not save budget.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteModal.selectedItem?._id) return;
    setSubmitting(true);
    try {
      await budgetService.remove(deleteModal.selectedItem._id);
      showToast('Budget removed.', 'success');
      deleteModal.close();
      refetch();
    } catch (err) {
      showToast(err.friendlyMessage || 'Could not delete budget.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const items = data?.items || [];
  const summary = data?.summary || {
    totalLimit: 0,
    totalSpent: 0,
    totalRemaining: 0,
    exceededCount: 0,
  };

  const years = [now.getFullYear() - 1, now.getFullYear(), now.getFullYear() + 1];

  return (
    <>
      <PageHeader
        eyebrow="Budget Management Module"
        title="Monthly Budgets"
        subtitle="Define category-wise limits and catch overspending before the month closes."
        actions={
          <button
            type="button"
            className="btn btn-ff-primary"
            onClick={() => formModal.open(null)}
          >
            <Plus size={17} />
            <span>Create Budget</span>
          </button>
        }
      />

      <div className="row g-3 mb-4">
        <div className="col-sm-6 col-lg-3">
          <StatCard
            label="Total Budgeted"
            value={formatCurrency(summary.totalLimit, user?.currency)}
            meta={`${MONTH_NAMES[month - 1]} ${year}`}
            icon={Wallet}
          />
        </div>
        <div className="col-sm-6 col-lg-3">
          <StatCard
            label="Budgeted Spend"
            value={formatCurrency(summary.totalSpent, user?.currency)}
            meta="Tracked from expenses"
            accent
          />
        </div>
        <div className="col-sm-6 col-lg-3">
          <StatCard
            label="Remaining Allowance"
            value={formatCurrency(summary.totalRemaining, user?.currency)}
            meta={summary.totalRemaining < 0 ? 'Overall budget exceeded' : 'Available across categories'}
          />
        </div>
        <div className="col-sm-6 col-lg-3">
          <StatCard
            label="Overspent Categories"
            value={summary.exceededCount}
            meta={summary.exceededCount > 0 ? 'Action needed' : 'All within limit'}
            icon={AlertTriangle}
            accent={summary.exceededCount > 0}
          />
        </div>
      </div>

      {summary.exceededCount > 0 && (
        <div
          className="alert d-flex align-items-center gap-2 mb-4"
          style={{
            backgroundColor: 'var(--ff-danger-bg)',
            borderColor: '#f1c7c7',
            color: 'var(--ff-danger)',
          }}
        >
          <AlertTriangle size={18} />
          <span>
            <strong>Budget alert:</strong> {summary.exceededCount}{' '}
            {summary.exceededCount === 1 ? 'category has' : 'categories have'} exceeded the
            monthly spending cap for {MONTH_NAMES[month - 1]} {year}.
          </span>
        </div>
      )}

      <div className="ff-card ff-card-body mb-4 py-3">
        <div className="row g-2 align-items-center">
          <div className="col-auto">
            <span className="fw-semibold" style={{ fontSize: '0.88rem' }}>
              Viewing period:
            </span>
          </div>
          <div className="col-6 col-sm-auto">
            <select
              className="form-select form-select-sm"
              value={month}
              onChange={(e) => setMonth(Number(e.target.value))}
              aria-label="Filter by month"
            >
              {MONTH_NAMES.map((name, idx) => (
                <option key={name} value={idx + 1}>
                  {name}
                </option>
              ))}
            </select>
          </div>
          <div className="col-4 col-sm-auto">
            <select
              className="form-select form-select-sm"
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              aria-label="Filter by year"
            >
              {years.map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="ff-card">
          <LoadingState message="Calculating monthly budgets..." />
        </div>
      ) : error ? (
        <div className="ff-card">
          <ErrorState message={error} onRetry={refetch} />
        </div>
      ) : items.length === 0 ? (
        <div className="ff-card">
          <EmptyState
            icon={Wallet}
            title={`No budgets set for ${MONTH_NAMES[month - 1]} ${year}`}
            description="Create a monthly spending limit for categories like Food, Travel, or Shopping."
            action={
              <button
                type="button"
                className="btn btn-ff-primary btn-sm"
                onClick={() => formModal.open(null)}
              >
                <Plus size={15} />
                <span>Create Budget</span>
              </button>
            }
          />
        </div>
      ) : (
        <div className="row g-3">
          {items.map((budget) => (
            <div key={budget._id} className="col-md-6 col-xl-4">
              <BudgetCard
                budget={budget}
                currency={user?.currency}
                onEdit={(item) => formModal.open(item)}
                onDelete={(item) => deleteModal.open(item)}
              />
            </div>
          ))}
        </div>
      )}

      <BudgetFormModal
        isOpen={formModal.isOpen}
        onClose={formModal.close}
        onSubmit={handleSave}
        initialData={formModal.selectedItem}
        defaultMonth={month}
        defaultYear={year}
        isSubmitting={submitting}
      />

      <ConfirmModal
        isOpen={deleteModal.isOpen}
        onClose={deleteModal.close}
        onConfirm={handleDelete}
        isSubmitting={submitting}
        title="Delete category budget"
        message={`Remove the ${deleteModal.selectedItem?.category} budget for ${MONTH_NAMES[month - 1]} ${year}?`}
      />
    </>
  );
}
