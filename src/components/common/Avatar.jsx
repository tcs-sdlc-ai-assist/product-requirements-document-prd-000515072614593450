import PropTypes from 'prop-types';
import clsx from 'clsx';

const sizeMap = {
  sm: 'w-8 h-8 text-sm',
  md: 'w-10 h-10 text-base',
  lg: 'w-12 h-12 text-lg',
};

const roleMap = {
  admin: 'bg-primary-100 text-primary-700 dark:bg-primary-900 dark:text-primary-200',
  user: 'bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-200',
};

/**
 * User avatar displaying the first letter of the username.
 */
export function Avatar({ username = '', role = 'user', size = 'md', className = '' }) {
  const initial = username ? username.charAt(0).toUpperCase() : '?';

  return (
    <span
      className={clsx(
        'inline-flex items-center justify-center rounded-full font-medium select-none',
        sizeMap[size],
        roleMap[role] || roleMap.user,
        className
      )}
      aria-label={username || 'Unknown user'}
    >
      {initial}
    </span>
  );
}

Avatar.propTypes = {
  username: PropTypes.string,
  role: PropTypes.oneOf(['admin', 'user']),
  size: PropTypes.oneOf(['sm', 'md', 'lg']),
  className: PropTypes.string,
};
