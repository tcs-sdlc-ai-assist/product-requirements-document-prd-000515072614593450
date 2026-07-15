import PropTypes from 'prop-types';
import clsx from 'clsx';

/**
 * EmptyState — centered layout with icon, title, description, and optional action.
 * Thin-stroke icon + one line + at most one action (design-minimalist).
 */

export function EmptyState({
  icon,
  title,
  description,
  action,
  className = '',
}) {
  return (
    <div
      className={clsx(
        'flex flex-col items-center justify-center py-16 px-4 text-center',
        className
      )}
    >
      {icon && (
        <div className="mb-4 text-foreground-muted">{icon}</div>
      )}
      {title && (
        <h3 className="text-lg font-medium text-foreground mb-1">{title}</h3>
      )}
      {description && (
        <p className="text-sm text-foreground-muted max-w-sm mb-6">
          {description}
        </p>
      )}
      {action && <div>{action}</div>}
    </div>
  );
}

EmptyState.propTypes = {
  icon: PropTypes.element,
  title: PropTypes.string,
  description: PropTypes.string,
  action: PropTypes.element,
  className: PropTypes.string,
};
