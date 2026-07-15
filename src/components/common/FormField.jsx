import PropTypes from 'prop-types';
import clsx from 'clsx';

/**
 * FormField — label + input/textarea/select with full error and accessibility support.
 * Label bound via htmlFor/id. aria-required, aria-invalid, aria-describedby for errors.
 */

const baseInputClasses =
  'w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground placeholder:text-foreground-muted transition-colors duration-150 ease-out outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background focus:border-ring';

const errorInputClasses =
  'border-error focus:ring-error';

export function FormField({
  label,
  id,
  type = 'text',
  error,
  required = false,
  placeholder,
  value,
  onChange,
  options = [],
  rows = 4,
  disabled = false,
  className = '',
}) {
  const errorId = `${id}-error`;
  const hasError = Boolean(error);

  const sharedProps = {
    id,
    name: id,
    disabled,
    placeholder,
    value,
    onChange,
    'aria-required': required || undefined,
    'aria-invalid': hasError || undefined,
    'aria-describedby': hasError ? errorId : undefined,
    className: clsx(
      baseInputClasses,
      hasError && errorInputClasses,
      disabled && 'opacity-50 cursor-not-allowed'
    ),
  };

  const renderControl = () => {
    if (type === 'textarea') {
      return <textarea {...sharedProps} rows={rows} />;
    }

    if (type === 'select') {
      return (
        <select {...sharedProps}>
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((opt) => {
            const optValue = typeof opt === 'string' ? opt : opt.value;
            const optLabel = typeof opt === 'string' ? opt : opt.label;
            return (
              <option key={optValue} value={optValue}>
                {optLabel}
              </option>
            );
          })}
        </select>
      );
    }

    return <input {...sharedProps} type={type} />;
  };

  return (
    <div className={clsx('flex flex-col gap-1.5', className)}>
      {label && (
        <label
          htmlFor={id}
          className="text-sm font-medium text-foreground"
        >
          {label}
          {required && (
            <span className="ml-0.5 text-error" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      {renderControl()}
      {hasError && (
        <p
          id={errorId}
          role="alert"
          className="text-xs text-error-foreground"
        >
          {error}
        </p>
      )}
    </div>
  );
}

FormField.propTypes = {
  label: PropTypes.string,
  id: PropTypes.string.isRequired,
  type: PropTypes.oneOf(['text', 'email', 'password', 'textarea', 'select']),
  error: PropTypes.string,
  required: PropTypes.bool,
  placeholder: PropTypes.string,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  onChange: PropTypes.func,
  options: PropTypes.arrayOf(
    PropTypes.oneOfType([
      PropTypes.string,
      PropTypes.shape({
        value: PropTypes.string.isRequired,
        label: PropTypes.string.isRequired,
      }),
    ])
  ),
  rows: PropTypes.number,
  disabled: PropTypes.bool,
  className: PropTypes.string,
};
