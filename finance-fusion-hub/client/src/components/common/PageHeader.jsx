import React from 'react';

export function PageHeader({ eyebrow, title, subtitle, actions }) {
  return (
    <div className="ff-page-header">
      <div>
        {eyebrow && <div className="ff-page-eyebrow">{eyebrow}</div>}
        <h1 className="ff-page-title">{title}</h1>
        {subtitle && <p className="ff-page-subtitle">{subtitle}</p>}
      </div>
      {actions && <div className="d-flex flex-wrap align-items-center gap-2">{actions}</div>}
    </div>
  );
}
