import React from 'react';
import { Link } from 'react-router-dom';
import {
  Wallet,
  TrendingUp,
  Receipt,
  PiggyBank,
  Plus,
} from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { StatCard } from '../../components/common/StatCard';
import { ErrorState, LoadingState } from '../../components/common/DataState';
import { CashflowChart } from '../../components/dashboard/CashflowChart';
import { ExpenseBreakdownChart } from '../../components/dashboard/ExpenseBreakdownChart';
import { BudgetUsageSummary } from '../../components/dashboard/BudgetUsageSummary';
import { RecentTransactionsPanel } from '../../components/dashboard/RecentTransactionsPanel';
import { useAuth } from '../../context/AuthContext';
import { useFetch } from '../../hooks/useFetch';
import { dashboardService } from '../../services/dashboardService';
import { formatCurrency } from '../../utils/formatters';

export function DashboardPage() {
  const { user } = useAuth();
  const { data, loading, error, refetch } = useFetch(() => dashboardService.getSummary(), []);

  if (loading) {
    return <LoadingState message="Calculating your financial overview..." />;
  }

  if (error) {
    return (
      <div className="ff-card">
        <ErrorState message={error} onRetry={refetch} />
      </div>
    );
  }

  const totals = data?.totals || {
    totalIncome: 0,
    totalExpenses: 0,
    availableBalance: 0,
    monthlySavings: 0,
    monthlyIncome: 0,
    monthlyExpenses: 0,
    savingsRate: 0,
  };

  return (
    <>
      <PageHeader
        eyebrow="Dashboard Module"
        title={`Welcome back, ${user?.name?.split(' ')[0] || 'Member'}`}
        subtitle="All metrics below are computed directly from your live MongoDB ledger."
        actions={
          <>
            <Link to="/income" className="btn btn-ff-outline">
              <Plus size={16} />
              <span>Add Income</span>
            </Link>
            <Link to="/expenses" className="btn btn-ff-primary">
              <Plus size={16} />
              <span>Add Expense</span>
            </Link>
          </>
        }
      />

      {/* Primary KPI Strip */}
      <div className="row g-3 mb-4">
        <div className="col-sm-6 col-xl-3">
          <StatCard
            label="Available Balance"
            value={formatCurrency(totals.availableBalance, user?.currency)}
            meta="Net cumulative position"
            icon={Wallet}
          />
        </div>
        <div className="col-sm-6 col-xl-3">
          <StatCard
            label="Total Income"
            value={formatCurrency(totals.totalIncome, user?.currency)}
            meta={`${formatCurrency(totals.monthlyIncome, user?.currency)} this month`}
            icon={TrendingUp}
          />
        </div>
        <div className="col-sm-6 col-xl-3">
          <StatCard
            label="Total Expenses"
            value={formatCurrency(totals.totalExpenses, user?.currency)}
            meta={`${formatCurrency(totals.monthlyExpenses, user?.currency)} this month`}
            icon={Receipt}
            accent
          />
        </div>
        <div className="col-sm-6 col-xl-3">
          <StatCard
            label="Monthly Savings"
            value={formatCurrency(totals.monthlySavings, user?.currency)}
            meta={`${totals.savingsRate}% savings rate this month`}
            icon={PiggyBank}
          />
        </div>
      </div>

      {/* Monthly Overview Banner */}
      <div className="ff-card ff-card-body mb-4 py-3">
        <div className="row g-3 align-items-center">
          <div className="col-md-3">
            <div className="text-uppercase" style={{ fontSize: '0.7rem', letterSpacing: '0.08em', color: 'var(--ff-text-muted)', fontWeight: 700 }}>
              Monthly Financial Overview
            </div>
            <div className="fw-semibold">{data?.periodLabel || 'Current Month'}</div>
          </div>
          <div className="col-6 col-md-3">
            <span className="text-muted d-block" style={{ fontSize: '0.78rem' }}>Month Inflow</span>
            <strong className="ff-tabular" style={{ color: 'var(--ff-success)' }}>
              +{formatCurrency(totals.monthlyIncome, user?.currency)}
            </strong>
          </div>
          <div className="col-6 col-md-3">
            <span className="text-muted d-block" style={{ fontSize: '0.78rem' }}>Month Outflow</span>
            <strong className="ff-tabular" style={{ color: 'var(--ff-accent-hover)' }}>
              -{formatCurrency(totals.monthlyExpenses, user?.currency)}
            </strong>
          </div>
          <div className="col-md-3 text-md-end">
            <Link to="/reports" className="btn btn-ff-outline btn-sm">
              Open Full Analytics
            </Link>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="row g-4 mb-4">
        <div className="col-lg-8">
          <CashflowChart series={data?.monthlyTrend || []} currency={user?.currency} />
        </div>
        <div className="col-lg-4">
          <ExpenseBreakdownChart
            categories={data?.expenseBreakdown || []}
            currency={user?.currency}
          />
        </div>
      </div>

      {/* Activity & Budgets Row */}
      <div className="row g-4">
        <div className="col-lg-7">
          <RecentTransactionsPanel
            transactions={data?.recentTransactions || []}
            currency={user?.currency}
          />
        </div>
        <div className="col-lg-5">
          <BudgetUsageSummary
            budgets={data?.budgetSummary || []}
            currency={user?.currency}
          />
        </div>
      </div>
    </>
  );
}
