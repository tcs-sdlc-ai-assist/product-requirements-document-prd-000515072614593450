import { useState, useEffect, useCallback } from 'react';
import PropTypes from 'prop-types';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { DashboardLayout } from '../components/layout/DashboardLayout';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { Skeleton } from '../components/common/Skeleton';
import { EmptyState } from '../components/common/EmptyState';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { ArrowLeft, Edit, Trash, FileText } from '../components/common/Icons';
import { useToast } from '../contexts/ToastContext';
import { getPostById, deletePost } from '../services/postManager';

/**
 * ViewPostPage — display a single blog post with edit/delete actions.
 */
export function ViewPostPage({ user, onLogout }) {
  const { postId } = useParams();
  const navigate = useNavigate();
  const { addToast } = useToast();

  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  useEffect(() => {
    try {
      const result = getPostById(postId);

      if (result.success) {
        setPost(result.data);
      } else {
        setNotFound(true);
      }
    } catch {
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  }, [postId]);

  const isOwnerOrAdmin =
    post &&
    (post.author === user.username || user.role === 'admin');

  const handleDelete = useCallback(() => {
    try {
      const result = deletePost(
        postId,
        user.username,
        user.role === 'admin'
      );

      if (result.success) {
        addToast('Post deleted successfully', 'success');
        navigate('/posts');
      } else {
        addToast(result.error || 'Failed to delete post', 'error');
      }
    } catch (err) {
      addToast(err.message || 'An unexpected error occurred', 'error');
    } finally {
      setShowDeleteDialog(false);
    }
  }, [postId, user.username, user.role, addToast, navigate]);

  /**
   * Format an ISO date string to a readable locale date.
   * @param {string} iso
   * @returns {string}
   */
  const formatDate = useCallback((iso) => {
    if (!iso) return '';
    try {
      return new Date(iso).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    } catch {
      return '';
    }
  }, []);

  /* Loading skeleton */
  if (loading) {
    return (
      <DashboardLayout user={user} onLogout={onLogout}>
        <div className="flex flex-col gap-8 max-w-3xl">
          <Skeleton width="120px" height="1rem" />
          <Skeleton width="60%" height="2rem" />
          <Skeleton width="200px" height="1rem" />
          <div className="flex flex-col gap-3">
            <Skeleton height="1rem" />
            <Skeleton height="1rem" />
            <Skeleton height="1rem" width="80%" />
            <Skeleton height="1rem" width="60%" />
          </div>
        </div>
      </DashboardLayout>
    );
  }

  /* 404 state */
  if (notFound) {
    return (
      <DashboardLayout user={user} onLogout={onLogout}>
        <EmptyState
          icon={<FileText size={48} />}
          title="Post Not Found"
          description="The post you are looking for does not exist or has been removed."
          action={
            <Link to="/posts">
              <Button variant="secondary">Back to Posts</Button>
            </Link>
          }
        />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout user={user} onLogout={onLogout}>
      <div className="flex flex-col gap-8 max-w-3xl">
        {/* Back link */}
        <Link
          to="/posts"
          className="inline-flex items-center gap-1.5 text-sm text-foreground-muted transition-colors duration-150 ease-out hover:text-foreground"
        >
          <ArrowLeft size={16} />
          Back to Posts
        </Link>

        {/* Post content */}
        <article className="flex flex-col gap-4">
          <h1 className="text-2xl font-semibold text-foreground leading-tight">
            {post.title}
          </h1>

          <p className="text-sm text-foreground-muted">
            By {post.author} · {formatDate(post.created_at)}
            {post.updated_at !== post.created_at && (
              <span> · Updated {formatDate(post.updated_at)}</span>
            )}
          </p>

          <Card>
            <div className="whitespace-pre-wrap text-sm text-foreground leading-relaxed">
              {post.body}
            </div>
          </Card>
        </article>

        {/* Owner / admin actions */}
        {isOwnerOrAdmin && (
          <div className="flex items-center gap-3">
            <Link to={`/posts/${postId}/edit`}>
              <Button variant="secondary">
                <Edit size={16} />
                Edit
              </Button>
            </Link>
            <Button
              variant="danger"
              onClick={() => setShowDeleteDialog(true)}
            >
              <Trash size={16} />
              Delete
            </Button>
          </div>
        )}

        {/* Delete confirmation */}
        <ConfirmDialog
          isOpen={showDeleteDialog}
          onClose={() => setShowDeleteDialog(false)}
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

ViewPostPage.propTypes = {
  user: PropTypes.shape({
    username: PropTypes.string.isRequired,
    role: PropTypes.string.isRequired,
    avatar: PropTypes.string,
  }).isRequired,
  onLogout: PropTypes.func.isRequired,
};
