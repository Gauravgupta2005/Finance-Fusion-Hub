import React from 'react';
import { Receipt, Calendar, PieChart } from 'lucide-react';
import { StatCard } from '../common/StatCard';
import { formatCurrency } from '../../utils/formatters';

export function ExpenseSummaryBar({ summary, currency }) {
  return (
    <div className="row g-3 mb-4">
      <div className="col-md-4">
        <StatCard
          label="Filtered Total Expenses"
          value={formatCurrency(summary?.totalAmount || 0, currency)}
          meta={`${summary?.count || 0} recorded entries`}
          icon={Receipt}
          accent
        />
      </div>
      <div className="col-md-4">
        <StatCard
          label="This Month Spending"
          value={formatCurrency(summary?.currentMonthAmount || 0, currency)}
          meta="Current calendar month"
          icon={Calendar}
          accent
        />
      </div>
      <div className="col-md-4">
        <StatCard
          label="Highest Spend Category"
          value={summary?.topCategory || '—'}
          meta={
            summary?.topCategoryAmount
              ? formatCurrency(summary.topCategoryAmount, currency)
              : 'No records yet'
          }
          icon={PieChart}
          accent
        />
      </div>
    </div>
  );
}
