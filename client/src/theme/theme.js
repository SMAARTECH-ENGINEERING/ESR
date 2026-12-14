import { createTheme } from '@mui/material/styles';

// Single source of truth for colours, typography and component defaults.
const palette = {
  primary:   { main: '#2E3A8C', light: '#4F68A4', dark: '#1F2863', contrastText: '#ffffff' },
  secondary: { main: '#fe8740', contrastText: '#ffffff' },
  success:   { main: '#10b981', contrastText: '#ffffff' },
  error:     { main: '#ef4444', contrastText: '#ffffff' },
  warning:   { main: '#f59e0b', contrastText: '#ffffff' },
  info:      { main: '#2563eb', contrastText: '#ffffff' },
  background: { default: '#f5f7fb', paper: '#ffffff' },
  text: { primary: '#0f172a', secondary: '#64748b', disabled: '#94a3b8' },
  divider: '#e2e8f0',
  // Extra tokens used by charts and neutral states
  neutral: { main: '#94a3b8', light: '#cbd5e1', dark: '#64748b', contrastText: '#ffffff' },
  accent:  { main: '#6366f1', light: '#818cf8', dark: '#4f46e5', contrastText: '#ffffff' },
  chart:   { grid: '#e2e8f0', axis: '#64748b', surface: '#f8fbff' },
};

const theme = createTheme({
  palette,
  shape: { borderRadius: 10 },
  typography: {
    fontFamily: '"Nunito Sans", "Helvetica", "Arial", sans-serif',
    h4: { fontWeight: 800 },
    h5: { fontWeight: 700 },
    h6: { fontWeight: 700 },
    subtitle2: { fontWeight: 600 },
    button: { textTransform: 'none', fontWeight: 600 },
    overline: { fontWeight: 700, letterSpacing: '0.08em' },
  },
  components: {
    MuiButton: { defaultProps: { disableElevation: true } },
    MuiTextField: { defaultProps: { size: 'small', fullWidth: true } },
    MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
    MuiTableCell: {
      styleOverrides: {
        head: { fontWeight: 700, color: palette.text.secondary, backgroundColor: '#f8fafc', whiteSpace: 'nowrap' },
      },
    },
    MuiChip: { styleOverrides: { root: { fontWeight: 600 } } },
    MuiTooltip: { defaultProps: { arrow: true } },
  },
});

// Tank status → palette colour key (used by Chip `color` and charts)
const STATUS_COLOR = { online: 'success', offline: 'error', inactive: 'neutral' };
export const statusColor = (status) => STATUS_COLOR[status] || 'neutral';

// Role → Chip colour
const ROLE_COLOR = { admin: 'primary' };
export const roleColor = (role) => ROLE_COLOR[role] || 'default';

// IWCRCM transmission status → Chip colour
const TRANSMISSION_COLOR = { SUCCESS: 'success', PENDING: 'warning', SENT: 'info', FAILED: 'error' };
export const transmissionColor = (status) => TRANSMISSION_COLOR[status] || 'default';

export default theme;
