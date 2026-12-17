import React from 'react';
import { TrendingUp, Layers, Calendar } from 'lucide-react';
import { StatCard } from '../common/StatCard';
import { formatCurrency } from '../../utils/formatters';

export function IncomeSummaryBar({ summary, currency }) {
  return (
    <div className="row g-3 mb-4">
      <div className="col-md-4">
        <StatCard
          label="Filtered Total Income"
          value={formatCurrency(summary?.totalAmount || 0, currency)}
          meta={`${summary?.count || 0} recorded entries`}
          icon={TrendingUp}
        />
      </div>
      <div className="col-md-4">
        <StatCard
          label="This Month Income"
          value={formatCurrency(summary?.currentMonthAmount || 0, currency)}
          meta="Current calendar month"
          icon={Calendar}
        />
      </div>
      <div className="col-md-4">
        <StatCard
          label="Top Income Category"
          value={summary?.topCategory || '—'}
          meta={
            summary?.topCategoryAmount
              ? formatCurrency(summary.topCategoryAmount, currency)
              : 'No records yet'
          }
          icon={Layers}
        />
      </div>
    </div>
  );
}
