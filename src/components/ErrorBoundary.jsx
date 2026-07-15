import { Component } from 'react';
import PropTypes from 'prop-types';
import { AlertCircle } from './common/Icons';
import { Button } from './common/Button';

/**
 * ErrorBoundary — catches render errors in the component tree below it.
 *
 * Class component (the only way to catch render errors in React).
 * Shows a centered error UI with a "Try Again" button that resets state.
 */
export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
    this.handleReset = this.handleReset.bind(this);
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  handleReset() {
    this.setState({ hasError: false, error: null });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-background px-4">
          <div className="flex max-w-md flex-col items-center text-center">
            <AlertCircle size={48} className="mb-4 text-error" />
            <h1 className="mb-2 text-xl font-semibold text-foreground">
              Something went wrong
            </h1>
            <p className="mb-6 text-sm text-foreground-muted">
              {this.state.error?.message || 'An unexpected error occurred.'}
            </p>
            <Button variant="primary" size="md" onClick={this.handleReset}>
              Try Again
            </Button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

ErrorBoundary.propTypes = {
  children: PropTypes.node.isRequired,
};
