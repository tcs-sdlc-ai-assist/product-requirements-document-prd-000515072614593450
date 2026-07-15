import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import PropTypes from 'prop-types';
import { PublicLayout } from '../components/layout/PublicLayout';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { EmptyState } from '../components/common/EmptyState';
import {
  FileText,
  Users,
  Moon,
  Dashboard as DashboardIcon,
  ArrowRight,
} from '../components/common/Icons';
import { getLatestPosts } from '../services/postManager';

/**
 * Feature data for the features grid.
 */
const FEATURES = [
  {
    icon: FileText,
    title: 'Easy Blogging',
    description:
      'Create, edit, and manage your blog posts with an intuitive interface.',
  },
  {
    icon: Users,
    title: 'Role-Based Access',
    description:
      'Admin and user roles with appropriate permissions and dashboards.',
  },
  {
    icon: Moon,
    title: 'Dark Mode',
    description:
      'Beautiful light and dark themes that respect your system preferences.',
  },
  {
    icon: DashboardIcon,
    title: 'Instant Performance',
    description:
      'Lightning-fast SPA with no server round-trips. Everything runs locally.',
  },
];

/**
 * Truncate a string to a maximum length, appending '...' if truncated.
 * @param {string} text
 * @param {number} maxLength
 * @returns {string}
 */
function truncate(text, maxLength) {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + '...';
}

/**
 * Format an ISO date string to a readable locale date.
 * @param {string} isoString
 * @returns {string}
 */
function formatDate(isoString) {
  try {
    return new Date(isoString).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return isoString;
  }
}

/**
 * LandingPage — public entry point for the Blog SPA Platform.
 * Design-minimalist: generous whitespace, type-led hierarchy, one teal accent.
 */
export function LandingPage({ user }) {
  const [latestPosts, setLatestPosts] = useState([]);

  useEffect(() => {
    const result = getLatestPosts(3);
    if (result.success && Array.isArray(result.data)) {
      setLatestPosts(result.data);
    }
  }, []);

  return (
    <PublicLayout user={user}>
      {/* ── Hero ─────────────────────────────────────────────── */}
      <section className="py-20 lg:py-32 text-center">
        <div className="mx-auto max-w-2xl">
          <h1 className="text-4xl font-semibold tracking-tight text-foreground sm:text-5xl lg:text-6xl leading-tight">
            Blog SPA Platform
          </h1>

          <p className="mt-6 text-lg text-foreground-muted leading-relaxed max-w-xl mx-auto">
            A simple, elegant blog platform for everyone.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            {user ? (
              <Link to="/dashboard">
                <Button variant="primary" size="lg">
                  Go to Dashboard
                  <ArrowRight size={20} />
                </Button>
              </Link>
            ) : (
              <>
                <Link to="/register">
                  <Button variant="primary" size="lg">
                    Get Started
                    <ArrowRight size={20} />
                  </Button>
                </Link>
                <Link to="/login">
                  <Button variant="secondary" size="lg">
                    Sign In
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      {/* ── Features ─────────────────────────────────────────── */}
      <section className="py-16 lg:py-24">
        <h2 className="text-2xl font-semibold text-foreground text-center mb-12">
          Why Blog SPA?
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((feature) => {
            const IconComponent = feature.icon;
            return (
              <Card key={feature.title} padding="lg">
                <div className="mb-4 text-primary-600">
                  <IconComponent size={24} />
                </div>
                <h3 className="text-base font-medium text-foreground mb-2">
                  {feature.title}
                </h3>
                <p className="text-sm text-foreground-muted leading-relaxed">
                  {feature.description}
                </p>
              </Card>
            );
          })}
        </div>
      </section>

      {/* ── Latest Posts ─────────────────────────────────────── */}
      <section className="py-16 lg:py-24">
        <h2 className="text-2xl font-semibold text-foreground text-center mb-12">
          Latest Posts
        </h2>

        {latestPosts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {latestPosts.map((post) => (
              <Link
                key={post.id}
                to={`/posts/${post.id}`}
                className="block transition-colors duration-150 ease-out rounded-md hover:bg-surface-raised"
              >
                <Card padding="md" className="h-full">
                  <h3 className="font-semibold text-foreground mb-2 line-clamp-2">
                    {post.title}
                  </h3>
                  <p className="text-sm text-foreground-muted mb-3">
                    {post.author} &middot; {formatDate(post.created_at)}
                  </p>
                  <p className="text-sm text-foreground-muted leading-relaxed">
                    {truncate(post.body, 120)}
                  </p>
                </Card>
              </Link>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<FileText size={48} />}
            title="No posts yet"
            description="Be the first to write!"
            action={
              !user ? (
                <Link to="/register">
                  <Button variant="primary" size="md">
                    Get Started
                  </Button>
                </Link>
              ) : (
                <Link to="/dashboard">
                  <Button variant="primary" size="md">
                    Write a Post
                  </Button>
                </Link>
              )
            }
          />
        )}
      </section>
    </PublicLayout>
  );
}

LandingPage.propTypes = {
  user: PropTypes.shape({
    username: PropTypes.string.isRequired,
    role: PropTypes.string.isRequired,
    avatar: PropTypes.string,
  }),
};
