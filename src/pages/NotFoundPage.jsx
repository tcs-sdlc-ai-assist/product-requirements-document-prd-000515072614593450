import { Link } from 'react-router-dom';
import { PublicLayout } from '../components/layout/PublicLayout';
import { EmptyState } from '../components/common/EmptyState';
import { Button } from '../components/common/Button';
import { AlertCircle } from '../components/common/Icons';

/**
 * NotFoundPage — 404 page with a centered empty state and a link home.
 */
export function NotFoundPage() {
  return (
    <PublicLayout user={null} onLogout={() => {}}>
      <div className="flex min-h-[60vh] items-center justify-center">
        <EmptyState
          icon={<AlertCircle size={48} />}
          title="404 — Page Not Found"
          description="The page you're looking for doesn't exist or has been moved."
          action={
            <Link to="/">
              <Button variant="primary" size="md">
                Go Home
              </Button>
            </Link>
          }
        />
      </div>
    </PublicLayout>
  );
}
