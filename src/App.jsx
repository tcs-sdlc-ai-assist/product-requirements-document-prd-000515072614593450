import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './contexts/ThemeContext';
import { ToastProvider } from './contexts/ToastContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ProtectedRoute } from './components/ProtectedRoute';
import { getSession, logout } from './services/sessionManager';
import { initializeData } from './services/seedData';

/* Pages */
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { AdminDashboard } from './pages/AdminDashboard';
import { UserDashboard } from './pages/UserDashboard';
import { PostListPage } from './pages/PostListPage';
import { CreatePostPage } from './pages/CreatePostPage';
import { ViewPostPage } from './pages/ViewPostPage';
import { EditPostPage } from './pages/EditPostPage';
import { UserManagementPage } from './pages/UserManagementPage';
import { NotFoundPage } from './pages/NotFoundPage';

/**
 * App — root component and central integration point.
 *
 * Manages user session state, seeds default data on mount,
 * and defines all application routes.
 */
export function App() {
  const [user, setUser] = useState(() => getSession());

  /* Seed default data (users + posts) on first mount */
  useEffect(() => {
    initializeData();
  }, []);

  /**
   * Called by LoginPage on successful authentication.
   * @param {object} sessionData — { username, role, avatar }
   */
  function handleLogin(sessionData) {
    setUser(sessionData);
  }

  /**
   * Clears the session and resets user state.
   */
  function handleLogout() {
    logout();
    setUser(null);
  }

  /**
   * Called by RegisterPage on successful registration.
   * RegisterPage handles its own navigation to /login,
   * so this is intentionally a no-op.
   */
  function handleRegister() {
    /* RegisterPage navigates to /login on its own */
  }

  return (
    <ThemeProvider>
      <ToastProvider>
        <BrowserRouter>
          <ErrorBoundary>
            <Routes>
              {/* Public routes */}
              <Route path="/" element={<LandingPage user={user} />} />
              <Route
                path="/login"
                element={<LoginPage onLogin={handleLogin} user={user} />}
              />
              <Route
                path="/register"
                element={<RegisterPage onRegister={handleRegister} user={user} />}
              />

              {/* Protected routes */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute user={user}>
                    {user?.role === 'admin' ? (
                      <AdminDashboard user={user} onLogout={handleLogout} />
                    ) : (
                      <UserDashboard user={user} onLogout={handleLogout} />
                    )}
                  </ProtectedRoute>
                }
              />
              <Route
                path="/posts"
                element={
                  <ProtectedRoute user={user}>
                    <PostListPage user={user} onLogout={handleLogout} />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/posts/new"
                element={
                  <ProtectedRoute user={user}>
                    <CreatePostPage user={user} onLogout={handleLogout} />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/posts/:postId"
                element={
                  <ProtectedRoute user={user}>
                    <ViewPostPage user={user} onLogout={handleLogout} />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/posts/:postId/edit"
                element={
                  <ProtectedRoute user={user}>
                    <EditPostPage user={user} onLogout={handleLogout} />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/users"
                element={
                  <ProtectedRoute user={user} requiredRole="admin">
                    <UserManagementPage user={user} onLogout={handleLogout} />
                  </ProtectedRoute>
                }
              />

              {/* Catch-all */}
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </ErrorBoundary>
        </BrowserRouter>
      </ToastProvider>
    </ThemeProvider>
  );
}
