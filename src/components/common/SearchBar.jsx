import { useState, useEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import clsx from 'clsx';
import { Search, X } from './Icons.jsx';

/**
 * Debounced search input with search icon and clear button.
 */
export function SearchBar({
  value = '',
  onChange,
  placeholder = 'Search…',
  debounceMs = 300,
  className = '',
}) {
  const [internal, setInternal] = useState(value);
  const isFirstRender = useRef(true);

  /* Sync external value changes */
  useEffect(() => {
    setInternal(value);
  }, [value]);

  /* Debounce internal → external */
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    const timer = setTimeout(() => {
      onChange(internal);
    }, debounceMs);

    return () => clearTimeout(timer);
  }, [internal, debounceMs, onChange]);

  const handleClear = () => {
    setInternal('');
    onChange('');
  };

  return (
    <div className={clsx('relative', className)}>
      <Search
        size={16}
        className="absolute left-3 top-1/2 -translate-y-1/2 text-foreground-muted"
      />
      <input
        type="text"
        value={internal}
        onChange={(e) => setInternal(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-md border border-border bg-surface py-2 pl-9 pr-9 text-sm text-foreground placeholder:text-foreground-muted transition-colors duration-150 ease-out focus:outline-none focus:ring-2 focus:ring-ring"
        aria-label={placeholder}
      />
      {internal && (
        <button
          type="button"
          onClick={handleClear}
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-foreground-muted transition-colors duration-150 ease-out hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label="Clear search"
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
}

SearchBar.propTypes = {
  value: PropTypes.string,
  onChange: PropTypes.func.isRequired,
  placeholder: PropTypes.string,
  debounceMs: PropTypes.number,
  className: PropTypes.string,
};
