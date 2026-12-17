import React from 'react';

export function StatCard({ label, value, meta, icon: Icon, accent = false, valueClassName = '' }) {
  return (
    <div className="ff-kpi-card">
      <div className="d-flex align-items-start justify-content-between gap-2">
        <span className="ff-kpi-label">{label}</span>
        {Icon && (
          <span className={`ff-kpi-icon ${accent ? 'is-accent' : ''}`}>
            <Icon size={18} strokeWidth={1.9} />
          </span>
        )}
      </div>
      <div className={`ff-kpi-value ff-tabular ${valueClassName}`}>{value}</div>
      {meta && <div className="ff-kpi-meta">{meta}</div>}
    </div>
  );
}
