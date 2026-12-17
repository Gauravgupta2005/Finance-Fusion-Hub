import React, { useState } from 'react';
import { Plus, Receipt } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { EmptyState, ErrorState, LoadingState } from '../../components/common/DataState';
import { ConfirmModal } from '../../components/common/ConfirmModal';
import { TransactionFilters } from '../../components/transactions/TransactionFilters';
import { TransactionTable } from '../../components/transactions/TransactionTable';
import { TransactionFormModal } from '../../components/transactions/TransactionFormModal';
import { ExpenseSummaryBar } from '../../components/expenses/ExpenseSummaryBar';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useDebounce } from '../../hooks/useDebounce';
import { useFetch } from '../../hooks/useFetch';
import { useModal } from '../../hooks/useModal';
import { expenseService } from '../../services/expenseService';

const INITIAL_FILTERS = {
  search: '',
  category: '',
  startDate: '',
  endDate: '',
};

export function ExpensesPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const debouncedSearch = useDebounce(filters.search, 300);

  const formModal = useModal();
  const deleteModal = useModal();
  const [submitting, setSubmitting] = useState(false);

  const { data, loading, error, refetch } = useFetch(
    () =>
      expenseService.list({
        search: debouncedSearch || undefined,
        category: filters.category || undefined,
        startDate: filters.startDate || undefined,
        endDate: filters.endDate || undefined,
      }),
    [debouncedSearch, filters.category, filters.startDate, filters.endDate]
  );

  const handleSave = async (payload) => {
    setSubmitting(true);
    try {
      if (formModal.selectedItem?._id) {
        await expenseService.update(formModal.selectedItem._id, payload);
        showToast('Expense entry updated.', 'success');
      } else {
        await expenseService.create(payload);
        showToast('Expense entry recorded.', 'success');
      }
      formModal.close();
      refetch();
    } catch (err) {
      showToast(err.friendlyMessage || 'Could not save expense entry.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteModal.selectedItem?._id) return;
    setSubmitting(true);
    try {
      await expenseService.remove(deleteModal.selectedItem._id);
      showToast('Expense entry deleted.', 'success');
      deleteModal.close();
      refetch();
    } catch (err) {
      showToast(err.friendlyMessage || 'Could not delete expense entry.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const items = data?.items || [];
  const isInvalidRange = Boolean(
    filters.startDate && filters.endDate && filters.startDate > filters.endDate
  );

  return (
    <>
      <PageHeader
        eyebrow="Expense Management Module"
        title="Expense Ledger"
        subtitle="Categorize and monitor daily spending across Food, Travel, Bills, and more."
        actions={
          <button
            type="button"
            className="btn btn-ff-accent"
            onClick={() => formModal.open(null)}
          >
            <Plus size={17} />
            <span>Add Expense</span>
          </button>
        }
      />

      <ExpenseSummaryBar summary={data?.summary} currency={user?.currency} />

      <TransactionFilters
        mode="expense"
        filters={filters}
        onChange={setFilters}
        onReset={() => setFilters(INITIAL_FILTERS)}
      />

      {isInvalidRange && (
        <div className="alert alert-warning py-2 px-3 mb-3" style={{ fontSize: '0.86rem' }}>
          &ldquo;From date&rdquo; is after &ldquo;To date&rdquo;. Adjust the date filter to view records.
        </div>
      )}

      {loading && !data ? (
        <div className="ff-card">
          <LoadingState message="Loading expense records..." />
        </div>
      ) : error ? (
        <div className="ff-card">
          <ErrorState message={error} onRetry={refetch} />
        </div>
      ) : items.length === 0 ? (
        <div className="ff-card">
          <EmptyState
            icon={Receipt}
            title="No expense records found"
            description="Log an expense or clear active filters to view your spending history."
            action={
              <button
                type="button"
                className="btn btn-ff-accent btn-sm"
                onClick={() => formModal.open(null)}
              >
                <Plus size={15} />
                <span>Add Expense</span>
              </button>
            }
          />
        </div>
      ) : (
        <div style={{ opacity: loading ? 0.65 : 1, transition: 'opacity 150ms ease' }}>
          <TransactionTable
            items={items}
            currency={user?.currency}
            onEdit={(item) => formModal.open(item)}
            onDelete={(item) => deleteModal.open(item)}
          />
        </div>
      )}

      <TransactionFormModal
        isOpen={formModal.isOpen}
        onClose={formModal.close}
        onSubmit={handleSave}
        initialData={formModal.selectedItem}
        lockedType="expense"
        isSubmitting={submitting}
      />

      <ConfirmModal
        isOpen={deleteModal.isOpen}
        onClose={deleteModal.close}
        onConfirm={handleDelete}
        isSubmitting={submitting}
        title="Delete expense entry"
        message={`Are you sure you want to remove "${deleteModal.selectedItem?.description}"? Budget usage will update immediately.`}
      />
    </>
  );
}
