import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { DashboardLayout } from '../components/layout/DashboardLayout';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { Skeleton } from '../components/common/Skeleton';
import { Users, FileText, TrendUp, TrendDown, Plus, BarChart, Clock } from '../components/common/Icons';
import { getPosts } from '../services/postManager';
import { getUsers } from '../services/userManager';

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
 * Get the short day name for a Date.
 * @param {Date} date
 * @returns {string}
 */
function shortDay(date) {
  return date.toLocaleDateString('en-US', { weekday: 'short' });
}

/**
 * Build an array of { day, count } for the last 7 days.
 * @param {Array} posts — all posts.
 * @returns {Array<{day: string, count: number}>}
 */
function buildLast7Days(posts) {
  const result = [];
  const now = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const dayStr = d.toISOString().slice(0, 10);
    const count = posts.filter(
      (p) => p.created_at && p.created_at.slice(0, 10) === dayStr
    ).length;
    result.push({ day: shortDay(d), count });
  }
  return result;
}

/**
 * Count posts created on a given date string (YYYY-MM-DD).
 * @param {Array} posts
 * @param {string} dateStr
 * @returns {number}
 */
function countByDate(posts, dateStr) {
  return posts.filter(
    (p) => p.created_at && p.created_at.slice(0, 10) === dateStr
  ).length;
}

/**
 * Simple inline SVG bar chart for posts per day.
 * @param {{ data: Array<{day: string, count: number}> }} props
 */
function PostsBarChart({ data }) {
  const maxCount = Math.max(...data.map((d) => d.count), 1);
  const chartHeight = 160;
  const barWidth = 32;
  const gap = 16;
  const totalWidth = data.length * (barWidth + gap) - gap;

  return (
    <svg
      viewBox={`0 0 ${totalWidth} ${chartHeight + 28}`}
      width="100%"
      height={chartHeight + 28}
      className="overflow-visible"
      role="img"
      aria-label="Posts per day bar chart"
    >
      {data.map((item, i) => {
        const barHeight = maxCount > 0 ? (item.count / maxCount) * chartHeight : 0;
        const x = i * (barWidth + gap);
        const y = chartHeight - barHeight;
        return (
          <g key={item.day}>
            <rect
              x={x}
              y={y}
              width={barWidth}
              height={barHeight}
              rx={4}
              className="fill-primary-500"
            />
            {item.count > 0 && (
              <text
                x={x + barWidth / 2}
                y={y - 6}
                textAnchor="middle"
                className="fill-foreground text-xs tabular-nums"
                fontSize="11"
              >
                {item.count}
              </text>
            )}
            <text
              x={x + barWidth / 2}
              y={chartHeight + 18}
              textAnchor="middle"
              className="fill-foreground-muted text-xs"
              fontSize="11"
            >
              {item.day}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

PostsBarChart.propTypes = {
  data: PropTypes.arrayOf(
    PropTypes.shape({
      day: PropTypes.string.isRequired,
      count: PropTypes.number.isRequired,
    })
  ).isRequired,
};

/**
 * AdminDashboard — admin-only dashboard with KPIs, chart, activity feed, and quick actions.
 */
export function AdminDashboard({ user, onLogout }) {
  const [loading, setLoading] = useState(true);
  const [posts, setPosts] = useState([]);
  const [users, setUsers] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    try {
      const postsResult = getPosts();
      const usersResult = getUsers();

      if (postsResult.success) {
        setPosts(postsResult.data || []);
      } else {
        setError(postsResult.error || 'Failed to load posts');
      }

      if (usersResult.success) {
        setUsers(usersResult.data || []);
      } else {
        setError(usersResult.error || 'Failed to load users');
      }
    } catch (err) {
      setError(err.message || 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  }, []);

  const today = new Date().toISOString().slice(0, 10);
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  const postsToday = countByDate(posts, today);
  const postsYesterday = countByDate(posts, yesterday);
  const chartData = buildLast7Days(posts);
  const recentPosts = posts.slice(0, 5);

  return (
    <DashboardLayout user={user} onLogout={onLogout}>
      <div className="space-y-8">
        {/* Page heading */}
        <h1>Dashboard</h1>

        {/* Error state */}
        {error && (
          <div className="rounded-md border border-error bg-error-background px-4 py-3 text-sm text-error-foreground">
            {error}
          </div>
        )}

        {/* KPI stat cards */}
        {loading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <Card key={n}>
                <Skeleton width="60%" height="0.75rem" className="mb-3" />
                <Skeleton width="40%" height="2rem" />
              </Card>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {/* Total Users */}
            <Card>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm uppercase tracking-wide text-foreground-muted">
                    Total Users
                  </p>
                  <p className="mt-1 text-3xl font-semibold tabular-nums text-foreground">
                    {users.length}
                  </p>
                </div>
                <div className="rounded-md bg-surface-raised p-2 text-foreground-muted">
                  <Users size={20} />
                </div>
              </div>
            </Card>

            {/* Total Posts */}
            <Card>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm uppercase tracking-wide text-foreground-muted">
                    Total Posts
                  </p>
                  <p className="mt-1 text-3xl font-semibold tabular-nums text-foreground">
                    {posts.length}
                  </p>
                </div>
                <div className="rounded-md bg-surface-raised p-2 text-foreground-muted">
                  <FileText size={20} />
                </div>
              </div>
            </Card>

            {/* Posts Today */}
            <Card>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm uppercase tracking-wide text-foreground-muted">
                    Posts Today
                  </p>
                  <p className="mt-1 text-3xl font-semibold tabular-nums text-foreground">
                    {postsToday}
                  </p>
                  <div className="mt-1 flex items-center gap-1 text-xs">
                    {postsToday >= postsYesterday ? (
                      <>
                        <TrendUp size={14} className="text-success" />
                        <span className="text-success">
                          {postsToday - postsYesterday >= 0
                            ? `+${postsToday - postsYesterday}`
                            : postsToday - postsYesterday}{' '}
                          vs yesterday
                        </span>
                      </>
                    ) : (
                      <>
                        <TrendDown size={14} className="text-error" />
                        <span className="text-error">
                          {postsToday - postsYesterday} vs yesterday
                        </span>
                      </>
                    )}
                  </div>
                </div>
                <div className="rounded-md bg-surface-raised p-2 text-foreground-muted">
                  <BarChart size={20} />
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* Chart + Activity feed row */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Bar chart */}
          {loading ? (
            <Card header={<Skeleton width="50%" height="1rem" />}>
              <Skeleton variant="rect" width="100%" height="188px" />
            </Card>
          ) : (
            <Card
              header={
                <h3 className="text-base font-medium text-foreground">
                  Posts — Last 7 Days
                </h3>
              }
            >
              <PostsBarChart data={chartData} />
            </Card>
          )}

          {/* Recent activity feed */}
          {loading ? (
            <Card header={<Skeleton width="50%" height="1rem" />}>
              <div className="space-y-4">
                {[1, 2, 3, 4, 5].map((n) => (
                  <div key={n}>
                    <Skeleton width="70%" height="0.875rem" className="mb-1" />
                    <Skeleton width="40%" height="0.75rem" />
                  </div>
                ))}
              </div>
            </Card>
          ) : (
            <Card
              header={
                <h3 className="text-base font-medium text-foreground">
                  Recent Activity
                </h3>
              }
            >
              {recentPosts.length === 0 ? (
                <p className="py-4 text-center text-sm text-foreground-muted">
                  No posts yet.
                </p>
              ) : (
                <ul className="divide-y divide-border">
                  {recentPosts.map((post) => (
                    <li key={post.id} className="py-3 first:pt-0 last:pb-0">
                      <Link
                        to={`/posts/${post.id}`}
                        className="block font-medium text-foreground no-underline hover:text-primary-600 transition-colors duration-150 ease-out"
                      >
                        {post.title}
                      </Link>
                      <div className="mt-0.5 flex items-center gap-2 text-xs text-foreground-muted">
                        <span>{post.author}</span>
                        <span aria-hidden="true">·</span>
                        <span className="flex items-center gap-1">
                          <Clock size={12} />
                          {relativeDate(post.created_at)}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          )}
        </div>

        {/* Quick actions */}
        <div className="flex flex-wrap gap-3">
          <Link to="/posts/new">
            <Button variant="primary">
              <Plus size={16} />
              Create Post
            </Button>
          </Link>
          <Link to="/users">
            <Button variant="secondary">
              <Users size={16} />
              Manage Users
            </Button>
          </Link>
        </div>
      </div>
    </DashboardLayout>
  );
}

AdminDashboard.propTypes = {
  user: PropTypes.shape({
    username: PropTypes.string.isRequired,
    role: PropTypes.string.isRequired,
  }).isRequired,
  onLogout: PropTypes.func.isRequired,
};
