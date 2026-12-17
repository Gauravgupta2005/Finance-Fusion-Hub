import React, { useState } from 'react';
import { CheckCircle2, Clock, Plus, Target } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { StatCard } from '../../components/common/StatCard';
import { EmptyState, ErrorState, LoadingState } from '../../components/common/DataState';
import { ConfirmModal } from '../../components/common/ConfirmModal';
import { GoalCard } from '../../components/savings/GoalCard';
import { GoalFormModal } from '../../components/savings/GoalFormModal';
import { ContributionModal } from '../../components/savings/ContributionModal';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useFetch } from '../../hooks/useFetch';
import { useModal } from '../../hooks/useModal';
import { savingsService } from '../../services/savingsService';
import { formatCurrency } from '../../utils/formatters';

export function SavingsGoalsPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [statusFilter, setStatusFilter] = useState('all');

  const formModal = useModal();
  const contribModal = useModal();
  const deleteModal = useModal();
  const [submitting, setSubmitting] = useState(false);

  const { data, loading, error, refetch } = useFetch(() => savingsService.list(), []);

  const handleSave = async (payload) => {
    setSubmitting(true);
    try {
      if (formModal.selectedItem?._id) {
        await savingsService.update(formModal.selectedItem._id, payload);
        showToast('Savings goal updated.', 'success');
      } else {
        await savingsService.create(payload);
        showToast('Savings goal created.', 'success');
      }
      formModal.close();
      refetch();
    } catch (err) {
      showToast(err.friendlyMessage || 'Could not save goal.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleContribute = async (payload) => {
    if (!contribModal.selectedItem?._id) return;
    setSubmitting(true);
    try {
      await savingsService.contribute(contribModal.selectedItem._id, payload);
      showToast('Savings progress updated.', 'success');
      contribModal.close();
      refetch();
    } catch (err) {
      showToast(err.friendlyMessage || 'Could not update progress.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteModal.selectedItem?._id) return;
    setSubmitting(true);
    try {
      await savingsService.remove(deleteModal.selectedItem._id);
      showToast('Savings goal removed.', 'success');
      deleteModal.close();
      refetch();
    } catch (err) {
      showToast(err.friendlyMessage || 'Could not delete goal.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const allGoals = data?.items || [];
  const filteredGoals =
    statusFilter === 'all'
      ? allGoals
      : allGoals.filter((g) => g.status === statusFilter);
  const summary = data?.summary || {
    totalTarget: 0,
    totalSaved: 0,
    completedCount: 0,
    pendingCount: 0,
  };

  return (
    <>
      <PageHeader
        eyebrow="Savings Management Module"
        title="Savings Goals"
        subtitle="Plan dedicated reserves, monitor progress percentages, and celebrate completed targets."
        actions={
          <button
            type="button"
            className="btn btn-ff-primary"
            onClick={() => formModal.open(null)}
          >
            <Plus size={17} />
            <span>New Goal</span>
          </button>
        }
      />

      <div className="row g-3 mb-4">
        <div className="col-sm-6 col-lg-3">
          <StatCard
            label="Total Saved"
            value={formatCurrency(summary.totalSaved, user?.currency)}
            meta="Across all goals"
            icon={Target}
          />
        </div>
        <div className="col-sm-6 col-lg-3">
          <StatCard
            label="Combined Target"
            value={formatCurrency(summary.totalTarget, user?.currency)}
            meta={`${allGoals.length} active or completed`}
          />
        </div>
        <div className="col-sm-6 col-lg-3">
          <StatCard
            label="Pending Goals"
            value={summary.pendingCount}
            meta="Currently funding"
            icon={Clock}
            accent
          />
        </div>
        <div className="col-sm-6 col-lg-3">
          <StatCard
            label="Completed Goals"
            value={summary.completedCount}
            meta="Targets achieved"
            icon={CheckCircle2}
          />
        </div>
      </div>

      <div className="d-flex flex-wrap gap-2 mb-4">
        {[
          { key: 'all', label: `All Goals (${allGoals.length})` },
          { key: 'pending', label: `Pending (${summary.pendingCount})` },
          { key: 'completed', label: `Completed (${summary.completedCount})` },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            className={`btn btn-sm ${
              statusFilter === tab.key ? 'btn-ff-primary' : 'btn-ff-outline'
            }`}
            onClick={() => setStatusFilter(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="ff-card">
          <LoadingState message="Loading savings goals..." />
        </div>
      ) : error ? (
        <div className="ff-card">
          <ErrorState message={error} onRetry={refetch} />
        </div>
      ) : filteredGoals.length === 0 ? (
        <div className="ff-card">
          <EmptyState
            icon={Target}
            title="No savings goals in this view"
            description="Create a structured savings target to track every contribution toward your goal."
            action={
              <button
                type="button"
                className="btn btn-ff-primary btn-sm"
                onClick={() => formModal.open(null)}
              >
                <Plus size={15} />
                <span>New Goal</span>
              </button>
            }
          />
        </div>
      ) : (
        <div className="row g-3">
          {filteredGoals.map((goal) => (
            <div key={goal._id} className="col-md-6 col-xl-4">
              <GoalCard
                goal={goal}
                currency={user?.currency}
                onContribute={(item) => contribModal.open(item)}
                onEdit={(item) => formModal.open(item)}
                onDelete={(item) => deleteModal.open(item)}
              />
            </div>
          ))}
        </div>
      )}

      <GoalFormModal
        isOpen={formModal.isOpen}
        onClose={formModal.close}
        onSubmit={handleSave}
        initialData={formModal.selectedItem}
        isSubmitting={submitting}
      />

      <ContributionModal
        isOpen={contribModal.isOpen}
        onClose={contribModal.close}
        onSubmit={handleContribute}
        goal={contribModal.selectedItem}
        currency={user?.currency}
        isSubmitting={submitting}
      />

      <ConfirmModal
        isOpen={deleteModal.isOpen}
        onClose={deleteModal.close}
        onConfirm={handleDelete}
        isSubmitting={submitting}
        title="Delete savings goal"
        message={`Remove "${deleteModal.selectedItem?.goalName}" from your savings tracker?`}
      />
    </>
  );
}
