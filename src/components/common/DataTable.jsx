import { useState, useMemo, useCallback } from 'react';
import PropTypes from 'prop-types';
import clsx from 'clsx';
import { SearchBar } from './SearchBar.jsx';
import { Pagination } from './Pagination.jsx';
import { ChevronUp, ChevronDown, AlertCircle, Search as SearchIcon } from './Icons.jsx';

/**
 * Full-featured data table with per-column sorting, debounced search,
 * pagination, loading skeletons, and three distinct empty states.
 */
export function DataTable({
  columns = [],
  data = [],
  loading = false,
  error = null,
  onRetry,
  searchable = false,
  searchPlaceholder = 'Search…',
  actions,
  emptyMessage = 'No data available',
  emptyIcon: EmptyIcon,
  pageSize: initialPageSize = 10,
}) {
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState(null);
  const [sortDir, setSortDir] = useState('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);

  /* ---- Sorting ---- */
  const handleSort = useCallback(
    (key) => {
      if (sortKey === key) {
        setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
      } else {
        setSortKey(key);
        setSortDir('asc');
      }
      setCurrentPage(1);
    },
    [sortKey]
  );

  /* ---- Filtering ---- */
  const filtered = useMemo(() => {
    if (!search) return data;
    const term = search.toLowerCase();
    return data.filter((row) =>
      columns.some((col) => {
        const val = row[col.key];
        return typeof val === 'string' && val.toLowerCase().includes(term);
      })
    );
  }, [data, search, columns]);

  /* ---- Sorted data ---- */
  const sorted = useMemo(() => {
    if (!sortKey) return filtered;
    return [...filtered].sort((a, b) => {
      const aVal = a[sortKey];
      const bVal = b[sortKey];
      if (aVal == null) return 1;
      if (bVal == null) return -1;
      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return sortDir === 'asc' ? aVal - bVal : bVal - aVal;
      }
      const cmp = String(aVal).localeCompare(String(bVal));
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [filtered, sortKey, sortDir]);

  /* ---- Pagination ---- */
  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const endIdx = Math.min(startIdx + pageSize, sorted.length);
  const pageData = sorted.slice(startIdx, endIdx);

  const handleSearchChange = useCallback((val) => {
    setSearch(val);
    setCurrentPage(1);
  }, []);

  const handlePageSizeChange = useCallback((e) => {
    setPageSize(Number(e.target.value));
    setCurrentPage(1);
  }, []);

  /* ---- Skeleton rows ---- */
  const renderSkeletonRows = () =>
    Array.from({ length: pageSize }, (_, i) => (
      <tr key={`skeleton-${i}`} className="border-b border-border last:border-b-0">
        {columns.map((col) => (
          <td key={col.key} className="px-4 py-3">
            <div className="h-4 w-3/4 animate-pulse rounded bg-neutral-200 dark:bg-neutral-700" />
          </td>
        ))}
        {actions && (
          <td className="px-4 py-3">
            <div className="h-4 w-16 animate-pulse rounded bg-neutral-200 dark:bg-neutral-700" />
          </td>
        )}
      </tr>
    ));

  /* ---- Empty states ---- */
  const renderEmptyState = () => {
    const colSpan = columns.length + (actions ? 1 : 0);

    /* Error with retry */
    if (error) {
      return (
        <tr>
          <td colSpan={colSpan} className="px-4 py-12 text-center">
            <div className="flex flex-col items-center gap-3">
              <AlertCircle size={24} className="text-error" />
              <p className="text-sm text-foreground">{typeof error === 'string' ? error : 'Something went wrong'}</p>
              {onRetry && (
                <button
                  type="button"
                  onClick={onRetry}
                  className="rounded-md bg-primary-600 px-4 py-2 text-sm font-medium text-white transition-colors duration-150 ease-out hover:bg-primary-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  Retry
                </button>
              )}
            </div>
          </td>
        </tr>
      );
    }

    /* Filtered empty */
    if (search && filtered.length === 0) {
      return (
        <tr>
          <td colSpan={colSpan} className="px-4 py-12 text-center">
            <div className="flex flex-col items-center gap-2">
              <SearchIcon size={24} className="text-foreground-muted" />
              <p className="text-sm text-foreground-muted">No results match your search</p>
            </div>
          </td>
        </tr>
      );
    }

    /* No data */
    return (
      <tr>
        <td colSpan={colSpan} className="px-4 py-12 text-center">
          <div className="flex flex-col items-center gap-2">
            {EmptyIcon && <EmptyIcon size={24} className="text-foreground-muted" />}
            <p className="text-sm text-foreground-muted">{emptyMessage}</p>
          </div>
        </td>
      </tr>
    );
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Toolbar: search + page-size */}
      {(searchable || pageSize) && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          {searchable && (
            <SearchBar
              value={search}
              onChange={handleSearchChange}
              placeholder={searchPlaceholder}
              className="w-full sm:max-w-xs"
            />
          )}
          <div className="flex items-center gap-2 text-sm text-foreground-muted">
            <label htmlFor="dt-page-size" className="whitespace-nowrap">
              Rows per page:
            </label>
            <select
              id="dt-page-size"
              value={pageSize}
              onChange={handlePageSizeChange}
              className="rounded-md border border-border bg-surface px-2 py-1 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            >
              {[5, 10, 25].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* Table wrapper — horizontal scroll on small screens */}
      <div className="overflow-x-auto rounded-md border border-border">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border bg-surface">
              {columns.map((col) => {
                const isSorted = sortKey === col.key;
                return (
                  <th
                    key={col.key}
                    scope="col"
                    aria-sort={
                      isSorted ? (sortDir === 'asc' ? 'ascending' : 'descending') : undefined
                    }
                    className={clsx(
                      'px-4 py-3 text-xs font-medium uppercase tracking-wider text-foreground-muted',
                      col.sortable && 'cursor-pointer select-none'
                    )}
                    onClick={col.sortable ? () => handleSort(col.key) : undefined}
                  >
                    <span className="inline-flex items-center gap-1">
                      {col.label}
                      {col.sortable && isSorted && (
                        sortDir === 'asc' ? (
                          <ChevronUp size={14} className="text-foreground" />
                        ) : (
                          <ChevronDown size={14} className="text-foreground" />
                        )
                      )}
                    </span>
                  </th>
                );
              })}
              {actions && (
                <th scope="col" className="px-4 py-3 text-xs font-medium uppercase tracking-wider text-foreground-muted">
                  Actions
                </th>
              )}
            </tr>
          </thead>

          <tbody className="divide-y divide-border">
            {loading
              ? renderSkeletonRows()
              : pageData.length > 0
                ? pageData.map((row, rowIdx) => (
                    <tr
                      key={row.id ?? rowIdx}
                      className="transition-colors duration-150 ease-out hover:bg-surface-raised"
                    >
                      {columns.map((col) => (
                        <td
                          key={col.key}
                          className={clsx(
                            'whitespace-nowrap px-4 py-3 text-foreground',
                            typeof row[col.key] === 'number' && 'font-mono tabular-nums'
                          )}
                        >
                          {col.render ? col.render(row[col.key], row) : row[col.key]}
                        </td>
                      ))}
                      {actions && (
                        <td className="whitespace-nowrap px-4 py-3">
                          {actions(row)}
                        </td>
                      )}
                    </tr>
                  ))
                : renderEmptyState()}
          </tbody>
        </table>
      </div>

      {/* Footer: showing X-Y of N + pagination */}
      {!loading && sorted.length > 0 && (
        <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
          <p className="text-sm text-foreground-muted tabular-nums">
            Showing {startIdx + 1}–{endIdx} of {sorted.length}
          </p>
          <Pagination
            currentPage={safePage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </div>
      )}
    </div>
  );
}

DataTable.propTypes = {
  columns: PropTypes.arrayOf(
    PropTypes.shape({
      key: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
      sortable: PropTypes.bool,
      render: PropTypes.func,
    })
  ).isRequired,
  data: PropTypes.array.isRequired,
  loading: PropTypes.bool,
  error: PropTypes.oneOfType([PropTypes.string, PropTypes.object]),
  onRetry: PropTypes.func,
  searchable: PropTypes.bool,
  searchPlaceholder: PropTypes.string,
  actions: PropTypes.func,
  emptyMessage: PropTypes.string,
  emptyIcon: PropTypes.elementType,
  pageSize: PropTypes.number,
};
