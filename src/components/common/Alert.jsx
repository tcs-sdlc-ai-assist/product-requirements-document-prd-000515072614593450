import PropTypes from 'prop-types';
import clsx from 'clsx';
import { CheckCircle, AlertCircle, Info, XCircle, X } from './Icons';

/**
 * Alert — status message with quiet semantic colors (design-minimalist).
 * Variants: success, warning, error, info. Optional dismiss button.
 */

const variantMap = {
  success: {
    container: 'bg-success-background text-success-foreground border-success/20',
    icon: CheckCircle,
    role: 'status',
  },
  warning: {
    container: 'bg-warning-background text-warning-foreground border-warning/20',
    icon: AlertCircle,
    role: 'alert',
  },
  error: {
    container: 'bg-error-background text-error-foreground border-error/20',
    icon: XCircle,
    role: 'alert',
  },
  info: {
    container: 'bg-info-background text-info-foreground border-info/20',
    icon: Info,
    role: 'status',
  },
};

export function Alert({
  variant = 'info',
  children,
  onDismiss,
  className = '',
}) {
  const config = variantMap[variant];
  const IconComponent = config.icon;

  return (
    <div
      role={config.role}
      className={clsx(
        'flex items-start gap-3 rounded-md border px-4 py-3 text-sm',
        config.container,
        className
      )}
    >
      <IconComponent size={20} className="mt-0.5 shrink-0" />
      <div className="flex-1">{children}</div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className="shrink-0 rounded p-0.5 transition-colors duration-150 ease-out hover:bg-surface-raised/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label="Dismiss"
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
}

Alert.propTypes = {
  variant: PropTypes.oneOf(['success', 'warning', 'error', 'info']),
  children: PropTypes.node.isRequired,
  onDismiss: PropTypes.func,
  className: PropTypes.string,
};
