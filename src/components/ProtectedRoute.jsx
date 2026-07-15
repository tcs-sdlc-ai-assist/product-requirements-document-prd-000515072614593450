import PropTypes from 'prop-types';
import { Navigate } from 'react-router-dom';

/**
 * ProtectedRoute — route guard that checks authentication and optional role.
 *
 * - If user is null/undefined (not logged in): redirects to /login.
 * - If requiredRole is specified and user.role !== requiredRole: redirects to /dashboard.
 * - Otherwise: renders children.
 */
export function ProtectedRoute({ user, requiredRole, children }) {
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && user.role !== requiredRole) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

ProtectedRoute.propTypes = {
  user: PropTypes.shape({
    username: PropTypes.string.isRequired,
    role: PropTypes.string.isRequired,
    avatar: PropTypes.string,
  }),
  requiredRole: PropTypes.string,
  children: PropTypes.node.isRequired,
};
