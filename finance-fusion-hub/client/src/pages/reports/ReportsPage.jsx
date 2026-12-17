import React, { useState } from 'react';
import { BarChart3, RotateCcw } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { StatCard } from '../../components/common/StatCard';
import { ErrorState, LoadingState } from '../../components/common/DataState';
import { MonthlyComparisonChart } from '../../components/reports/MonthlyComparisonChart';
import { CategoryAnalysisPanel } from '../../components/reports/CategoryAnalysisPanel';
import { SavingsOverviewPanel } from '../../components/reports/SavingsOverviewPanel';
import { useAuth } from '../../context/AuthContext';
import { useFetch } from '../../hooks/useFetch';
import { reportService } from '../../services/reportService';
import { formatCurrency, formatLocalDateInput } from '../../utils/formatters';

function getDefaultDateRange() {
  const end = new Date();
  const start = new Date(end.getFullYear(), end.getMonth() - 5, 1);
  return {
    startDate: formatLocalDateInput(start),
    endDate: formatLocalDateInput(end),
  };
}

export function ReportsPage() {
  const { user } = useAuth();
  const [range, setRange] = useState(getDefaultDateRange);

  const { data, loading, error, refetch } = useFetch(
    () =>
      reportService.getOverview({
        startDate: range.startDate || undefined,
        endDate: range.endDate || undefined,
      }),
    [range.startDate, range.endDate]
  );

  const summary = data?.summary || {
    totalIncome: 0,
    totalExpense: 0,
    netSavings: 0,
    savingsRate: 0,
  };
  const monthlySeries = data?.monthlyReport || [];

  const isInvalidRange =
    Boolean(range.startDate && range.endDate && range.startDate > range.endDate);

  return (
    <>
      <PageHeader
        eyebrow="Reports & Analytics Module"
        title="Financial Reports"
        subtitle="Evaluate cashflow trends, expense concentration, and savings efficiency over time."
      />

      <div className="ff-card ff-card-body mb-4 py-3">
        <div className="row g-2 align-items-end">
          <div className="col-sm-4 col-md-3">
            <label className="form-label">From date</label>
            <input
              type="date"
              className="form-control"
              value={range.startDate}
              onChange={(e) => setRange({ ...range, startDate: e.target.value })}
            />
          </div>
          <div className="col-sm-4 col-md-3">
            <label className="form-label">To date</label>
            <input
              type="date"
              className="form-control"
              value={range.endDate}
              onChange={(e) => setRange({ ...range, endDate: e.target.value })}
            />
          </div>
          <div className="col-sm-auto">
            <button
              type="button"
              className="btn btn-ff-outline"
              onClick={() => setRange(getDefaultDateRange())}
            >
              <RotateCcw size={15} />
              <span>Last 6 months</span>
            </button>
          </div>
        </div>
        {isInvalidRange && (
          <div className="text-danger mt-2" style={{ fontSize: '0.84rem' }}>
            &ldquo;From date&rdquo; is after &ldquo;To date&rdquo;. Adjust the date range to view matching records.
          </div>
        )}
      </div>

      {loading ? (
        <div className="ff-card">
          <LoadingState message="Generating analytical report..." />
        </div>
      ) : error ? (
        <div className="ff-card">
          <ErrorState message={error} onRetry={refetch} />
        </div>
      ) : (
        <>
          <div className="row g-3 mb-4">
            <div className="col-sm-6 col-lg-3">
              <StatCard
                label="Period Income"
                value={formatCurrency(summary.totalIncome, user?.currency)}
                meta="Total inflow in range"
                icon={BarChart3}
              />
            </div>
            <div className="col-sm-6 col-lg-3">
              <StatCard
                label="Period Expenses"
                value={formatCurrency(summary.totalExpense, user?.currency)}
                meta="Total outflow in range"
                accent
              />
            </div>
            <div className="col-sm-6 col-lg-3">
              <StatCard
                label="Net Savings"
                value={formatCurrency(summary.netSavings, user?.currency)}
                meta="Income minus expenses"
              />
            </div>
            <div className="col-sm-6 col-lg-3">
              <StatCard
                label="Savings Rate"
                value={`${summary.savingsRate}%`}
                meta="Share of income retained"
              />
            </div>
          </div>

          <div className="mb-4">
            <MonthlyComparisonChart
              monthlySeries={monthlySeries}
              currency={user?.currency}
            />
          </div>

          <div className="row g-4 mb-4">
            <div className="col-lg-6">
              <CategoryAnalysisPanel
                categories={data?.categoryAnalysis || []}
                currency={user?.currency}
              />
            </div>
            <div className="col-lg-6">
              <SavingsOverviewPanel
                savingsOverview={data?.savingsOverview}
                currency={user?.currency}
              />
            </div>
          </div>

          <div className="ff-card">
            <div className="ff-card-header">
              <h6 className="mb-0 fw-semibold">Monthly Ledger Summary Table</h6>
            </div>
            {monthlySeries.length === 0 ? (
              <div className="ff-card-body ff-empty-state py-4">
                <p className="mb-0">No monthly data available for this period.</p>
              </div>
            ) : (
              <div className="ff-table-wrap">
                <table className="ff-table">
                  <thead>
                    <tr>
                      <th>Month</th>
                      <th className="text-end">Income</th>
                      <th className="text-end">Expenses</th>
                      <th className="text-end">Net Savings</th>
                      <th className="text-end">Savings Rate</th>
                    </tr>
                  </thead>
                  <tbody>
                    {monthlySeries.map((row) => {
                      const rate =
                        row.income > 0
                          ? Math.round(((row.income - row.expense) / row.income) * 100)
                          : 0;
                      return (
                        <tr key={row.key}>
                          <td className="fw-medium">{row.label}</td>
                          <td className="text-end ff-tabular" style={{ color: 'var(--ff-success)' }}>
                            {formatCurrency(row.income, user?.currency)}
                          </td>
                          <td className="text-end ff-tabular" style={{ color: 'var(--ff-accent-hover)' }}>
                            {formatCurrency(row.expense, user?.currency)}
                          </td>
                          <td className="text-end fw-semibold ff-tabular">
                            {formatCurrency(row.savings, user?.currency)}
                          </td>
                          <td className="text-end ff-tabular text-muted">{rate}%</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </>
  );
}
