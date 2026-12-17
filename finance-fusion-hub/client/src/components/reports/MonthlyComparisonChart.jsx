import React from 'react';
import { Line } from 'react-chartjs-2';
import '../../utils/chartSetup';
import { formatCurrency } from '../../utils/formatters';

export function MonthlyComparisonChart({ monthlySeries = [], currency = 'INR' }) {
  const hasData = monthlySeries.some((m) => m.income > 0 || m.expense > 0);

  const data = {
    labels: monthlySeries.map((m) => m.label),
    datasets: [
      {
        label: 'Income',
        data: monthlySeries.map((m) => m.income),
        borderColor: '#173F35',
        backgroundColor: 'rgba(23, 63, 53, 0.08)',
        tension: 0.25,
        fill: true,
        pointRadius: 3,
      },
      {
        label: 'Expenses',
        data: monthlySeries.map((m) => m.expense),
        borderColor: '#E47B50',
        backgroundColor: 'rgba(228, 123, 80, 0.08)',
        tension: 0.25,
        fill: true,
        pointRadius: 3,
      },
      {
        label: 'Net Savings',
        data: monthlySeries.map((m) => m.savings),
        borderColor: '#4F7D6B',
        borderDash: [5, 4],
        tension: 0.25,
        fill: false,
        pointRadius: 3,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        align: 'end',
        labels: {
          usePointStyle: true,
          boxWidth: 8,
          color: '#252A27',
          font: { family: 'Plus Jakarta Sans', size: 12, weight: '600' },
        },
      },
      tooltip: {
        backgroundColor: '#173F35',
        padding: 10,
        callbacks: {
          label: (ctx) => `${ctx.dataset.label}: ${formatCurrency(ctx.parsed.y, currency)}`,
        },
      },
    },
    scales: {
      x: { grid: { display: false }, ticks: { color: '#5c635f' } },
      y: {
        grid: { color: '#ebe7dc' },
        border: { display: false },
        ticks: {
          color: '#5c635f',
          callback: (v) => formatCurrency(v, currency),
        },
      },
    },
  };

  return (
    <div className="ff-card h-100">
      <div className="ff-card-header">
        <div>
          <h6 className="mb-0 fw-semibold">Monthly Income, Expense &amp; Savings Trend</h6>
          <small className="text-muted">Chronological performance across selected period</small>
        </div>
      </div>
      <div className="ff-card-body">
        {!hasData ? (
          <div className="ff-empty-state py-5">
            <p className="mb-0">No transactions recorded in the selected date window.</p>
          </div>
        ) : (
          <div style={{ height: '300px' }}>
            <Line data={data} options={options} />
          </div>
        )}
      </div>
    </div>
  );
}
