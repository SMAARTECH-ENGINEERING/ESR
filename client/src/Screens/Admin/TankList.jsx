import React, { useState, useMemo, useCallback, useEffect } from 'react';
import {
  Box, Button, Checkbox, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel, IconButton,
  InputAdornment, MenuItem, Card, Stack, TextField, Tooltip, Typography,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import VisibilityIcon from '@mui/icons-material/Visibility';
import CloseIcon from '@mui/icons-material/Close';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import { ROUTES, TABLE, VALIDATION } from '../../config/appConfig';
import { useAppConfig } from '../../context/AppConfigContext';
import { useNotify } from '../../context/NotifyContext';
import PageHeader from '../../Components/Common/PageHeader';
import DataTable from '../../Components/Common/DataTable';
import ConfirmDialog from '../../Components/Common/ConfirmDialog';
import StatusChip from '../../Components/Common/StatusChip';

const DEFAULT_STATUS = 'inactive';
const emptyIwcrcm = { enabled: false, deviceId: '', longitude: '', latitude: '' };
const emptyForm = { tankName: '', deviceId: '', location: '', status: DEFAULT_STATUS, iwcrcm: emptyIwcrcm };

const TANK_FIELDS = [
  { label: 'Tank Name', name: 'tankName' },
  { label: 'Device ID', name: 'deviceId' },
  { label: 'Location', name: 'location' },
];

const IWCRCM_FIELDS = [
  { label: 'IWCRCM Device ID', name: 'deviceId', err: 'iwcrcmDeviceId', hint: 'Issued by the department', wide: true },
  { label: 'Longitude', name: 'longitude', err: 'iwcrcmLongitude', type: 'number' },
  { label: 'Latitude', name: 'latitude', err: 'iwcrcmLatitude', type: 'number' },
];

const fmtLastSeen = (d) => (d ? new Date(d).toLocaleString() : 'Never');

// Form strings → API shape (empty inputs become null)
const toIwcrcmPayload = (iw) => ({
  enabled: !!iw.enabled,
  deviceId: iw.deviceId.trim().toUpperCase() || null,
  longitude: iw.longitude === '' ? null : Number(iw.longitude),
  latitude: iw.latitude === '' ? null : Number(iw.latitude),
});

function TankList() {
  const navigate = useNavigate();
  const notify = useNotify();
  const { tankStatuses } = useAppConfig();

  const [tanks, setTanks] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingTank, setEditingTank] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(TABLE.defaultRowsPerPage);
  const [total, setTotal] = useState(0);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchTanks = useCallback(async () => {
    try {
      setLoading(true);
      const params = { page, limit };
      if (statusFilter) params.status = statusFilter;
      const res = await api.get('/tanks', { params });
      setTanks(res.data.data || []);
      setTotal(res.data.pagination?.total || 0);
    } catch (err) {
      notify.error(err.response?.data?.message || 'Failed to fetch tanks.');
    } finally {
      setLoading(false);
    }
  }, [page, limit, statusFilter, notify]);

  useEffect(() => { fetchTanks(); }, [fetchTanks]);

  const filteredTanks = useMemo(() => {
    if (!search) return tanks;
    const q = search.toLowerCase();
    return tanks.filter(
      (t) =>
        t.tankName?.toLowerCase().includes(q) ||
        t.deviceId?.toLowerCase().includes(q) ||
        t.location?.toLowerCase().includes(q)
    );
  }, [tanks, search]);

  const validateForm = () => {
    const errs = {};
    if (!form.tankName.trim()) errs.tankName = 'Tank name is required';
    if (!form.deviceId.trim()) errs.deviceId = 'Device ID is required';
    if (!form.location.trim()) errs.location = 'Location is required';

    const iw = form.iwcrcm;
    const iwId = iw.deviceId.trim().toUpperCase();
    const { maxLongitude, maxLatitude } = VALIDATION;
    if (iwId && !VALIDATION.iwcrcmIdPattern.test(iwId)) errs.iwcrcmDeviceId = 'Must be 1-11 characters, A-Z and 0-9 only';
    if (iw.longitude !== '' && !(Math.abs(Number(iw.longitude)) <= maxLongitude)) errs.iwcrcmLongitude = `Longitude must be between -${maxLongitude} and ${maxLongitude}`;
    if (iw.latitude !== '' && !(Math.abs(Number(iw.latitude)) <= maxLatitude)) errs.iwcrcmLatitude = `Latitude must be between -${maxLatitude} and ${maxLatitude}`;
    if (iw.enabled) {
      if (!iwId) errs.iwcrcmDeviceId = 'Required when IWCRCM is enabled';
      if (iw.longitude === '') errs.iwcrcmLongitude = 'Required when IWCRCM is enabled';
      if (iw.latitude === '') errs.iwcrcmLatitude = 'Required when IWCRCM is enabled';
    }
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const openAddModal = () => {
    setEditingTank(null);
    setForm(emptyForm);
    setFormErrors({});
    setShowModal(true);
  };

  const openEditModal = (tank) => {
    setEditingTank(tank);
    const iw = tank.iwcrcm || {};
    setForm({
      tankName: tank.tankName,
      deviceId: tank.deviceId,
      location: tank.location,
      status: tank.status,
      iwcrcm: {
        enabled: !!iw.enabled,
        deviceId: iw.deviceId || '',
        longitude: iw.longitude ?? '',
        latitude: iw.latitude ?? '',
      },
    });
    setFormErrors({});
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    try {
      setSubmitting(true);
      const body = { ...form, iwcrcm: toIwcrcmPayload(form.iwcrcm) };
      if (editingTank) {
        await api.put(`/tanks/${editingTank._id}`, body);
        notify.success('Tank updated successfully.');
      } else {
        await api.post('/tanks', body);
        notify.success('Tank created successfully.');
      }
      setShowModal(false);
      fetchTanks();
    } catch (err) {
      notify.error(err.response?.data?.message || 'Operation failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    try {
      setDeleting(true);
      await api.delete(`/tanks/${deleteTarget._id}`);
      notify.success('Tank deleted.');
      setDeleteTarget(null);
      fetchTanks();
    } catch (err) {
      notify.error(err.response?.data?.message || 'Delete failed.');
    } finally {
      setDeleting(false);
    }
  };

  const setField = (name, value) => setForm((p) => ({ ...p, [name]: value }));
  const setIwcrcmField = (name, value) => setForm((p) => ({ ...p, iwcrcm: { ...p.iwcrcm, [name]: value } }));

  const columns = [
    { id: 'tankName', label: 'Tank Name', sortValue: (r) => r.tankName, render: (r) => <Typography variant="body2" fontWeight={700}>{r.tankName}</Typography> },
    { id: 'deviceId', label: 'Device ID', sortValue: (r) => r.deviceId, render: (r) => <Typography variant="caption" color="info.main" fontFamily="monospace">{r.deviceId}</Typography> },
    { id: 'location', label: 'Location', sortValue: (r) => r.location },
    { id: 'status', label: 'Status', sortValue: (r) => r.status, render: (r) => <StatusChip status={r.status} /> },
    { id: 'lastSeen', label: 'Last Seen', sortValue: (r) => r.lastSeen, render: (r) => <Typography variant="caption" color="text.secondary">{fmtLastSeen(r.lastSeen)}</Typography> },
    {
      id: 'actions',
      label: 'Actions',
      render: (r) => (
        <Stack direction="row" spacing={0.5}>
          <Tooltip title="View Live">
            <IconButton size="small" color="primary" onClick={() => navigate(ROUTES.tankDetail(r._id))}><VisibilityIcon fontSize="small" /></IconButton>
          </Tooltip>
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
        title="Tank Management"
        subtitle={`Total: ${total} tanks`}
        actions={(
          <>
            <TextField
              select
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
              SelectProps={{ displayEmpty: true }}
              sx={{ width: 150, bgcolor: 'background.paper' }}
            >
              <MenuItem value="">All Status</MenuItem>
              {tankStatuses.map((s) => <MenuItem key={s.value} value={s.value}>{s.label}</MenuItem>)}
            </TextField>

            <TextField
              placeholder="Search tanks..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              sx={{ width: { xs: '100%', sm: 240 }, bgcolor: 'background.paper' }}
              InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment> }}
            />


            <Button variant="contained" startIcon={<AddIcon />} onClick={openAddModal}>Add Tank</Button>
          </>
        )}
      />

      <Card variant="outlined">
        <DataTable
          columns={columns}
          rows={filteredTanks}
          loading={loading}
          emptyText="No tanks found. Add your first tank to get started."
          server={{
            page,
            rowsPerPage: limit,
            total,
            onPageChange: setPage,
            onRowsPerPageChange: (value) => { setLimit(value); setPage(1); },
          }}
        />
      </Card>

      {/* Add / Edit Dialog */}
      <Dialog open={showModal} onClose={() => setShowModal(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
          <Box>
            {editingTank ? 'Edit Tank' : 'Add New Tank'}
            <Typography variant="caption" color="text.secondary" display="block">
              Fields marked * are required
            </Typography>
          </Box>
          <IconButton onClick={() => setShowModal(false)} aria-label="Close"><CloseIcon /></IconButton>
        </DialogTitle>

        <Box component="form" onSubmit={handleSubmit} noValidate>
          <DialogContent dividers>
            {/* Tank details — two fields per row */}
            <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
              {TANK_FIELDS.map(({ label, name }) => (
                <TextField
                  key={name}
                  label={label}
                  required
                  value={form[name]}
                  onChange={(e) => setField(name, e.target.value)}
                  error={!!formErrors[name]}
                  helperText={formErrors[name]}
                />
              ))}

              <TextField select label="Status" value={form.status} onChange={(e) => setField('status', e.target.value)}>
                {tankStatuses.map((s) => <MenuItem key={s.value} value={s.value}>{s.label}</MenuItem>)}
              </TextField>
            </Box>

            {/* IWCRCM government reporting (optional) */}
            <Card
              variant="outlined"
              sx={(theme) => ({
                mt: 2.5,
                p: 2,
                ...(form.iwcrcm.enabled && {
                  borderColor: alpha(theme.palette.primary.main, 0.4),
                  bgcolor: alpha(theme.palette.primary.main, 0.04),
                }),
              })}
            >
              <FormControlLabel
                sx={{ alignItems: 'flex-start', mb: 1.5 }}
                control={(
                  <Checkbox
                    checked={form.iwcrcm.enabled}
                    onChange={(e) => setIwcrcmField('enabled', e.target.checked)}
                    sx={{ pt: 0.25 }}
                  />
                )}
                label={(
                  <Box>
                    <Typography variant="body2" fontWeight={700}>Send data to IWCRCM</Typography>
                    <Typography variant="caption" color="text.secondary">Hourly reporting to the government portal (optional)</Typography>
                  </Box>
                )}
              />

              <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
                {IWCRCM_FIELDS.map(({ label, name, err, type, hint, wide }) => (
                  <TextField
                    key={name}
                    label={label}
                    type={type || 'text'}
                    required={form.iwcrcm.enabled}
                    value={form.iwcrcm[name]}
                    onChange={(e) => setIwcrcmField(name, e.target.value)}
                    error={!!formErrors[err]}
                    helperText={formErrors[err] || hint}
                    inputProps={type === 'number' ? { step: 'any' } : undefined}
                    sx={{ bgcolor: 'background.paper', ...(wide && { gridColumn: { sm: 'span 2' } }) }}
                  />
                ))}
              </Box>
            </Card>
          </DialogContent>

          <DialogActions sx={{ px: 3, py: 2 }}>
            <Button color="inherit" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={submitting}>
              {submitting ? 'Saving...' : editingTank ? 'Update Tank' : 'Add Tank'}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete Tank?"
        message={deleteTarget ? `"${deleteTarget.tankName}" will be permanently removed.` : ''}
        confirmLabel="Yes, delete"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </Box>
  );
}

export default TankList;
