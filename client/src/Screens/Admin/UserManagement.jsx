import React, { useState, useMemo, useCallback, useEffect } from 'react';
import {
  Avatar, Box, Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle, IconButton,
  InputAdornment, MenuItem, Card, Stack, TextField, Tooltip, Typography,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import CloseIcon from '@mui/icons-material/Close';
import PersonIcon from '@mui/icons-material/Person';
import EmailIcon from '@mui/icons-material/Email';
import VpnKeyIcon from '@mui/icons-material/VpnKey';
import api from '../../utils/api';
import { VALIDATION } from '../../config/appConfig';
import { roleColor } from '../../theme/theme';
import { useAppConfig } from '../../context/AppConfigContext';
import { useNotify } from '../../context/NotifyContext';
import PageHeader from '../../Components/Common/PageHeader';
import DataTable from '../../Components/Common/DataTable';
import ConfirmDialog from '../../Components/Common/ConfirmDialog';

const fmtDate = (d) => new Date(d).toLocaleDateString();

const adornment = (icon) => ({ startAdornment: <InputAdornment position="start">{icon}</InputAdornment> });

function UserManagement() {
  const notify = useNotify();
  const { roles, roleLabel } = useAppConfig();

  // New users get the least-privileged role by default (last in the server's list)
  const defaultRole = roles[roles.length - 1]?.value || '';
  const emptyForm = useMemo(() => ({ name: '', email: '', password: '', role: defaultRole }), [defaultRole]);

  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get('/auth/users');
      setUsers(res.data.data || []);
    } catch {
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const filteredUsers = useMemo(() => {
    if (!search) return users;
    const q = search.toLowerCase();
    return users.filter(
      (u) => u.name?.toLowerCase().includes(q) || u.email?.toLowerCase().includes(q) || u.role?.toLowerCase().includes(q)
    );
  }, [users, search]);

  const validateForm = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Name is required';
    if (!form.email.trim() || !/\S+@\S+\.\S+/.test(form.email)) errs.email = 'Valid email required';
    if (!editingUser && form.password.length < VALIDATION.passwordMinLength) errs.password = `Minimum ${VALIDATION.passwordMinLength} characters`;
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const openAddModal = () => {
    setEditingUser(null);
    setForm(emptyForm);
    setFormErrors({});
    setShowModal(true);
  };

  const openEditModal = (user) => {
    setEditingUser(user);
    setForm({ name: user.name, email: user.email, password: '', role: user.role });
    setFormErrors({});
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    try {
      setSubmitting(true);
      if (editingUser) {
        const payload = { name: form.name, role: form.role };
        if (form.password) payload.password = form.password;
        await api.put(`/auth/users/${editingUser._id}`, payload);
        notify.success('User updated successfully.');
      } else {
        await api.post('/auth/register', form);
        notify.success('User created successfully.');
      }
      setShowModal(false);
      fetchUsers();
    } catch (err) {
      notify.error(err.response?.data?.message || 'Operation failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    try {
      setDeleting(true);
      await api.delete(`/auth/users/${deleteTarget._id}`);
      notify.success('User deleted.');
      setDeleteTarget(null);
      fetchUsers();
    } catch (err) {
      notify.error(err.response?.data?.message || 'Delete failed.');
    } finally {
      setDeleting(false);
    }
  };

  const setField = (name, value) => setForm((p) => ({ ...p, [name]: value }));

  const columns = [
    {
      id: 'name',
      label: 'Name',
      sortValue: (r) => r.name,
      render: (r) => (
        <Stack direction="row" spacing={1} alignItems="center">
          <Avatar sx={{ width: 32, height: 32, fontSize: 13, bgcolor: 'primary.main' }}>{r.name?.charAt(0).toUpperCase()}</Avatar>
          <Typography variant="body2" fontWeight={700}>{r.name}</Typography>
        </Stack>
      ),
    },
    {
      id: 'email',
      label: 'Email',
      sortValue: (r) => r.email,
      render: (r) => (
        <Stack direction="row" spacing={0.5} alignItems="center" sx={{ color: 'text.secondary' }}>
          <EmailIcon sx={{ fontSize: 14 }} />
          <Typography variant="body2">{r.email}</Typography>
        </Stack>
      ),
    },
    { id: 'role', label: 'Role', sortValue: (r) => r.role, render: (r) => <Chip label={roleLabel(r.role)} color={roleColor(r.role)} size="small" /> },
    { id: 'createdAt', label: 'Joined', sortValue: (r) => r.createdAt, render: (r) => <Typography variant="caption" color="text.secondary">{fmtDate(r.createdAt)}</Typography> },
    {
      id: 'actions',
      label: 'Actions',
      render: (r) => (
        <Stack direction="row" spacing={0.5}>
          <Tooltip title="Edit">
            <IconButton size="small" color="warning" onClick={() => openEditModal(r)}><EditIcon fontSize="small" /></IconButton>
          </Tooltip>
          <Tooltip title="Delete">
            <IconButton size="small" color="error" onClick={() => setDeleteTarget(r)}><DeleteIcon fontSize="small" /></IconButton>
          </Tooltip>
        </Stack>
      ),
    },
  ];

  return (
    <Box>
      <PageHeader
        title="User Management"
        subtitle={`${users.length} registered users`}
        actions={(
          <>
            <TextField
              placeholder="Search users..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              sx={{ width: { xs: '100%', sm: 240 }, bgcolor: 'background.paper' }}
              InputProps={adornment(<SearchIcon fontSize="small" />)}
            />
            <Button variant="contained" startIcon={<AddIcon />} onClick={openAddModal}>Add User</Button>
          </>
        )}
      />

      <Card variant="outlined">
        <DataTable
          columns={columns}
          rows={filteredUsers}
          loading={loading}
          emptyText="No users found."
        />
      </Card>

      {/* Add / Edit Dialog */}
      <Dialog open={showModal} onClose={() => setShowModal(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          {editingUser ? 'Edit User' : 'Add New User'}
          <IconButton onClick={() => setShowModal(false)} aria-label="Close"><CloseIcon /></IconButton>
        </DialogTitle>

        <Box component="form" onSubmit={handleSubmit} noValidate>
          <DialogContent dividers>
            <Stack spacing={2}>
              <TextField
                label="Full Name"
                value={form.name}
                onChange={(e) => setField('name', e.target.value)}
                error={!!formErrors.name}
                helperText={formErrors.name}
                InputProps={adornment(<PersonIcon fontSize="small" />)}
              />
              <TextField
                label="Email"
                type="email"
                value={form.email}
                onChange={(e) => setField('email', e.target.value)}
                disabled={!!editingUser}
                error={!!formErrors.email}
                helperText={formErrors.email}
                InputProps={adornment(<EmailIcon fontSize="small" />)}
              />
              <TextField
                label={editingUser ? 'New Password (leave blank to keep)' : 'Password'}
                type="password"
                autoComplete="new-password"
                value={form.password}
                onChange={(e) => setField('password', e.target.value)}
                error={!!formErrors.password}
                helperText={formErrors.password}
                InputProps={adornment(<VpnKeyIcon fontSize="small" />)}
              />
              <TextField select label="Role" value={form.role} onChange={(e) => setField('role', e.target.value)}>
                {roles.map((r) => <MenuItem key={r.value} value={r.value}>{r.label}</MenuItem>)}
              </TextField>
            </Stack>
          </DialogContent>

          <DialogActions sx={{ px: 3, py: 2 }}>
            <Button color="inherit" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={submitting}>
              {submitting ? 'Saving...' : editingUser ? 'Update User' : 'Create User'}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete User?"
        message={deleteTarget ? `"${deleteTarget.name}" (${deleteTarget.email}) will be removed.` : ''}
        confirmLabel="Yes, delete"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </Box>
  );
}

export default UserManagement;
