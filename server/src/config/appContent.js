// Content served to the web client by GET /api/config/* so the frontend
// carries no hardcoded branding, text or menu definitions.
// `icon` and `image` are keys — the client maps them to its bundled icons/images.

const env = process.env;

const brand = {
  name: env.APP_BRAND_NAME || 'SEPL',
  productName: env.APP_PRODUCT_NAME || 'STPL- WATER TANK',
  logoAlt: env.APP_LOGO_ALT || 'SEPL Logo',
};

const login = {
  heading: env.APP_LOGIN_HEADING || 'Welcome to our CRM',
  title: 'Log In Now',
  subtitle: 'Enter your details to proceed further',
  slideIntervalMs: 5000,
  slides: [
    {
      title: 'Smart Water Management System',
      description:
        'Monitor and control water distribution with real-time analytics, automated flow tracking, tank monitoring, and intelligent resource management for efficient operations.',
      image: 'waterManagement',
    },
    {
      title: 'Advanced ESR Storage Monitoring',
      description:
        'Track Elevated Storage Reservoir (ESR) levels, water capacity, inflow, outflow, and leakage detection with a centralized smart dashboard for better storage management.',
      image: 'storageMonitoring',
    },
    {
      title: 'Real-Time Data & Performance Insights',
      description:
        'Access live reports, consumption analytics, pump status, pressure monitoring, and operational insights to ensure smooth and reliable water supply management.',
      image: 'performanceInsights',
    },
  ],
};

const footer = {
  developerLabel: 'Design & Develop by',
  developerName: env.APP_DEVELOPER_NAME || 'Jagadish Behera',
  developerUrl: env.APP_DEVELOPER_URL || 'https://www.linkedin.com/in/jagadish-behera-957635217/',
};

// Must stay in sync with the `role` enum in modules/auth/auth.model.js
const roles = [
  { value: 'admin',        label: 'Administrator', homePath: '/admin/dashboard' },
  { value: 'control_room', label: 'Control Room',  homePath: '/admin/report' },
];

// Must stay in sync with the `status` enum in modules/tanks/tank.model.js
const tankStatuses = [
  { value: 'online',   label: 'Online' },
  { value: 'offline',  label: 'Offline' },
  { value: 'inactive', label: 'Inactive' },
];

// Sidebar menu. `roles` controls who sees an item; children inherit their parent's roles.
const menu = [
  { key: 'dashboard', label: 'Dashboard', path: '/admin/dashboard', icon: 'dashboard', roles: ['admin'] },
  {
    key: 'tank-management',
    label: 'Tank Management',
    icon: 'tank',
    roles: ['admin'],
    children: [
      { key: 'all-tanks',    label: 'All Tanks',    path: '/admin/tanks',  icon: 'tank' },
      { key: 'live-monitor', label: 'Live Monitor', path: '/admin/report', icon: 'chart' },
      { key: 'all-readings', label: 'All Readings', path: '/admin/data',   icon: 'list' },
    ],
  },
  { key: 'live-monitoring', label: 'Live Monitoring', path: '/admin/report', icon: 'live', roles: ['control_room'] },
  {
    key: 'reports',
    label: 'Reports',
    icon: 'report',
    roles: ['admin', 'control_room'],
    children: [
      { key: 'daily-report',   label: 'Daily Report',   path: '/admin/reports/daily',   icon: 'day' },
      { key: 'weekly-report',  label: 'Weekly Report',  path: '/admin/reports/weekly',  icon: 'week' },
      { key: 'monthly-report', label: 'Monthly Report', path: '/admin/reports/monthly', icon: 'month' },
    ],
  },
  { key: 'users',   label: 'Users',      path: '/admin/users',   icon: 'users',  roles: ['admin'] },
  { key: 'iwcrcm',  label: 'IWCRCM',     path: '/admin/iwcrcm',  icon: 'send',   roles: ['admin'] },
  { key: 'profile', label: 'My Profile', path: '/admin/profile', icon: 'person', roles: ['admin', 'control_room'] },
];

module.exports = { brand, login, footer, roles, tankStatuses, menu };
