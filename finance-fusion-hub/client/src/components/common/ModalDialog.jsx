import React, { useEffect } from 'react';
import { X } from 'lucide-react';

export function ModalDialog({ isOpen, title, subtitle, onClose, children, footer, maxWidth = '520px' }) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="ff-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ff-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="ff-modal-dialog" style={{ maxWidth }}>
        <div className="ff-modal-header">
          <div>
            <h5 id="ff-modal-title" className="mb-0 fw-semibold">
              {title}
            </h5>
            {subtitle && (
              <div className="text-muted" style={{ fontSize: '0.82rem' }}>
                {subtitle}
              </div>
            )}
          </div>
          <button
            type="button"
            className="btn btn-ff-ghost btn-sm p-1"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <div className="ff-modal-body">{children}</div>

        {footer && <div className="ff-modal-footer">{footer}</div>}
      </div>
    </div>
  );
}
