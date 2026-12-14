import React, { useEffect, useState } from 'react';
import { AppBar, Box, Chip, IconButton, Toolbar } from '@mui/material';
import MenuOpenIcon from '@mui/icons-material/MenuOpen';
import AccessTimeIcon from '@mui/icons-material/AccessTime';

import AdminProfileDropDown from '../../Components/Admin/AdminProfileDropDown';
import { LAYOUT, REFRESH_MS } from '../../config/appConfig';

const Navbar = ({ toggleSidebar }) => {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, REFRESH_MS.clock);

    return () => clearInterval(timer);
  }, []);

  return (
    <AppBar
      position="sticky"
      color="inherit"
      elevation={0}
      sx={{ bgcolor: 'background.paper', borderBottom: 1, borderColor: 'divider' }}
    >
      <Toolbar sx={{ minHeight: LAYOUT.appBarHeight, gap: 2 }}>
        {/* Sidebar Toggle */}
        <IconButton edge="start" onClick={toggleSidebar} aria-label="Toggle menu">
          <MenuOpenIcon />
        </IconButton>

        {/* Time */}
        <Chip
          icon={<AccessTimeIcon />}
          label={currentTime.toLocaleTimeString()}
          variant="outlined"
          sx={{ display: { xs: 'none', sm: 'inline-flex' } }}
        />

        <Box sx={{ flexGrow: 1 }} />

        {/* Profile */}
        <AdminProfileDropDown />
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
