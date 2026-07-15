import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import PropTypes from 'prop-types';
import { register } from '../services/userManager';
import { PublicLayout } from '../components/layout/PublicLayout';
import { Card } from '../components/common/Card';
import { FormField } from '../components/common/FormField';
import { Button } from '../components/common/Button';
import { Alert } from '../components/common/Alert';

const USERNAME_REGEX = /^[a-zA-Z0-9]{3,20}$/;
const MIN_PASSWORD_LENGTH = 6;

/**
 * RegisterPage — centered registration form inside PublicLayout.
 * Calls userManager.register on submit, then onRegister() on success.
 * Redirects to /dashboard if user is already logged in.
 */
export function RegisterPage({ onRegister, user }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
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
    } else if (!USERNAME_REGEX.test(username.trim())) {
      next.username = 'Username must be 3-20 alphanumeric characters';
    }
    if (!password) {
      next.password = 'Password is required';
    } else if (password.length < MIN_PASSWORD_LENGTH) {
      next.password = 'Password must be at least 6 characters';
    }
    if (!confirmPassword) {
      next.confirmPassword = 'Please confirm your password';
    } else if (password !== confirmPassword) {
      next.confirmPassword = 'Passwords do not match';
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
      const result = register(username.trim(), password);
      if (result.success) {
        onRegister();
      } else {
        setApiError(result.error || 'Registration failed');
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
            Create Account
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
              id="register-username"
              type="text"
              required
              placeholder="3-20 alphanumeric characters"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              error={errors.username}
            />

            <FormField
              label="Password"
              id="register-password"
              type="password"
              required
              placeholder="Minimum 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={errors.password}
            />

            <FormField
              label="Confirm Password"
              id="register-confirm-password"
              type="password"
              required
              placeholder="Re-enter your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              error={errors.confirmPassword}
            />

            <Button
              type="submit"
              variant="primary"
              size="md"
              loading={loading}
              className="mt-2 w-full"
            >
              Register
            </Button>
          </form>

          <p className="mt-4 text-center text-sm text-foreground-muted">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-medium text-primary-600 transition-colors duration-150 ease-out hover:text-primary-700"
            >
              Sign in
            </Link>
          </p>
        </Card>
      </div>
    </PublicLayout>
  );
}

RegisterPage.propTypes = {
  onRegister: PropTypes.func.isRequired,
  user: PropTypes.shape({
    username: PropTypes.string.isRequired,
    role: PropTypes.string.isRequired,
    avatar: PropTypes.string,
  }),
};
