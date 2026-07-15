import PropTypes from 'prop-types';
import clsx from 'clsx';

/**
 * StatusBadge — small tonal badge with low-saturation semantic colors.
 * Variants: success, warning, error, info, neutral.
 */

const variantMap = {
  success: 'bg-success-background text-success-foreground',
  warning: 'bg-warning-background text-warning-foreground',
  error: 'bg-error-background text-error-foreground',
  info: 'bg-info-background text-info-foreground',
  neutral: 'bg-surface-raised text-foreground-muted',
};

export function StatusBadge({ variant = 'neutral', children, className = '' }) {
  return (
    <span
      className={clsx(
        'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium',
        variantMap[variant],
        className
      )}
      role="status"
    >
      {children}
    </span>
  );
}

StatusBadge.propTypes = {
  variant: PropTypes.oneOf(['success', 'warning', 'error', 'info', 'neutral']),
  children: PropTypes.node.isRequired,
  className: PropTypes.string,
};
