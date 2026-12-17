import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';

export function NotFoundPage() {
  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center p-4" style={{ backgroundColor: 'var(--ff-bg)' }}>
      <div className="ff-card ff-card-body text-center" style={{ maxWidth: '460px', padding: '2.75rem 2rem' }}>
        <div className="ff-empty-icon mx-auto mb-3">
          <Compass size={24} />
        </div>
        <div
          className="text-uppercase mb-1"
          style={{ fontSize: '0.72rem', letterSpacing: '0.12em', color: 'var(--ff-accent-hover)', fontWeight: 700 }}
        >
          Error 404
        </div>
        <h1 className="ff-editorial-title mb-2" style={{ fontSize: '2rem' }}>
          Page not found
        </h1>
        <p className="text-muted mb-4" style={{ fontSize: '0.94rem' }}>
          The financial ledger view or route you requested does not exist or may have moved.
        </p>
        <Link to="/dashboard" className="btn btn-ff-primary">
          <ArrowLeft size={16} />
          Return to Dashboard
        </Link>
      </div>
    </div>
  );
}
