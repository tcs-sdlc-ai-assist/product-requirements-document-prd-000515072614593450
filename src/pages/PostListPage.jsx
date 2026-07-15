import { useState, useEffect, useCallback, useMemo } from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { DashboardLayout } from '../components/layout/DashboardLayout';
import { Button } from '../components/common/Button';
import { DataTable } from '../components/common/DataTable';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { Edit, Trash, FileText } from '../components/common/Icons';
import { useToast } from '../contexts/ToastContext';
import { getPosts, deletePost } from '../services/postManager';

/**
 * PostListPage — list all posts (admin) or own posts (regular user).
 */
export function PostListPage({ user, onLogout }) {
  const { addToast } = useToast();
  const isAdmin = user.role === 'admin';

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadPosts = useCallback(() => {
    setLoading(true);
    setError(null);

    try {
      const result = getPosts();

      if (result.success) {
        const allPosts = result.data || [];
        setPosts(
          isAdmin
            ? allPosts
            : allPosts.filter((p) => p.author === user.username)
        );
      } else {
        setError(result.error || 'Failed to load posts');
        setPosts([]);
      }
    } catch (err) {
      setError(err.message || 'An unexpected error occurred');
      setPosts([]);
    } finally {
      setLoading(false);
    }
  }, [isAdmin, user.username]);

  useEffect(() => {
    loadPosts();
  }, [loadPosts]);

  const handleDelete = useCallback(() => {
    if (!deleteTarget) return;

    try {
      const result = deletePost(
        deleteTarget.id,
        user.username,
        isAdmin
      );

      if (result.success) {
        addToast('Post deleted successfully', 'success');
        loadPosts();
      } else {
        addToast(result.error || 'Failed to delete post', 'error');
      }
    } catch (err) {
      addToast(err.message || 'An unexpected error occurred', 'error');
    } finally {
      setDeleteTarget(null);
    }
  }, [deleteTarget, user.username, isAdmin, addToast, loadPosts]);

  /**
   * Format an ISO date string to a readable locale date.
   * @param {string} iso
   * @returns {string}
   */
  const formatDate = useCallback((iso) => {
    if (!iso) return '—';
    try {
      return new Date(iso).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return '—';
    }
  }, []);

  const columns = useMemo(() => {
    const cols = [
      {
        key: 'title',
        label: 'Title',
        sortable: true,
        render: (value, row) => (
          <Link
            to={`/posts/${row.id}`}
            className="font-medium text-primary-600 hover:text-primary-700 transition-colors duration-150 ease-out"
          >
            {value}
          </Link>
        ),
      },
    ];

    if (isAdmin) {
      cols.push({
        key: 'author',
        label: 'Author',
        sortable: true,
      });
    }

    cols.push({
      key: 'created_at',
      label: 'Date',
      sortable: true,
      render: (value) => (
        <span className="font-mono text-xs tabular-nums text-foreground-muted">
          {formatDate(value)}
        </span>
      ),
    });

    return cols;
  }, [isAdmin, formatDate]);

  const renderActions = useCallback(
    (row) => (
      <div className="flex items-center gap-1">
        <Link to={`/posts/${row.id}/edit`}>
          <button
            type="button"
            className="rounded p-1.5 text-foreground-muted transition-colors duration-150 ease-out hover:bg-surface-raised hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label={`Edit ${row.title}`}
          >
            <Edit size={16} />
          </button>
        </Link>
        <button
          type="button"
          onClick={() => setDeleteTarget(row)}
          className="rounded p-1.5 text-foreground-muted transition-colors duration-150 ease-out hover:bg-error-background hover:text-error focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label={`Delete ${row.title}`}
        >
          <Trash size={16} />
        </button>
      </div>
    ),
    []
  );

  return (
    <DashboardLayout user={user} onLogout={onLogout}>
      <div className="flex flex-col gap-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold text-foreground">
            {isAdmin ? 'All Posts' : 'My Posts'}
          </h1>
          <Link to="/posts/new">
            <Button>Create Post</Button>
          </Link>
        </div>

        {/* Table */}
        <DataTable
          columns={columns}
          data={posts}
          loading={loading}
          error={error}
          onRetry={loadPosts}
          searchable
          searchPlaceholder="Search posts…"
          actions={renderActions}
          emptyMessage="No posts yet"
          emptyIcon={FileText}
        />

        {/* Delete confirmation */}
        <ConfirmDialog
          isOpen={Boolean(deleteTarget)}
          onClose={() => setDeleteTarget(null)}
          onConfirm={handleDelete}
          title="Delete Post"
          message="Are you sure you want to delete this post? This action cannot be undone."
          confirmLabel="Delete"
          variant="danger"
        />
      </div>
    </DashboardLayout>
  );
}

PostListPage.propTypes = {
  user: PropTypes.shape({
    username: PropTypes.string.isRequired,
    role: PropTypes.string.isRequired,
    avatar: PropTypes.string,
  }).isRequired,
  onLogout: PropTypes.func.isRequired,
};
