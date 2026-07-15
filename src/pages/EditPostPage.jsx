import { useState, useEffect, useCallback } from 'react';
import PropTypes from 'prop-types';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { DashboardLayout } from '../components/layout/DashboardLayout';
import { Card } from '../components/common/Card';
import { FormField } from '../components/common/FormField';
import { Button } from '../components/common/Button';
import { Alert } from '../components/common/Alert';
import { Skeleton } from '../components/common/Skeleton';
import { EmptyState } from '../components/common/EmptyState';
import { FileText } from '../components/common/Icons';
import { useToast } from '../contexts/ToastContext';
import { getPostById, editPost } from '../services/postManager';

/**
 * EditPostPage — edit an existing blog post.
 */
export function EditPostPage({ user, onLogout }) {
  const { postId } = useParams();
  const navigate = useNavigate();
  const { addToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [post, setPost] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [forbidden, setForbidden] = useState(false);

  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    try {
      const result = getPostById(postId);

      if (!result.success) {
        setNotFound(true);
        setLoading(false);
        return;
      }

      const loadedPost = result.data;

      if (loadedPost.author !== user.username && user.role !== 'admin') {
        setForbidden(true);
        setPost(loadedPost);
        setLoading(false);
        return;
      }

      setPost(loadedPost);
      setTitle(loadedPost.title);
      setBody(loadedPost.body);
    } catch (err) {
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  }, [postId, user.username, user.role]);

  const validate = useCallback(() => {
    const next = {};
    if (!title.trim()) next.title = 'Title is required';
    if (!body.trim()) next.body = 'Body is required';
    setErrors(next);
    return Object.keys(next).length === 0;
  }, [title, body]);

  const handleSubmit = useCallback(
    (e) => {
      e.preventDefault();
      setSubmitError('');

      if (!validate()) return;

      setSubmitting(true);

      try {
        const result = editPost(
          postId,
          title.trim(),
          body.trim(),
          user.username,
          user.role === 'admin'
        );

        if (result.success) {
          addToast('Post updated successfully', 'success');
          navigate(`/posts/${postId}`);
        } else {
          setSubmitError(result.error || 'Failed to update post');
        }
      } catch (err) {
        setSubmitError(err.message || 'An unexpected error occurred');
      } finally {
        setSubmitting(false);
      }
    },
    [postId, title, body, user.username, user.role, validate, addToast, navigate]
  );

  /* Loading skeleton */
  if (loading) {
    return (
      <DashboardLayout user={user} onLogout={onLogout}>
        <div className="flex flex-col gap-8">
          <Skeleton width="200px" height="2rem" />
          <Card className="max-w-2xl">
            <div className="flex flex-col gap-5">
              <Skeleton height="1rem" width="80px" />
              <Skeleton height="2.5rem" />
              <Skeleton height="1rem" width="80px" />
              <Skeleton height="10rem" />
              <div className="flex gap-3 pt-2">
                <Skeleton width="120px" height="2.5rem" variant="rect" />
                <Skeleton width="100px" height="2.5rem" variant="rect" />
              </div>
            </div>
          </Card>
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

  /* Forbidden state */
  if (forbidden) {
    return (
      <DashboardLayout user={user} onLogout={onLogout}>
        <div className="flex flex-col gap-8">
          <h1 className="text-2xl font-semibold text-foreground">Edit Post</h1>
          <Alert variant="error">
            You do not have permission to edit this post.
          </Alert>
          <div>
            <Link to="/posts">
              <Button variant="secondary">Back to Posts</Button>
            </Link>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout user={user} onLogout={onLogout}>
      <div className="flex flex-col gap-8">
        <h1 className="text-2xl font-semibold text-foreground">Edit Post</h1>

        <Card className="max-w-2xl">
          {submitError && (
            <Alert
              variant="error"
              onDismiss={() => setSubmitError('')}
              className="mb-6"
            >
              {submitError}
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <FormField
              label="Title"
              id="edit-title"
              type="text"
              required
              placeholder="Enter post title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              error={errors.title}
            />

            <FormField
              label="Body"
              id="edit-body"
              type="textarea"
              rows={10}
              required
              placeholder="Write your post content…"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              error={errors.body}
            />

            <div className="flex items-center gap-3 pt-2">
              <Button type="submit" loading={submitting}>
                Save Changes
              </Button>
              <Link to={`/posts/${postId}`}>
                <Button variant="secondary" type="button">
                  Cancel
                </Button>
              </Link>
            </div>
          </form>
        </Card>
      </div>
    </DashboardLayout>
  );
}

EditPostPage.propTypes = {
  user: PropTypes.shape({
    username: PropTypes.string.isRequired,
    role: PropTypes.string.isRequired,
    avatar: PropTypes.string,
  }).isRequired,
  onLogout: PropTypes.func.isRequired,
};
