import PropTypes from 'prop-types';
import clsx from 'clsx';

/**
 * Skeleton — loading placeholder with pulse animation.
 * Variants: text (rounded bar), circle, rect (rounded-md rectangle).
 */

const variantMap = {
  text: 'rounded h-4',
  circle: 'rounded-full',
  rect: 'rounded-md',
};

export function Skeleton({
  width,
  height,
  className = '',
  variant = 'text',
}) {
  return (
    <div
      className={clsx(
        'animate-pulse bg-surface-raised',
        variantMap[variant],
        className
      )}
      style={{
        width: width || '100%',
        height: height || (variant === 'text' ? '1rem' : undefined),
      }}
      aria-hidden="true"
    />
  );
}

Skeleton.propTypes = {
  width: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  height: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  className: PropTypes.string,
  variant: PropTypes.oneOf(['text', 'circle', 'rect']),
};
