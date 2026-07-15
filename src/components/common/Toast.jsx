import PropTypes from 'prop-types';
import { CheckCircle, XCircle, AlertCircle, Info, X } from './Icons';

/**
 * Variant style lookup — border-left accent, tinted background, matching
 * foreground, and the appropriate status icon.
 */
const variantConfig = {
  success: {
    className: 'border-l-4 border-success bg-success-background text-success-foreground',
    Icon: CheckCircle,
  },
  error: {
    className: 'border-l-4 border-error bg-error-background text-error-foreground',
    Icon: XCircle,
  },
  warning: {
    className: 'border-l-4 border-warning bg-warning-background text-warning-foreground',
    Icon: AlertCircle,
  },
  info: {
    className: 'border-l-4 border-info bg-info-background text-info-foreground',
    Icon: Info,
  },
};

/**
 * Toast — individual toast notification.
 *
 * Renders a status-coloured bar with an icon, message, and dismiss button.
 * Subtle slide-in animation with reduced-motion support.
 */
export function Toast({ id, variant = 'info', message, onDismiss }) {
  const config = variantConfig[variant] || variantConfig.info;
  const { className: variantClass, Icon } = config;

  return (
    <div
      role="status"
      className={`${variantClass} flex items-start gap-3 rounded px-4 py-3 shadow-sm
        animate-toast-in motion-reduce:animate-none`}
    >
      <Icon size={20} className="mt-0.5 shrink-0" />

      <p className="flex-1 text-sm leading-snug">{message}</p>

      <button
        type="button"
        onClick={() => onDismiss(id)}
        className="shrink-0 rounded p-0.5 transition-colors duration-150 ease-out
          hover:bg-foreground/10 focus-visible:outline-none focus-visible:ring-2
          focus-visible:ring-ring focus-visible:ring-offset-1"
        aria-label="Dismiss notification"
      >
        <X size={16} />
      </button>
    </div>
  );
}

Toast.propTypes = {
  id: PropTypes.number.isRequired,
  variant: PropTypes.oneOf(['success', 'error', 'warning', 'info']),
  message: PropTypes.string.isRequired,
  onDismiss: PropTypes.func.isRequired,
};
