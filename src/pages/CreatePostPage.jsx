import { useState, useCallback } from 'react';
import PropTypes from 'prop-types';
import { useNavigate, Link } from 'react-router-dom';
import { DashboardLayout } from '../components/layout/DashboardLayout';
import { Card } from '../components/common/Card';
import { FormField } from '../components/common/FormField';
import { Button } from '../components/common/Button';
import { Alert } from '../components/common/Alert';
import { useToast } from '../contexts/ToastContext';
import { createPost } from '../services/postManager';

/**
 * CreatePostPage — form to create a new blog post.
 */
export function CreatePostPage({ user, onLogout }) {
  const navigate = useNavigate();
  const { addToast } = useToast();

  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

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
        const result = createPost(title.trim(), body.trim(), user.username);

        if (result.success) {
          addToast('Post created successfully', 'success');
          navigate('/posts');
        } else {
          setSubmitError(result.error || 'Failed to create post');
        }
      } catch (err) {
        setSubmitError(err.message || 'An unexpected error occurred');
      } finally {
        setSubmitting(false);
      }
    },
    [title, body, user.username, validate, addToast, navigate]
  );

  return (
    <DashboardLayout user={user} onLogout={onLogout}>
      <div className="flex flex-col gap-8">
        <h1 className="text-2xl font-semibold text-foreground">Create Post</h1>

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
              id="title"
              type="text"
              required
              placeholder="Enter post title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              error={errors.title}
            />

            <FormField
              label="Body"
              id="body"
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
                Create Post
              </Button>
              <Link to="/posts">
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

CreatePostPage.propTypes = {
  user: PropTypes.shape({
    username: PropTypes.string.isRequired,
    role: PropTypes.string.isRequired,
    avatar: PropTypes.string,
  }).isRequired,
  onLogout: PropTypes.func.isRequired,
};
