import { useState, useCallback } from 'react';
import PropTypes from 'prop-types';
import { useLocation } from 'react-router-dom';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import { Footer } from './Footer';

/**
 * DashboardLayout — authenticated page shell.
 * Header + collapsible Sidebar + main content + Footer.
 * Sidebar defaults closed on mobile, visible on desktop (lg+).
 */
export function DashboardLayout({ user, onLogout, children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  const handleToggleSidebar = useCallback(() => {
    setSidebarOpen((prev) => !prev);
  }, []);

  const handleCloseSidebar = useCallback(() => {
    setSidebarOpen(false);
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header
        user={user}
        onLogout={onLogout}
        onToggleSidebar={handleToggleSidebar}
      />

      <Sidebar
        user={user}
        isOpen={sidebarOpen}
        onClose={handleCloseSidebar}
        currentPath={location.pathname}
      />

      <main className="flex-1 ml-0 lg:ml-64">
        <div className="mx-auto max-w-[1100px] p-6">
          {children}
        </div>
      </main>

      <div className="ml-0 lg:ml-64">
        <Footer />
      </div>
    </div>
  );
}

DashboardLayout.propTypes = {
  user: PropTypes.shape({
    username: PropTypes.string.isRequired,
    role: PropTypes.string.isRequired,
    avatar: PropTypes.string,
  }).isRequired,
  onLogout: PropTypes.func.isRequired,
  children: PropTypes.node,
};
