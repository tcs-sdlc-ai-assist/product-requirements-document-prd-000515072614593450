import PropTypes from 'prop-types';
import clsx from 'clsx';
import { Modal } from './Modal.jsx';
import { AlertCircle } from './Icons.jsx';

const confirmVariants = {
  danger: 'bg-error text-white hover:bg-error/90',
  warning: 'bg-warning text-white hover:bg-warning/90',
};

/**
 * Confirmation dialog wrapping Modal for destructive actions.
 */
export function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm Action',
  message,
  confirmLabel = 'Delete',
  variant = 'danger',
}) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="sm">
      <div className="flex flex-col gap-4">
        {/* Icon + message */}
        <div className="flex items-start gap-3">
          <AlertCircle
            size={20}
            className={clsx(
              'mt-0.5 shrink-0',
              variant === 'danger' ? 'text-error' : 'text-warning'
            )}
          />
          <p className="text-sm text-foreground leading-relaxed">{message}</p>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors duration-150 ease-out hover:bg-surface-raised focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className={clsx(
              'rounded-md px-4 py-2 text-sm font-medium transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
              confirmVariants[variant]
            )}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  );
}

ConfirmDialog.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onConfirm: PropTypes.func.isRequired,
  title: PropTypes.string,
  message: PropTypes.string.isRequired,
  confirmLabel: PropTypes.string,
  variant: PropTypes.oneOf(['danger', 'warning']),
};
