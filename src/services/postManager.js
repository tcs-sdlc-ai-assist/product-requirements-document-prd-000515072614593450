/**
 * Post Manager — manages the 'posts' localStorage key.
 * Pure JS, no React. All public functions return {success, data?, error?}.
 */

const POSTS_KEY = 'posts';

/**
 * Internal helper: read the raw posts array from localStorage.
 * @returns {Array}
 */
function _getPosts() {
  try {
    const raw = localStorage.getItem(POSTS_KEY);
    if (!raw) {
      return [];
    }
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

/**
 * Internal helper: write the posts array to localStorage.
 * @param {Array} posts
 */
function _savePosts(posts) {
  localStorage.setItem(POSTS_KEY, JSON.stringify(posts));
}

/**
 * Generate a short unique ID.
 * @returns {string}
 */
function _generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
}

/**
 * Create a new blog post.
 * @param {string} title — must be non-empty.
 * @param {string} body — must be non-empty.
 * @param {string} author — the username of the post author.
 * @returns {{ success: boolean, data?: object, error?: string }}
 */
export function createPost(title, body, author) {
  try {
    if (!title || !title.trim()) {
      return { success: false, error: 'Title is required' };
    }

    if (!body || !body.trim()) {
      return { success: false, error: 'Body is required' };
    }

    const now = new Date().toISOString();
    const post = {
      id: _generateId(),
      title: title.trim(),
      body: body.trim(),
      author,
      created_at: now,
      updated_at: now,
    };

    const posts = _getPosts();
    posts.push(post);
    _savePosts(posts);

    return { success: true, data: post };
  } catch (err) {
    return { success: false, error: err.message || 'Failed to create post' };
  }
}

/**
 * Edit an existing post. Only the author or an admin may edit.
 * @param {string} id — the post ID.
 * @param {string} title — new title.
 * @param {string} body — new body.
 * @param {string} author — the username of the requesting user.
 * @param {boolean} isAdmin — whether the requesting user is an admin.
 * @returns {{ success: boolean, data?: object, error?: string }}
 */
export function editPost(id, title, body, author, isAdmin) {
  try {
    if (!title || !title.trim()) {
      return { success: false, error: 'Title is required' };
    }

    if (!body || !body.trim()) {
      return { success: false, error: 'Body is required' };
    }

    const posts = _getPosts();
    const index = posts.findIndex((p) => p.id === id);
    if (index === -1) {
      return { success: false, error: 'Post not found' };
    }

    if (posts[index].author !== author && !isAdmin) {
      return { success: false, error: 'You do not have permission to edit this post' };
    }

    posts[index].title = title.trim();
    posts[index].body = body.trim();
    posts[index].updated_at = new Date().toISOString();
    _savePosts(posts);

    return { success: true, data: posts[index] };
  } catch (err) {
    return { success: false, error: err.message || 'Failed to edit post' };
  }
}

/**
 * Delete a post. Only the author or an admin may delete.
 * @param {string} id — the post ID.
 * @param {string} author — the username of the requesting user.
 * @param {boolean} isAdmin — whether the requesting user is an admin.
 * @returns {{ success: boolean, error?: string }}
 */
export function deletePost(id, author, isAdmin) {
  try {
    const posts = _getPosts();
    const index = posts.findIndex((p) => p.id === id);
    if (index === -1) {
      return { success: false, error: 'Post not found' };
    }

    if (posts[index].author !== author && !isAdmin) {
      return { success: false, error: 'You do not have permission to delete this post' };
    }

    posts.splice(index, 1);
    _savePosts(posts);

    return { success: true };
  } catch (err) {
    return { success: false, error: err.message || 'Failed to delete post' };
  }
}

/**
 * Get all posts sorted by created_at descending (newest first).
 * @returns {{ success: boolean, data: Array }}
 */
export function getPosts() {
  try {
    const posts = _getPosts();
    const sorted = posts.sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
    return { success: true, data: sorted };
  } catch (err) {
    return { success: false, data: [], error: err.message || 'Failed to get posts' };
  }
}

/**
 * Get a single post by its ID.
 * @param {string} id
 * @returns {{ success: boolean, data?: object, error?: string }}
 */
export function getPostById(id) {
  try {
    const posts = _getPosts();
    const post = posts.find((p) => p.id === id);
    if (!post) {
      return { success: false, error: 'Post not found' };
    }
    return { success: true, data: post };
  } catch (err) {
    return { success: false, error: err.message || 'Failed to get post' };
  }
}

/**
 * Get the latest N posts sorted by created_at descending.
 * @param {number} count — number of posts to return.
 * @returns {{ success: boolean, data: Array }}
 */
export function getLatestPosts(count) {
  try {
    const posts = _getPosts();
    const sorted = posts.sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
    return { success: true, data: sorted.slice(0, count) };
  } catch (err) {
    return { success: false, data: [], error: err.message || 'Failed to get latest posts' };
  }
}
