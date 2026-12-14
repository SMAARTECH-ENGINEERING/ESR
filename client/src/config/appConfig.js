// Client-side settings. Branding, text, menus and enum labels are NOT here —
// they are loaded from the server (see context/AppConfigContext).

export const API_URL = process.env.REACT_APP_API_URL || '';
export const API_BASE_URL = `${API_URL}/api`;
export const API_TIMEOUT_MS = 15000;

export const ROUTES = {
  login: '/',
  adminRoot: '/admin/',
  dashboard: '/admin/dashboard',
  tanks: '/admin/tanks',
  tankDetail: (id) => `/admin/tanks/${id}`,
  liveMonitor: '/admin/report',
  readings: '/admin/data',
  dailyReport: '/admin/reports/daily',
  weeklyReport: '/admin/reports/weekly',
  monthlyReport: '/admin/reports/monthly',
  users: '/admin/users',
  iwcrcm: '/admin/iwcrcm',
  profile: '/admin/profile',
};

// Auto-refresh intervals
export const REFRESH_MS = {
  dashboard: 60000,
  liveMonitor: 30000,
  iwcrcm: 60000,
  liveChart: 60000,
  clock: 1000,
};

export const TABLE = {
  rowsPerPageOptions: [10, 25, 50, 100],
  defaultRowsPerPage: 10,
  readingsRowsPerPage: 25,
};

export const LAYOUT = {
  drawerWidth: 264,
  appBarHeight: 64,
};

export const NOTIFY_AUTO_HIDE_MS = 3000;

// Dashboard charts show at most this many tanks
export const DASHBOARD_CHART_MAX_TANKS = 12;

// Tank detail chart ranges (keys are understood by GET /api/iot/chart/:id)
export const CHART_RANGES = [
  { key: 'day',     label: '1 Day',    title: 'Last 24 hours' },
  { key: 'week',    label: '1 Week',   title: 'Last 7 days' },
  { key: 'month',   label: '1 Month',  title: 'Last 30 days' },
  { key: '4months', label: '4 Months', title: 'Last 4 months' },
  { key: 'custom',  label: 'Custom' },
];
export const CHART_CUSTOM_MAX_DAYS = 120;

// Readings table quick date filters (`days` = how far back "From" goes; null = no date filter)
export const READINGS_QUICK_RANGES = [
  { key: 'today', label: 'Today',    days: 0 },
  { key: '7d',    label: '7 Days',   days: 6 },
  { key: '30d',   label: '30 Days',  days: 29 },
  { key: '4m',    label: '4 Months', days: 119 },
  { key: 'all',   label: 'All',      days: null },
];

export const MONTHLY_REPORT_YEARS_BACK = 5;

export const VALIDATION = {
  passwordMinLength: 8,
  iwcrcmIdPattern: /^[A-Z0-9]{1,11}$/,
  maxLongitude: 180,
  maxLatitude: 90,
};
