import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import clsx from 'clsx';
import { useTheme } from '../../contexts/ThemeContext';
import { Avatar } from '../common/Avatar';
import { Button } from '../common/Button';
import { Sun, Moon, Menu, Logout as LogoutIcon } from '../common/Icons';

/**
 * App header bar — sticky top, bg-surface, border-b.
 * Left: app name + mobile hamburger. Right: theme toggle + user/auth links.
 */
export function Header({ user, onLogout, onToggleSidebar }) {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-border bg-surface px-4 sm:px-6">
      {/* ── Left: hamburger (mobile) + app name ── */}
      <div className="flex items-center gap-3">
        {onToggleSidebar && (
          <button
            type="button"
            onClick={onToggleSidebar}
            className="inline-flex items-center justify-center rounded-md p-2 text-foreground-muted hover:bg-surface-raised hover:text-foreground transition-colors duration-150 ease-out lg:hidden"
            aria-label="Toggle sidebar"
          >
            <Menu size={20} />
          </button>
        )}

        <Link
          to="/"
          className="text-lg font-semibold text-foreground no-underline hover:no-underline"
        >
          Blog SPA
        </Link>
      </div>

      {/* ── Right: theme toggle + user area ── */}
      <div className="flex items-center gap-2">
        {/* Theme toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          className="inline-flex items-center justify-center rounded-md p-2 text-foreground-muted hover:bg-surface-raised hover:text-foreground transition-colors duration-150 ease-out"
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
        </button>

        {user ? (
          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 sm:flex">
              <Avatar username={user.username} role={user.role} size="sm" />
              <span className="text-sm font-medium text-foreground">
                {user.username}
              </span>
            </div>

            <Button
              variant="ghost"
              size="sm"
              onClick={onLogout}
              aria-label="Log out"
              className="text-foreground-muted hover:text-foreground"
            >
              <LogoutIcon size={20} />
              <span className="hidden sm:inline">Logout</span>
            </Button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Link
              to="/login"
              className="rounded-md px-3 py-1.5 text-sm font-medium text-foreground no-underline hover:bg-surface-raised hover:no-underline transition-colors duration-150 ease-out"
            >
              Login
            </Link>
            <Link
              to="/register"
              className="rounded-md bg-primary-600 px-3 py-1.5 text-sm font-medium text-white no-underline hover:bg-primary-700 hover:no-underline transition-colors duration-150 ease-out"
            >
              Register
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}

Header.propTypes = {
  user: PropTypes.shape({
    username: PropTypes.string.isRequired,
    role: PropTypes.string.isRequired,
    avatar: PropTypes.string,
  }),
  onLogout: PropTypes.func,
  onToggleSidebar: PropTypes.func,
};
