import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import PropTypes from 'prop-types';
import { login } from '../services/sessionManager';
import { PublicLayout } from '../components/layout/PublicLayout';
import { Card } from '../components/common/Card';
import { FormField } from '../components/common/FormField';
import { Button } from '../components/common/Button';
import { Alert } from '../components/common/Alert';

/**
 * LoginPage — centered login form inside PublicLayout.
 * Calls sessionManager.login on submit, then onLogin(sessionData) on success.
 * Redirects to /dashboard if user is already logged in.
 */
export function LoginPage({ onLogin, user }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  function validate() {
    const next = {};
    if (!username.trim()) {
      next.username = 'Username is required';
    }
    if (!password) {
      next.password = 'Password is required';
    }
    return next;
  }

  function handleSubmit(e) {
    e.preventDefault();
    setApiError('');

    const fieldErrors = validate();
    setErrors(fieldErrors);
    if (Object.keys(fieldErrors).length > 0) {
      return;
    }

    setLoading(true);
    try {
      const result = login(username.trim(), password);
      if (result.success) {
        onLogin(result.data);
      } else {
        setApiError(result.error || 'Login failed');
      }
    } catch (err) {
      setApiError(err.message || 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  }

  return (
    <PublicLayout user={user} onLogout={() => {}}>
      <div className="flex min-h-[60vh] items-center justify-center">
        <Card className="w-full max-w-md">
          <h1 className="mb-6 text-center text-2xl font-semibold text-foreground">
            Sign In
          </h1>

          {apiError && (
            <Alert
              variant="error"
              onDismiss={() => setApiError('')}
              className="mb-4"
            >
              {apiError}
            </Alert>
          )}

          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
            <FormField
              label="Username"
              id="login-username"
              type="text"
              required
              placeholder="Enter your username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              error={errors.username}
            />

            <FormField
              label="Password"
              id="login-password"
              type="password"
              required
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={errors.password}
            />

            <Button
              type="submit"
              variant="primary"
              size="md"
              loading={loading}
              className="mt-2 w-full"
            >
              Sign In
            </Button>
          </form>

          <p className="mt-4 text-center text-xs text-foreground-muted">
            Demo: admin / admin
          </p>

          <p className="mt-4 text-center text-sm text-foreground-muted">
            Don&apos;t have an account?{' '}
            <Link
              to="/register"
              className="font-medium text-primary-600 transition-colors duration-150 ease-out hover:text-primary-700"
            >
              Register
            </Link>
          </p>
        </Card>
      </div>
    </PublicLayout>
  );
}

LoginPage.propTypes = {
  onLogin: PropTypes.func.isRequired,
  user: PropTypes.shape({
    username: PropTypes.string.isRequired,
    role: PropTypes.string.isRequired,
    avatar: PropTypes.string,
  }),
};
