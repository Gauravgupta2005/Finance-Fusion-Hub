import React, { useState } from 'react';
import { ArrowLeftRight, Plus } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { EmptyState, ErrorState, LoadingState } from '../../components/common/DataState';
import { ConfirmModal } from '../../components/common/ConfirmModal';
import { TransactionFilters } from '../../components/transactions/TransactionFilters';
import { TransactionTable } from '../../components/transactions/TransactionTable';
import { TransactionFormModal } from '../../components/transactions/TransactionFormModal';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useDebounce } from '../../hooks/useDebounce';
import { useFetch } from '../../hooks/useFetch';
import { useModal } from '../../hooks/useModal';
import { transactionService } from '../../services/transactionService';
import { formatCurrency } from '../../utils/formatters';

const INITIAL_FILTERS = {
  search: '',
  type: '',
  category: '',
  startDate: '',
  endDate: '',
};

export function TransactionsPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const debouncedSearch = useDebounce(filters.search, 300);

  const formModal = useModal();
  const deleteModal = useModal();
  const [submitting, setSubmitting] = useState(false);

  const { data, loading, error, refetch } = useFetch(
    () =>
      transactionService.list({
        search: debouncedSearch || undefined,
        type: filters.type || undefined,
        category: filters.category || undefined,
        startDate: filters.startDate || undefined,
        endDate: filters.endDate || undefined,
      }),
    [
      debouncedSearch,
      filters.type,
      filters.category,
      filters.startDate,
      filters.endDate,
    ]
  );

  const handleSave = async (payload) => {
    setSubmitting(true);
    try {
      if (formModal.selectedItem?._id) {
        await transactionService.update(formModal.selectedItem._id, payload);
        showToast('Transaction updated.', 'success');
      } else {
        await transactionService.create(payload);
        showToast('Transaction recorded.', 'success');
      }
      formModal.close();
      refetch();
    } catch (err) {
      showToast(err.friendlyMessage || 'Could not save transaction.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteModal.selectedItem?._id) return;
    setSubmitting(true);
    try {
      await transactionService.remove(deleteModal.selectedItem._id);
      showToast('Transaction deleted.', 'success');
      deleteModal.close();
      refetch();
    } catch (err) {
      showToast(err.friendlyMessage || 'Could not delete transaction.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const items = data?.items || [];
  const totals = data?.totals || { income: 0, expense: 0, net: 0 };
  const isInvalidRange = Boolean(
    filters.startDate && filters.endDate && filters.startDate > filters.endDate
  );

  return (
    <>
      <PageHeader
        eyebrow="Unified Ledger"
        title="All Transactions"
        subtitle="Inspect, search, and manage every income and expense record in chronological order."
        actions={
          <button
            type="button"
            className="btn btn-ff-primary"
            onClick={() => formModal.open(null)}
          >
            <Plus size={17} />
            <span>New Transaction</span>
          </button>
        }
      />

      <div className="ff-card ff-card-body mb-3 py-3">
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
          <div className="d-flex flex-wrap gap-4">
            <div>
              <span className="text-muted d-block" style={{ fontSize: '0.76rem' }}>
                Inflow (Filtered)
              </span>
              <strong className="ff-tabular" style={{ color: 'var(--ff-success)' }}>
                +{formatCurrency(totals.income, user?.currency)}
              </strong>
            </div>
            <div>
              <span className="text-muted d-block" style={{ fontSize: '0.76rem' }}>
                Outflow (Filtered)
              </span>
              <strong className="ff-tabular" style={{ color: 'var(--ff-accent-hover)' }}>
                -{formatCurrency(totals.expense, user?.currency)}
              </strong>
            </div>
            <div>
              <span className="text-muted d-block" style={{ fontSize: '0.76rem' }}>
                Net Cashflow
              </span>
              <strong className="ff-tabular">
                {formatCurrency(totals.net, user?.currency)}
              </strong>
            </div>
          </div>
          <span className="text-muted" style={{ fontSize: '0.84rem' }}>
            Showing {items.length} {items.length === 1 ? 'entry' : 'entries'}
          </span>
        </div>
      </div>

      <TransactionFilters
        mode="all"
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
          <LoadingState message="Loading unified ledger..." />
        </div>
      ) : error ? (
        <div className="ff-card">
          <ErrorState message={error} onRetry={refetch} />
        </div>
      ) : items.length === 0 ? (
        <div className="ff-card">
          <EmptyState
            icon={ArrowLeftRight}
            title="No matching transactions"
            description="Add a new income or expense record or reset your filter selections."
            action={
              <button
                type="button"
                className="btn btn-ff-primary btn-sm"
                onClick={() => formModal.open(null)}
              >
                <Plus size={15} />
                <span>New Transaction</span>
              </button>
            }
          />
        </div>
      ) : (
        <div style={{ opacity: loading ? 0.65 : 1, transition: 'opacity 150ms ease' }}>
          <TransactionTable
            items={items}
            currency={user?.currency}
            showTypeColumn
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
        isSubmitting={submitting}
      />

      <ConfirmModal
        isOpen={deleteModal.isOpen}
        onClose={deleteModal.close}
        onConfirm={handleDelete}
        isSubmitting={submitting}
        title="Delete transaction"
        message={`Are you sure you want to permanently remove "${deleteModal.selectedItem?.description}"?`}
      />
    </>
  );
}
