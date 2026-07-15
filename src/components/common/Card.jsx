import PropTypes from 'prop-types';
import clsx from 'clsx';

/**
 * Card — border + generous padding, NO shadow (design-minimalist).
 * Optional header and footer sections. Three padding sizes.
 */

const paddingMap = {
  sm: 'p-4',
  md: 'p-6',
  lg: 'p-8',
};

export function Card({
  children,
  className = '',
  header,
  footer,
  padding = 'md',
}) {
  return (
    <div
      className={clsx(
        'rounded-md border border-border bg-surface',
        className
      )}
    >
      {header && (
        <div className="border-b border-border px-6 py-4">
          {header}
        </div>
      )}
      <div className={clsx(paddingMap[padding])}>
        {children}
      </div>
      {footer && (
        <div className="border-t border-border px-6 py-4">
          {footer}
        </div>
      )}
    </div>
  );
}

Card.propTypes = {
  children: PropTypes.node,
  className: PropTypes.string,
  header: PropTypes.node,
  footer: PropTypes.node,
  padding: PropTypes.oneOf(['sm', 'md', 'lg']),
};
