import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Box, Button, Typography } from '@mui/material';
import api from '../utils/api';
import { ROUTES } from '../config/appConfig';
import LoadingScreen from '../Components/Common/LoadingScreen';

// Branding, login text, footer and role/status labels — all loaded from
// GET /api/config/app so none of it is hardcoded in the client.
const AppConfigContext = createContext(null);

export const useAppConfig = () => useContext(AppConfigContext);

export function AppConfigProvider({ children }) {
  const [config, setConfig] = useState(null);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    try {
      setError(null);
      const res = await api.get('/config/app');
      setConfig(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const value = useMemo(() => {
    if (!config) return null;
    const find = (list, v) => (list || []).find((i) => i.value === v);
    return {
      ...config,
      roleLabel: (role) => find(config.roles, role)?.label || role || '',
      statusLabel: (status) => find(config.tankStatuses, status)?.label || status || '',
      homePathFor: (role) => find(config.roles, role)?.homePath || ROUTES.login,
    };
  }, [config]);

  if (error) {
    return (
      <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center', p: 3 }}>
        <Box sx={{ textAlign: 'center' }}>
          <Typography color="error" sx={{ mb: 2 }}>{error}</Typography>
          <Button variant="contained" onClick={load}>Retry</Button>
        </Box>
      </Box>
    );
  }

  if (!value) return <LoadingScreen fullScreen />;

  return <AppConfigContext.Provider value={value}>{children}</AppConfigContext.Provider>;
}
