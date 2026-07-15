import { useState, useEffect, useCallback } from 'react';
import PropTypes from 'prop-types';
import { DashboardLayout } from '../components/layout/DashboardLayout';
import { DataTable } from '../components/common/DataTable';
import { Modal } from '../components/common/Modal';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { Avatar } from '../components/common/Avatar';
import { StatusBadge } from '../components/common/StatusBadge';
import { FormField } from '../components/common/FormField';
import { Button } from '../components/common/Button';
import { Alert } from '../components/common/Alert';
import { Plus, Trash } from '../components/common/Icons';
import { useToast } from '../contexts/ToastContext';
import { getUsers, createUser, deleteUser } from '../services/userManager';

const USERNAME_REGEX = /^[a-zA-Z0-9]{3,20}$/;
const MIN_PASSWORD_LENGTH = 6;

const ROLE_OPTIONS = [
  { value: 'user', label: 'User' },
  { value: 'admin', label: 'Admin' },
];

/**
 * UserManagementPage — admin-only page for managing users.
 * Lists all users in a DataTable with create and delete actions.
 */
export function UserManagementPage({ user, onLogout }) {
  const { addToast } = useToast();

  /* ---- User list state ---- */
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  /* ---- Create modal state ---- */
  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({ username: '', password: '', role: 'user' });
  const [createErrors, setCreateErrors] = useState({});
  const [createApiError, setCreateApiError] = useState('');
  const [createLoading, setCreateLoading] = useState(false);

  /* ---- Delete confirm state ---- */
  const [deleteTarget, setDeleteTarget] = useState(null);

  /* ---- Load users ---- */
  const loadUsers = useCallback(() => {
    setLoading(true);
    setLoadError(null);
    try {
      const result = getUsers();
      if (result.success) {
        setUsers(result.data || []);
      } else {
        setLoadError(result.error || 'Failed to load users');
        setUsers([]);
      }
    } catch (err) {
      setLoadError(err.message || 'An unexpected error occurred');
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  /* ---- Create user ---- */
  function validateCreateForm() {
    const next = {};
    if (!createForm.username || !USERNAME_REGEX.test(createForm.username)) {
      next.username = 'Username must be 3-20 alphanumeric characters';
    }
    if (!createForm.password || createForm.password.length < MIN_PASSWORD_LENGTH) {
      next.password = 'Password must be at least 6 characters';
    }
    if (!createForm.role) {
      next.role = 'Role is required';
    }
    return next;
  }

  function handleCreateSubmit(e) {
    e.preventDefault();
    setCreateApiError('');

    const fieldErrors = validateCreateForm();
    setCreateErrors(fieldErrors);
    if (Object.keys(fieldErrors).length > 0) {
      return;
    }

    setCreateLoading(true);
    try {
      const result = createUser(createForm.username.trim(), createForm.password, createForm.role);
      if (result.success) {
        addToast(`User "${createForm.username.trim()}" created successfully`, 'success');
        setCreateOpen(false);
        resetCreateForm();
        loadUsers();
      } else {
        setCreateApiError(result.error || 'Failed to create user');
      }
    } catch (err) {
      setCreateApiError(err.message || 'An unexpected error occurred');
    } finally {
      setCreateLoading(false);
    }
  }

  function resetCreateForm() {
    setCreateForm({ username: '', password: '', role: 'user' });
    setCreateErrors({});
    setCreateApiError('');
    setCreateLoading(false);
  }

  function handleCreateClose() {
    setCreateOpen(false);
    resetCreateForm();
  }

  /* ---- Delete user ---- */
  function handleDeleteConfirm() {
    if (!deleteTarget) return;

    try {
      const result = deleteUser(deleteTarget);
      if (result.success) {
        addToast(`User "${deleteTarget}" deleted successfully`, 'success');
        loadUsers();
      } else {
        addToast(result.error || 'Failed to delete user', 'error');
      }
    } catch (err) {
      addToast(err.message || 'An unexpected error occurred', 'error');
    } finally {
      setDeleteTarget(null);
    }
  }

  /* ---- Table columns ---- */
  const columns = [
    {
      key: 'avatar',
      label: 'Avatar',
      sortable: false,
      render: (_val, row) => (
        <Avatar username={row.username} role={row.role} size="sm" />
      ),
    },
    {
      key: 'username',
      label: 'Username',
      sortable: true,
    },
    {
      key: 'role',
      label: 'Role',
      sortable: true,
      render: (val) => (
        <StatusBadge variant={val === 'admin' ? 'info' : 'neutral'}>
          {val}
        </StatusBadge>
      ),
    },
  ];

  /* ---- Row actions ---- */
  function renderActions(row) {
    const isDefaultAdmin = row.username === 'admin';
    const isSelf = row.username === user.username;
    const canDelete = !isDefaultAdmin && !isSelf;

    return (
      <Button
        variant="ghost"
        size="sm"
        disabled={!canDelete}
        onClick={() => setDeleteTarget(row.username)}
        aria-label={`Delete user ${row.username}`}
        title={
          isDefaultAdmin
            ? 'Cannot delete default admin'
            : isSelf
              ? 'Cannot delete yourself'
              : `Delete ${row.username}`
        }
      >
        <Trash size={16} />
      </Button>
    );
  }

  return (
    <DashboardLayout user={user} onLogout={onLogout}>
      {/* Page header */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-semibold text-foreground">
          User Management
        </h1>
        <Button variant="primary" size="md" onClick={() => setCreateOpen(true)}>
          <Plus size={16} />
          Add User
        </Button>
      </div>

      {/* Users table */}
      <DataTable
        columns={columns}
        data={users}
        loading={loading}
        error={loadError}
        onRetry={loadUsers}
        searchable
        searchPlaceholder="Search users..."
        actions={renderActions}
        emptyMessage="No users found"
      />

      {/* Create User Modal */}
      <Modal
        isOpen={createOpen}
        onClose={handleCreateClose}
        title="Create User"
        size="sm"
      >
        {createApiError && (
          <Alert
            variant="error"
            onDismiss={() => setCreateApiError('')}
            className="mb-4"
          >
            {createApiError}
          </Alert>
        )}

        <form onSubmit={handleCreateSubmit} noValidate className="flex flex-col gap-4">
          <FormField
            label="Username"
            id="create-username"
            type="text"
            required
            placeholder="3-20 alphanumeric characters"
            value={createForm.username}
            onChange={(e) =>
              setCreateForm((prev) => ({ ...prev, username: e.target.value }))
            }
            error={createErrors.username}
          />

          <FormField
            label="Password"
            id="create-password"
            type="password"
            required
            placeholder="Minimum 6 characters"
            value={createForm.password}
            onChange={(e) =>
              setCreateForm((prev) => ({ ...prev, password: e.target.value }))
            }
            error={createErrors.password}
          />

          <FormField
            label="Role"
            id="create-role"
            type="select"
            required
            value={createForm.role}
            onChange={(e) =>
              setCreateForm((prev) => ({ ...prev, role: e.target.value }))
            }
            options={ROLE_OPTIONS}
            error={createErrors.role}
          />

          <div className="flex items-center justify-end gap-3 pt-2">
            <Button
              variant="secondary"
              size="md"
              onClick={handleCreateClose}
              type="button"
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="md"
              type="submit"
              loading={createLoading}
            >
              Create User
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete User"
        message={`Are you sure you want to delete "${deleteTarget}"? This action cannot be undone.`}
        confirmLabel="Delete"
        variant="danger"
      />
    </DashboardLayout>
  );
}

UserManagementPage.propTypes = {
  user: PropTypes.shape({
    username: PropTypes.string.isRequired,
    role: PropTypes.string.isRequired,
    avatar: PropTypes.string,
  }).isRequired,
  onLogout: PropTypes.func.isRequired,
};
