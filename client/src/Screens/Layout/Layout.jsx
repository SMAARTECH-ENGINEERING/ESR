import React, { useEffect, useState } from 'react';
import { Box, useMediaQuery } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import Footer from './Footer';
import { LAYOUT } from '../../config/appConfig';

const Layout = ({ children }) => {
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'));
  const [isSidebarOpen, setSidebarOpen] = useState(isDesktop);

  // Open by default on desktop, closed (overlay) on small screens
  useEffect(() => { setSidebarOpen(isDesktop); }, [isDesktop]);

  const toggleSidebar = () => setSidebarOpen((open) => !open);

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      <Sidebar isOpen={isSidebarOpen} isDesktop={isDesktop} toggleSidebar={toggleSidebar} />
      <Box
        sx={{
          flexGrow: 1,
          minWidth: 0,
          display: 'flex',
          flexDirection: 'column',
          ml: isSidebarOpen && isDesktop ? `${LAYOUT.drawerWidth}px` : 0,
          transition: theme.transitions.create('margin-left', { duration: theme.transitions.duration.standard }),
        }}
      >
        <Navbar toggleSidebar={toggleSidebar} />
        <Box component="main" sx={{ flexGrow: 1, p: { xs: 2, md: 3 } }}>{children}</Box>
        <Footer />
      </Box>
    </Box>
  );
};

export default Layout;
