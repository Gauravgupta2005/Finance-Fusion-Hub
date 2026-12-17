import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { ModalDialog } from './ModalDialog';

export function ConfirmModal({
  isOpen,
  title = 'Confirm deletion',
  message = 'This action cannot be undone.',
  confirmLabel = 'Delete',
  isSubmitting = false,
  onConfirm,
  onClose,
}) {
  return (
    <ModalDialog
      isOpen={isOpen}
      title={title}
      onClose={onClose}
      maxWidth="440px"
      footer={
        <>
          <button type="button" className="btn btn-ff-outline" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={onConfirm}
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Processing...' : confirmLabel}
          </button>
        </>
      }
    >
      <div className="d-flex align-items-start gap-3">
        <span
          className="ff-kpi-icon flex-shrink-0"
          style={{ backgroundColor: 'var(--ff-danger-bg)', color: 'var(--ff-danger)' }}
        >
          <AlertTriangle size={18} />
        </span>
        <p className="mb-0" style={{ fontSize: '0.94rem', color: 'var(--ff-text)' }}>
          {message}
        </p>
      </div>
    </ModalDialog>
  );
}
