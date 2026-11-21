import { CheckCircle, XCircle } from 'lucide-react';

/**
 * Modal – generic confirm/alert dialog.
 * Props: open, title, message, confirmText, cancelText,
 *        onConfirm, onClose, variant ('danger'|'primary'|'success')
 */
const ConfirmModal = ({
  open,
  title = 'Confirm Action',
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  onConfirm,
  onClose,
  variant = 'primary',
  children,
}) => {
  if (!open) return null;

  const btnClass =
    variant === 'danger'
      ? 'btn btn-danger'
      : variant === 'success'
      ? 'btn btn-success'
      : 'btn btn-primary';

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal animate-slide-up" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>{title}</h3>
          {message && <p style={{ color: 'var(--text-secondary)', fontSize: '.95rem' }}>{message}</p>}
          {children}
          <div style={{ display: 'flex', gap: '.75rem', justifyContent: 'flex-end', marginTop: '.5rem' }}>
            {onClose && (
              <button className="btn btn-ghost" onClick={onClose}>
                {cancelText}
              </button>
            )}
            {onConfirm && (
              <button className={btnClass} onClick={onConfirm}>
                {confirmText}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;
