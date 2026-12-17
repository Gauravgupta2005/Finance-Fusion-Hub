import React from 'react';
import { AlertCircle, Inbox } from 'lucide-react';

export function LoadingState({ message = 'Loading financial records...' }) {
  return (
    <div className="ff-empty-state">
      <div className="spinner-border text-success mb-3" role="status" style={{ width: '2rem', height: '2rem' }}>
        <span className="visually-hidden">Loading</span>
      </div>
      <div className="fw-medium" style={{ color: 'var(--ff-text)' }}>
        {message}
      </div>
    </div>
  );
}

export function ErrorState({ message = 'Unable to load records right now.', onRetry }) {
  return (
    <div className="ff-empty-state">
      <div
        className="ff-empty-icon"
        style={{ backgroundColor: 'var(--ff-danger-bg)', color: 'var(--ff-danger)' }}
      >
        <AlertCircle size={22} />
      </div>
      <h6 className="fw-semibold mb-1">Something went wrong</h6>
      <p className="mb-3 mx-auto" style={{ maxWidth: '380px', fontSize: '0.9rem' }}>
        {message}
      </p>
      {onRetry && (
        <button type="button" className="btn btn-ff-outline btn-sm" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}

export function EmptyState({ icon: Icon = Inbox, title, description, action }) {
  return (
    <div className="ff-empty-state">
      <div className="ff-empty-icon">
        <Icon size={22} />
      </div>
      <h6 className="fw-semibold mb-1">{title}</h6>
      {description && (
        <p className="mb-3 mx-auto" style={{ maxWidth: '400px', fontSize: '0.9rem' }}>
          {description}
        </p>
      )}
      {action}
    </div>
  );
}
