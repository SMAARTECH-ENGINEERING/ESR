import React from 'react';
import { Navigate } from 'react-router-dom';
import { decryptData } from '../Screens/localStorageUtils';
import { useAppConfig } from '../context/AppConfigContext';
import { ROUTES } from '../config/appConfig';

import Dashboard    from '../Screens/Admin/Dashboard';
import Master       from '../Screens/Admin/Master';
import Report       from '../Screens/Admin/Report';
import TankList     from '../Screens/Admin/TankList';
import TankDetail   from '../Screens/Admin/TankDetail';
import DailyReport  from '../Screens/Admin/DailyReport';
import WeeklyReport from '../Screens/Admin/WeeklyReport';
import MonthlyReport from '../Screens/Admin/MonthlyReport';
import Profile      from '../Screens/Admin/Profile';
import UserManagement from '../Screens/Admin/UserManagement';
import IwcrcmStatus from '../Screens/Admin/IwcrcmStatus';

import Login  from '../Screens/Auth/Login';

/**
 * Smart default redirect — sends each role to its own home screen
 * (home screens come from the server config).
 */
const DefaultRedirect = () => {
  const { homePathFor } = useAppConfig();
  return <Navigate to={homePathFor(decryptData()?.user?.role)} replace />;
};

/**
 * userRoutes
 * Each entry has an optional `roles` array.
 *   null  → any authenticated user
 *   ['admin']                → admin only
 *   ['admin','control_room'] → both roles
 */
const userRoutes = [
  // ── Default redirect (role-aware) ──────────────────────────────────
  { path: ROUTES.adminRoot,  exact: true, component: <DefaultRedirect />, roles: null },

  // ── Admin-only screens ─────────────────────────────────────────────
  { path: ROUTES.dashboard, component: <Dashboard />,       roles: ['admin'] },
  { path: ROUTES.tanks,     component: <TankList />,        roles: ['admin'] },

  // ── Tank detail: both roles (control_room needs it for live monitor) ─
  { path: ROUTES.tankDetail(':id'), component: <TankDetail />, roles: ['admin', 'control_room'] },

  // ── Live Monitoring: both roles (control_room's primary screen) ────
  { path: ROUTES.liveMonitor, component: <Report />,        roles: ['admin', 'control_room'] },

  // ── Reports: both roles ────────────────────────────────────────────
  { path: ROUTES.dailyReport,   component: <DailyReport />,   roles: ['admin', 'control_room'] },
  { path: ROUTES.weeklyReport,  component: <WeeklyReport />,  roles: ['admin', 'control_room'] },
  { path: ROUTES.monthlyReport, component: <MonthlyReport />, roles: ['admin', 'control_room'] },

  // ── Admin-only (data table + user management) ──────────────────────
  { path: ROUTES.readings, component: <Master />,         roles: ['admin'] },
  { path: ROUTES.users,    component: <UserManagement />, roles: ['admin'] },
  { path: ROUTES.iwcrcm,   component: <IwcrcmStatus />,   roles: ['admin'] },

  // ── Profile: both roles ────────────────────────────────────────────
  { path: ROUTES.profile, component: <Profile />, roles: ['admin', 'control_room'] },
];

const authRoutes = [
  { path: ROUTES.login, component: <Login /> },
];

export { userRoutes, authRoutes };
