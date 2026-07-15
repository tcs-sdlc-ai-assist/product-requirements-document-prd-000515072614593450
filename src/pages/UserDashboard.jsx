import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { DashboardLayout } from '../components/layout/DashboardLayout';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { Skeleton } from '../components/common/Skeleton';
import { EmptyState } from '../components/common/EmptyState';
import { FileText, Plus, Calendar, Clock } from '../components/common/Icons';
import { getPosts } from '../services/postManager';

/**
 * Format a relative date string from an ISO timestamp.
 * @param {string} iso — ISO date string.
 * @returns {string} Human-readable relative date.
 */
function relativeDate(iso) {
  const now = Date.now();
  const then = new Date(iso).getTime();
  const diffMs = now - then;
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay === 1) return 'Yesterday';
  if (diffDay < 7) return `${diffDay}d ago`;
  return new Date(iso).toLocaleDateString();
}

/**
 * Format a date as a short readable string.
 * @param {string} iso — ISO date string.
 * @returns {string}
 */
function formatDate(iso) {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * UserDashboard — regular user dashboard with personal KPIs, recent posts, and quick actions.
 */
export function UserDashboard({ user, onLogout }) {
  const [loading, setLoading] = useState(true);
  const [myPosts, setMyPosts] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    try {
      const result = getPosts();
      if (result.success) {
        const allPosts = result.data || [];
        const filtered = allPosts.filter((p) => p.author === user.username);
        setMyPosts(filtered);
      } else {
        setError(result.error || 'Failed to load posts');
      }
    } catch (err) {
      setError(err.message || 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  }, [user.username]);

  const latestPost = myPosts.length > 0 ? myPosts[0] : null;
  const recentPosts = myPosts.slice(0, 5);

  return (
    <DashboardLayout user={user} onLogout={onLogout}>
      <div className="space-y-8">
        {/* Page heading */}
        <h1>My Dashboard</h1>

        {/* Error state */}
        {error && (
          <div className="rounded-md border border-error bg-error-background px-4 py-3 text-sm text-error-foreground">
            {error}
          </div>
        )}

        {/* KPI stat cards */}
        {loading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {[1, 2].map((n) => (
              <Card key={n}>
                <Skeleton width="60%" height="0.75rem" className="mb-3" />
                <Skeleton width="40%" height="2rem" />
              </Card>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* My Posts */}
            <Card>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm uppercase tracking-wide text-foreground-muted">
                    My Posts
                  </p>
                  <p className="mt-1 text-3xl font-semibold tabular-nums text-foreground">
                    {myPosts.length}
                  </p>
                </div>
                <div className="rounded-md bg-surface-raised p-2 text-foreground-muted">
                  <FileText size={20} />
                </div>
              </div>
            </Card>

            {/* Latest Post */}
            <Card>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm uppercase tracking-wide text-foreground-muted">
                    Latest Post
                  </p>
                  <p className="mt-1 text-lg font-medium text-foreground">
                    {latestPost ? formatDate(latestPost.created_at) : 'No posts yet'}
                  </p>
                  {latestPost && (
                    <p className="mt-0.5 text-xs text-foreground-muted truncate max-w-[200px]">
                      {latestPost.title}
                    </p>
                  )}
                </div>
                <div className="rounded-md bg-surface-raised p-2 text-foreground-muted">
                  <Calendar size={20} />
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* My recent posts */}
        {loading ? (
          <Card header={<Skeleton width="40%" height="1rem" />}>
            <div className="space-y-4">
              {[1, 2, 3, 4, 5].map((n) => (
                <div key={n}>
                  <Skeleton width="70%" height="0.875rem" className="mb-1" />
                  <Skeleton width="30%" height="0.75rem" />
                </div>
              ))}
            </div>
          </Card>
        ) : myPosts.length === 0 ? (
          <Card>
            <EmptyState
              icon={<FileText size={40} />}
              title="No posts yet"
              description="You haven't written any posts. Start sharing your thoughts with the community."
              action={
                <Link to="/posts/new">
                  <Button variant="primary">
                    <Plus size={16} />
                    Create Your First Post
                  </Button>
                </Link>
              }
            />
          </Card>
        ) : (
          <Card
            header={
              <h3 className="text-base font-medium text-foreground">
                My Recent Posts
              </h3>
            }
          >
            <ul className="divide-y divide-border">
              {recentPosts.map((post) => (
                <li
                  key={post.id}
                  className="flex items-center justify-between py-3 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0 flex-1">
                    <Link
                      to={`/posts/${post.id}`}
                      className="block truncate font-medium text-foreground no-underline hover:text-primary-600 transition-colors duration-150 ease-out"
                    >
                      {post.title}
                    </Link>
                    <span className="mt-0.5 flex items-center gap-1 text-xs text-foreground-muted">
                      <Clock size={12} />
                      {relativeDate(post.created_at)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        )}

        {/* Quick action */}
        {!loading && myPosts.length > 0 && (
          <div>
            <Link to="/posts/new">
              <Button variant="primary">
                <Plus size={16} />
                Create Post
              </Button>
            </Link>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

UserDashboard.propTypes = {
  user: PropTypes.shape({
    username: PropTypes.string.isRequired,
    role: PropTypes.string.isRequired,
  }).isRequired,
  onLogout: PropTypes.func.isRequired,
};
