/**
 * User Manager — manages the 'users' localStorage key.
 * Pure JS, no React. All public functions return {success, data?, error?}.
 */

const USERS_KEY = 'users';
const USERNAME_REGEX = /^[a-zA-Z0-9]{3,20}$/;
const MIN_PASSWORD_LENGTH = 6;

/**
 * Internal helper: read the raw users array from localStorage.
 * @returns {Array} The users array, or an empty array on failure.
 */
function _getUsers() {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    if (!raw) {
      return [];
    }
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

/**
 * Internal helper: write the users array to localStorage.
 * @param {Array} users
 * @throws {Error} If localStorage write fails.
 */
function _saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

/**
 * Strip the password field from a user object for safe external return.
 * @param {object} user
 * @returns {object} User without the password field.
 */
function _sanitizeUser(user) {
  const { password, ...safe } = user;
  return safe;
}

/**
 * Register a new user with role 'user'.
 * @param {string} username — 3-20 alphanumeric characters.
 * @param {string} password — minimum 6 characters.
 * @returns {{ success: boolean, data?: object, error?: string }}
 */
export function register(username, password) {
  try {
    if (!username || !USERNAME_REGEX.test(username)) {
      return {
        success: false,
        error: 'Username must be 3-20 alphanumeric characters',
      };
    }

    if (!password || password.length < MIN_PASSWORD_LENGTH) {
      return {
        success: false,
        error: 'Password must be at least 6 characters',
      };
    }

    const users = _getUsers();
    const exists = users.some(
      (u) => u.username.toLowerCase() === username.toLowerCase()
    );
    if (exists) {
      return { success: false, error: 'Username already exists' };
    }

    const newUser = {
      username,
      password,
      role: 'user',
      avatar: username[0].toUpperCase(),
    };

    users.push(newUser);
    _saveUsers(users);

    return { success: true, data: _sanitizeUser(newUser) };
  } catch (err) {
    return { success: false, error: err.message || 'Registration failed' };
  }
}

/**
 * Admin-only user creation with a specified role.
 * @param {string} username — 3-20 alphanumeric characters.
 * @param {string} password — minimum 6 characters.
 * @param {string} role — must be 'admin' or 'user'.
 * @returns {{ success: boolean, data?: object, error?: string }}
 */
export function createUser(username, password, role) {
  try {
    if (!username || !USERNAME_REGEX.test(username)) {
      return {
        success: false,
        error: 'Username must be 3-20 alphanumeric characters',
      };
    }

    if (!password || password.length < MIN_PASSWORD_LENGTH) {
      return {
        success: false,
        error: 'Password must be at least 6 characters',
      };
    }

    if (role !== 'admin' && role !== 'user') {
      return { success: false, error: 'Role must be "admin" or "user"' };
    }

    const users = _getUsers();
    const exists = users.some(
      (u) => u.username.toLowerCase() === username.toLowerCase()
    );
    if (exists) {
      return { success: false, error: 'Username already exists' };
    }

    const newUser = {
      username,
      password,
      role,
      avatar: username[0].toUpperCase(),
    };

    users.push(newUser);
    _saveUsers(users);

    return { success: true, data: _sanitizeUser(newUser) };
  } catch (err) {
    return { success: false, error: err.message || 'User creation failed' };
  }
}

/**
 * Delete a user by username. Cannot delete the default 'admin' account.
 * @param {string} username
 * @returns {{ success: boolean, error?: string }}
 */
export function deleteUser(username) {
  try {
    if (username === 'admin') {
      return { success: false, error: 'Cannot delete the default admin account' };
    }

    const users = _getUsers();
    const index = users.findIndex((u) => u.username === username);
    if (index === -1) {
      return { success: false, error: 'User not found' };
    }

    users.splice(index, 1);
    _saveUsers(users);

    return { success: true };
  } catch (err) {
    return { success: false, error: err.message || 'Delete failed' };
  }
}

/**
 * Get all users (without passwords).
 * @returns {{ success: boolean, data: Array }}
 */
export function getUsers() {
  try {
    const users = _getUsers();
    return { success: true, data: users.map(_sanitizeUser) };
  } catch (err) {
    return { success: false, data: [], error: err.message || 'Failed to get users' };
  }
}

/**
 * Get a single user by username (without password).
 * @param {string} username
 * @returns {{ success: boolean, data?: object, error?: string }}
 */
export function getUserByUsername(username) {
  try {
    const users = _getUsers();
    const user = users.find((u) => u.username === username);
    if (!user) {
      return { success: false, error: 'User not found' };
    }
    return { success: true, data: _sanitizeUser(user) };
  } catch (err) {
    return { success: false, error: err.message || 'Failed to get user' };
  }
}
