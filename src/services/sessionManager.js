/**
 * Session Manager — manages the 'session' localStorage key.
 * Pure JS, no React. All public functions return {success, data?, error?}.
 */

const SESSION_KEY = 'session';
const USERS_KEY = 'users';

/**
 * Authenticate a user by username and password.
 * Reads the 'users' array from localStorage, finds a match,
 * and stores the session object under the 'session' key.
 * @param {string} username
 * @param {string} password
 * @returns {{ success: boolean, data?: object, error?: string }}
 */
export function login(username, password) {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    if (!raw) {
      return { success: false, error: 'Invalid credentials' };
    }

    const users = JSON.parse(raw);
    const user = users.find(
      (u) => u.username === username && u.password === password
    );

    if (!user) {
      return { success: false, error: 'Invalid credentials' };
    }

    const session = {
      username: user.username,
      role: user.role,
      avatar: user.avatar,
    };

    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    return { success: true, data: session };
  } catch (err) {
    return { success: false, error: err.message || 'Login failed' };
  }
}

/**
 * Remove the current session from localStorage.
 * @returns {{ success: boolean, error?: string }}
 */
export function logout() {
  try {
    localStorage.removeItem(SESSION_KEY);
    return { success: true };
  } catch (err) {
    return { success: false, error: err.message || 'Logout failed' };
  }
}

/**
 * Read and parse the current session from localStorage.
 * @returns {object|null} The session object or null if none exists.
 */
export function getSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) {
      return null;
    }
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/**
 * Check whether a session currently exists.
 * @returns {boolean}
 */
export function isLoggedIn() {
  return getSession() !== null;
}

/**
 * Check whether the current session belongs to an admin user.
 * @returns {boolean}
 */
export function isAdmin() {
  const session = getSession();
  return session !== null && session.role === 'admin';
}
