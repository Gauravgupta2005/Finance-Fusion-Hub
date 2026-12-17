import React from 'react';
import { Doughnut } from 'react-chartjs-2';
import { EDITORIAL_PALETTE } from '../../utils/chartSetup';
import { formatCurrency } from '../../utils/formatters';

export function ExpenseBreakdownChart({ categories = [], currency = 'INR' }) {
  const total = categories.reduce((sum, item) => sum + item.total, 0);

  const data = {
    labels: categories.map((item) => item.category),
    datasets: [
      {
        data: categories.map((item) => item.total),
        backgroundColor: categories.map(
          (_, idx) => EDITORIAL_PALETTE[idx % EDITORIAL_PALETTE.length]
        ),
        borderColor: '#FFFFFF',
        borderWidth: 2,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '66%',
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#173F35',
        padding: 10,
        callbacks: {
          label: (ctx) => `${ctx.label}: ${formatCurrency(ctx.parsed, currency)}`,
        },
      },
    },
  };

  return (
    <div className="ff-card h-100">
      <div className="ff-card-header">
        <div>
          <h6 className="mb-0 fw-semibold">Expense Category Breakdown</h6>
          <small className="text-muted">Current month spending distribution</small>
        </div>
      </div>
      <div className="ff-card-body">
        {categories.length === 0 || total === 0 ? (
          <div className="ff-empty-state py-5">
            <p className="mb-0">No categorized expenses recorded for this month yet.</p>
          </div>
        ) : (
          <>
            <div style={{ height: '190px' }} className="mb-3">
              <Doughnut data={data} options={options} />
            </div>
            <div className="d-flex flex-column gap-2">
              {categories.slice(0, 6).map((item, idx) => {
                const share = total > 0 ? Math.round((item.total / total) * 100) : 0;
                return (
                  <div
                    key={item.category}
                    className="d-flex align-items-center justify-content-between"
                    style={{ fontSize: '0.84rem' }}
                  >
                    <div className="d-flex align-items-center gap-2">
                      <span
                        style={{
                          width: '10px',
                          height: '10px',
                          borderRadius: '3px',
                          backgroundColor:
                            EDITORIAL_PALETTE[idx % EDITORIAL_PALETTE.length],
                        }}
                      />
                      <span>{item.category}</span>
                    </div>
                    <div className="ff-tabular">
                      <strong>{formatCurrency(item.total, currency)}</strong>
                      <span className="text-muted ms-2">({share}%)</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
