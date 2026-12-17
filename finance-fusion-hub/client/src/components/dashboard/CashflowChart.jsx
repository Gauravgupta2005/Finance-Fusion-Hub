import React from 'react';
import { Bar } from 'react-chartjs-2';
import '../../utils/chartSetup';
import { formatCurrency } from '../../utils/formatters';

export function CashflowChart({ series = [], currency = 'INR' }) {
  const hasData = series.some((item) => item.income > 0 || item.expense > 0);

  const data = {
    labels: series.map((item) => item.label),
    datasets: [
      {
        label: 'Income',
        data: series.map((item) => item.income),
        backgroundColor: '#173F35',
        borderRadius: 5,
        barPercentage: 0.65,
        categoryPercentage: 0.72,
      },
      {
        label: 'Expenses',
        data: series.map((item) => item.expense),
        backgroundColor: '#E47B50',
        borderRadius: 5,
        barPercentage: 0.65,
        categoryPercentage: 0.72,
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
          pointStyle: 'rectRounded',
          boxWidth: 10,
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
      x: {
        grid: { display: false },
        ticks: { color: '#5c635f', font: { family: 'Plus Jakarta Sans', size: 12 } },
      },
      y: {
        beginAtZero: true,
        grid: { color: '#ebe7dc' },
        border: { display: false },
        ticks: {
          color: '#5c635f',
          font: { family: 'Plus Jakarta Sans', size: 11 },
          callback: (val) => formatCurrency(val, currency),
        },
      },
    },
  };

  return (
    <div className="ff-card h-100">
      <div className="ff-card-header">
        <div>
          <h6 className="mb-0 fw-semibold">Income vs. Expense Flow</h6>
          <small className="text-muted">Monthly comparison across recent periods</small>
        </div>
      </div>
      <div className="ff-card-body">
        {!hasData ? (
          <div className="ff-empty-state py-5">
            <p className="mb-0">Record income and expenses to visualize your monthly cashflow.</p>
          </div>
        ) : (
          <div style={{ height: '290px' }}>
            <Bar data={data} options={options} />
          </div>
        )}
      </div>
    </div>
  );
}
