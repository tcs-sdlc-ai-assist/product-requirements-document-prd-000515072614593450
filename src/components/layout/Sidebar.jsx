import { useEffect, useCallback } from 'react';
import PropTypes from 'prop-types';
import { Link, useLocation } from 'react-router-dom';
import clsx from 'clsx';
import { Dashboard, FileText, Plus, Users, X } from '../common/Icons';

/**
 * Navigation sidebar.
 * Desktop (lg+): fixed left, 256px wide, below header.
 * Mobile (<lg): off-canvas drawer with overlay, slides from left. ESC / overlay click to close.
 */

const navItems = [
  { label: 'Dashboard', to: '/dashboard', icon: Dashboard, roles: ['admin', 'user'] },
  { label: 'Posts', to: '/posts', icon: FileText, roles: ['admin', 'user'], adminLabel: 'All Posts', userLabel: 'My Posts' },
  { label: 'Create Post', to: '/posts/new', icon: Plus, roles: ['admin', 'user'] },
  { label: 'Manage Users', to: '/users', icon: Users, roles: ['admin'] },
];

export function Sidebar({ user, isOpen, onClose, currentPath }) {
  const location = useLocation();
  const activePath = currentPath || location.pathname;

  /* Close on ESC */
  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    },
    [onClose]
  );

  useEffect(() => {
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }
  }, [isOpen, handleKeyDown]);

  /* Close sidebar on route change (mobile) */
  useEffect(() => {
    onClose();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);

  const role = user?.role || 'user';

  const filteredItems = navItems.filter((item) => item.roles.includes(role));

  const navContent = (
    <nav className="flex flex-col gap-1 px-3 py-4" aria-label="Main navigation">
      {filteredItems.map((item) => {
        const Icon = item.icon;
        const isActive = activePath === item.to || activePath.startsWith(item.to + '/');
        let label = item.label;
        if (item.adminLabel && role === 'admin') label = item.adminLabel;
        if (item.userLabel && role === 'user') label = item.userLabel;

        return (
          <Link
            key={item.to}
            to={item.to}
            className={clsx(
              'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium no-underline transition-colors duration-150 ease-out',
              isActive
                ? 'bg-surface-raised text-foreground'
                : 'text-foreground-muted hover:bg-surface-raised hover:text-foreground'
            )}
            aria-current={isActive ? 'page' : undefined}
          >
            <Icon size={20} />
            {label}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <>
      {/* ── Mobile overlay ── */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* ── Sidebar panel ── */}
      <aside
        className={clsx(
          'fixed top-16 bottom-0 left-0 z-50 w-64 border-r border-border bg-surface transition-transform duration-150 ease-out',
          'lg:z-30 lg:translate-x-0',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
        aria-label="Sidebar navigation"
      >
        {/* Mobile close button */}
        <div className="flex items-center justify-end px-3 pt-3 lg:hidden">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center rounded-md p-2 text-foreground-muted hover:bg-surface-raised hover:text-foreground transition-colors duration-150 ease-out"
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        {navContent}
      </aside>
    </>
  );
}

Sidebar.propTypes = {
  user: PropTypes.shape({
    username: PropTypes.string.isRequired,
    role: PropTypes.oneOf(['admin', 'user']).isRequired,
  }),
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  currentPath: PropTypes.string,
};
