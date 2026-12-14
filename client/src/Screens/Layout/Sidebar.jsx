import React from 'react';
import { Box, Drawer, Stack, Typography } from '@mui/material';
import SidebarsContent from './SidebarsContent';
import { useAppConfig } from '../../context/AppConfigContext';
import { LAYOUT } from '../../config/appConfig';

import logo from '../../Assets/Logos/logo1.webp';

const Sidebar = ({ isOpen, isDesktop, toggleSidebar }) => {
  const { brand } = useAppConfig();

  return (
    <Drawer
      variant={isDesktop ? 'persistent' : 'temporary'}
      open={isOpen}
      onClose={toggleSidebar}
      ModalProps={{ keepMounted: true }}
      PaperProps={{ sx: { width: LAYOUT.drawerWidth, px: 2, py: 3 } }}
    >
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ px: 1, mb: 2 }}>
        <Stack direction="row" alignItems="center" spacing={1}>
          <Box component="img" src={logo} alt={brand.logoAlt} sx={{ width: 40, height: 40, objectFit: 'contain' }} />
          <Typography variant="h5" color="primary">{brand.name}</Typography>
        </Stack>
      </Stack>

      <SidebarsContent onNavigate={isDesktop ? undefined : toggleSidebar} />
    </Drawer>
  );
};

export default Sidebar;
