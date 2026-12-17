import React, { useState } from 'react';
import { Plus, TrendingUp } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { EmptyState, ErrorState, LoadingState } from '../../components/common/DataState';
import { ConfirmModal } from '../../components/common/ConfirmModal';
import { TransactionFilters } from '../../components/transactions/TransactionFilters';
import { TransactionTable } from '../../components/transactions/TransactionTable';
import { TransactionFormModal } from '../../components/transactions/TransactionFormModal';
import { IncomeSummaryBar } from '../../components/income/IncomeSummaryBar';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useDebounce } from '../../hooks/useDebounce';
import { useFetch } from '../../hooks/useFetch';
import { useModal } from '../../hooks/useModal';
import { incomeService } from '../../services/incomeService';

const INITIAL_FILTERS = {
  search: '',
  category: '',
  startDate: '',
  endDate: '',
};

export function IncomePage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const debouncedSearch = useDebounce(filters.search, 300);

  const formModal = useModal();
  const deleteModal = useModal();
  const [submitting, setSubmitting] = useState(false);

  const { data, loading, error, refetch } = useFetch(
    () =>
      incomeService.list({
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
        await incomeService.update(formModal.selectedItem._id, payload);
        showToast('Income entry updated.', 'success');
      } else {
        await incomeService.create(payload);
        showToast('Income entry recorded.', 'success');
      }
      formModal.close();
      refetch();
    } catch (err) {
      showToast(err.friendlyMessage || 'Could not save income entry.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteModal.selectedItem?._id) return;
    setSubmitting(true);
    try {
      await incomeService.remove(deleteModal.selectedItem._id);
      showToast('Income entry deleted.', 'success');
      deleteModal.close();
      refetch();
    } catch (err) {
      showToast(err.friendlyMessage || 'Could not delete income entry.', 'error');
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
        eyebrow="Income Management Module"
        title="Income Ledger"
        subtitle="Track salaries, client retainers, dividends, and secondary revenue streams."
        actions={
          <button
            type="button"
            className="btn btn-ff-primary"
            onClick={() => formModal.open(null)}
          >
            <Plus size={17} />
            <span>Add Income</span>
          </button>
        }
      />

      <IncomeSummaryBar summary={data?.summary} currency={user?.currency} />

      <TransactionFilters
        mode="income"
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
          <LoadingState message="Loading income records..." />
        </div>
      ) : error ? (
        <div className="ff-card">
          <ErrorState message={error} onRetry={refetch} />
        </div>
      ) : items.length === 0 ? (
        <div className="ff-card">
          <EmptyState
            icon={TrendingUp}
            title="No income records found"
            description="Record your first income entry or adjust your active search filters."
            action={
              <button
                type="button"
                className="btn btn-ff-primary btn-sm"
                onClick={() => formModal.open(null)}
              >
                <Plus size={15} />
                <span>Add Income</span>
              </button>
            }
          />
        </div>
      ) : (
        <div style={{ opacity: loading ? 0.65 : 1, transition: 'opacity 150ms ease' }}>
          <TransactionTable
            items={items}
            currency={user?.currency}
            showSourceColumn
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
        lockedType="income"
        isSubmitting={submitting}
      />

      <ConfirmModal
        isOpen={deleteModal.isOpen}
        onClose={deleteModal.close}
        onConfirm={handleDelete}
        isSubmitting={submitting}
        title="Delete income entry"
        message={`Are you sure you want to remove "${deleteModal.selectedItem?.description}"? Dashboard totals will recalculate immediately.`}
      />
    </>
  );
}
