import { useState, useEffect } from 'react';
import {
  Avatar, Box, Button, Card, Chip, Divider, IconButton, InputAdornment, Paper, Stack, TextField, Typography,
} from '@mui/material';
import PersonIcon from '@mui/icons-material/Person';
import EmailIcon from '@mui/icons-material/Email';
import ShieldIcon from '@mui/icons-material/Shield';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import VpnKeyIcon from '@mui/icons-material/VpnKey';
import SaveIcon from '@mui/icons-material/Save';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import api from '../../utils/api';
import { decryptData } from '../localStorageUtils';
import { VALIDATION } from '../../config/appConfig';
import { roleColor } from '../../theme/theme';
import { useAppConfig } from '../../context/AppConfigContext';
import { useNotify } from '../../context/NotifyContext';
import PageHeader from '../../Components/Common/PageHeader';
import SectionCard from '../../Components/Common/SectionCard';
import LoadingScreen from '../../Components/Common/LoadingScreen';

const PASSWORD_FIELDS = [
  { label: 'Current Password', field: 'currentPassword', autoComplete: 'current-password' },
  { label: 'New Password', field: 'newPassword', autoComplete: 'new-password' },
  { label: 'Confirm New Password', field: 'confirmPassword', autoComplete: 'new-password' },
];

const emptyPasswordForm = { currentPassword: '', newPassword: '', confirmPassword: '' };

function InfoRow({ icon, children }) {
  return (
    <Stack direction="row" spacing={1.5} alignItems="center" sx={{ color: 'text.secondary', minWidth: 0 }}>
      {icon}
      <Typography variant="body2" noWrap>{children}</Typography>
    </Stack>
  );
}

export default function Profile() {
  const local = decryptData();
  const notify = useNotify();
  const { roleLabel } = useAppConfig();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [passwordForm, setPasswordForm] = useState(emptyPasswordForm);
  const [showPass, setShowPass] = useState({});
  const [pwdLoading, setPwdLoading] = useState(false);
  const [pwdErrors, setPwdErrors] = useState({});

  useEffect(() => {
    api.get('/auth/profile')
      .then((r) => setProfile(r.data.data))
      .catch(() => {
        if (local?.user) setProfile(local.user);
      })
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleShow = (field) => setShowPass((p) => ({ ...p, [field]: !p[field] }));

  const validatePwd = () => {
    const errs = {};
    if (!passwordForm.currentPassword) errs.currentPassword = 'Required';
    if (passwordForm.newPassword.length < VALIDATION.passwordMinLength) errs.newPassword = `Minimum ${VALIDATION.passwordMinLength} characters`;
    if (passwordForm.newPassword !== passwordForm.confirmPassword) errs.confirmPassword = 'Passwords do not match';
    setPwdErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (!validatePwd()) return;
    try {
      setPwdLoading(true);
      await api.put('/auth/password', {
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      notify.success('Password changed successfully.');
      setPasswordForm(emptyPasswordForm);
    } catch (err) {
      notify.error(err.response?.data?.message || 'Failed to change password.');
    } finally {
      setPwdLoading(false);
    }
  };

  if (loading) return <LoadingScreen />;

  const user = profile || local?.user || {};
  const role = roleLabel(user.role);

  const accountInfo = [
    { label: 'Full Name', value: user.name, icon: <PersonIcon sx={{ fontSize: 16 }} /> },
    { label: 'Email Address', value: user.email, icon: <EmailIcon sx={{ fontSize: 16 }} /> },
    { label: 'Role', value: role, icon: <ShieldIcon sx={{ fontSize: 16 }} /> },
    { label: 'Account ID', value: user._id || user.id, icon: <VpnKeyIcon sx={{ fontSize: 16 }} /> },
  ];

  return (
    <Box>
      <PageHeader title="My Profile" subtitle="View your account details and manage your password" />

      <Box sx={{ display: 'grid', gap: 3, alignItems: 'start', gridTemplateColumns: { xs: '1fr', lg: '1fr 2fr' } }}>

        {/* Profile Card */}
        <Card variant="outlined" sx={{ p: 3, textAlign: 'center' }}>
          <Avatar sx={{ width: 96, height: 96, mx: 'auto', mb: 2, bgcolor: 'primary.main' }}>
            <PersonIcon sx={{ fontSize: 48 }} />
          </Avatar>
          <Typography variant="h6">{user.name || '—'}</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>{user.email || '—'}</Typography>
          <Chip label={role || 'User'} color={roleColor(user.role)} size="small" />

          <Divider sx={{ my: 2.5 }} />

          <Stack spacing={1.5} sx={{ textAlign: 'left' }}>
            <InfoRow icon={<EmailIcon fontSize="small" />}>{user.email || '—'}</InfoRow>
            <InfoRow icon={<ShieldIcon fontSize="small" />}>{role || '—'}</InfoRow>
            {user.createdAt && (
              <InfoRow icon={<CalendarTodayIcon fontSize="small" />}>
                Joined {new Date(user.createdAt).toLocaleDateString()}
              </InfoRow>
            )}
          </Stack>
        </Card>

        {/* Right Column */}
        <Stack spacing={3}>
          <SectionCard title="Account Information">
            <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
              {accountInfo.map(({ label, value, icon }) => (
                <Paper key={label} variant="outlined" sx={{ p: 2, bgcolor: 'background.default', minWidth: 0 }}>
                  <Stack direction="row" spacing={1} alignItems="center" sx={{ color: 'text.disabled', mb: 0.5 }}>
                    {icon}
                    <Typography variant="overline" sx={{ lineHeight: 1.4 }}>{label}</Typography>
                  </Stack>
                  <Typography variant="body2" fontWeight={600} noWrap>{value || '—'}</Typography>
                </Paper>
              ))}
            </Box>
          </SectionCard>

          <SectionCard title="Change Password">
            <Stack component="form" onSubmit={handlePasswordChange} spacing={2} noValidate>
              {PASSWORD_FIELDS.map(({ label, field, autoComplete }) => (
                <TextField
                  key={field}
                  label={label}
                  type={showPass[field] ? 'text' : 'password'}
                  autoComplete={autoComplete}
                  value={passwordForm[field]}
                  onChange={(e) => setPasswordForm((p) => ({ ...p, [field]: e.target.value }))}
                  error={!!pwdErrors[field]}
                  helperText={pwdErrors[field]}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          edge="end"
                          size="small"
                          onClick={() => toggleShow(field)}
                          aria-label={showPass[field] ? 'Hide password' : 'Show password'}
                        >
                          {showPass[field] ? <VisibilityOffIcon fontSize="small" /> : <VisibilityIcon fontSize="small" />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
              ))}

              <Box>
                <Button type="submit" variant="contained" startIcon={<SaveIcon />} disabled={pwdLoading}>
                  {pwdLoading ? 'Saving...' : 'Update Password'}
                </Button>
              </Box>
            </Stack>
          </SectionCard>
        </Stack>
      </Box>
    </Box>
  );
}
