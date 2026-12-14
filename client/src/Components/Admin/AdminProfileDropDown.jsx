import React, { useState } from "react";
import {
  Avatar,
  Box,
  Chip,
  Divider,
  IconButton,
  ListItemIcon,
  Menu,
  MenuItem,
  Stack,
  Typography,
} from "@mui/material";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import LockResetIcon from "@mui/icons-material/LockReset";
import LogoutIcon from "@mui/icons-material/Logout";

import { useNavigate } from "react-router-dom";
import { decryptData } from "../../Screens/localStorageUtils";
import { useAppConfig } from "../../context/AppConfigContext";
import { roleColor } from "../../theme/theme";
import { ROUTES } from "../../config/appConfig";

const AdminProfileDropDown = () => {
  const [anchorEl, setAnchorEl] = useState(null);
  const navigate = useNavigate();
  const { roleLabel } = useAppConfig();

  // The signed-in user, as stored at login
  const user = decryptData()?.user || {};

  const open = Boolean(anchorEl);

  const handleOpen = (event) => setAnchorEl(event.currentTarget);
  const handleClose = () => setAnchorEl(null);

  const handleLogout = () => {
    handleClose();
    localStorage.clear();
    navigate(ROUTES.login);
  };

  const handleProfile = () => {
    handleClose();
    navigate(ROUTES.profile);
  };

  return (
    <div>
      <IconButton onClick={handleOpen} aria-label="Account menu" sx={{ p: 0.5 }}>
        <Avatar sx={{ width: 40, height: 40, bgcolor: "primary.main" }}>
          {user.name?.charAt(0).toUpperCase()}
        </Avatar>
      </IconButton>

      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        PaperProps={{ sx: { width: 260, mt: 1 } }}
      >
        {/* Header */}
        <Box sx={{ px: 2, py: 1.5 }}>
          <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
            <Typography fontWeight={700} noWrap>{user.name}</Typography>
            <Chip label={roleLabel(user.role)} size="small" color={roleColor(user.role)} />
          </Stack>
          <Typography variant="body2" color="text.secondary" noWrap>
            {user.email}
          </Typography>
        </Box>

        <Divider />

        <MenuItem onClick={handleProfile} sx={{ py: 1.2 }}>
          <ListItemIcon><AccountCircleIcon fontSize="small" /></ListItemIcon>
          Profile
        </MenuItem>

        <MenuItem onClick={handleProfile} sx={{ py: 1.2 }}>
          <ListItemIcon><LockResetIcon fontSize="small" color="warning" /></ListItemIcon>
          Change Password
        </MenuItem>

        <Divider />

        <MenuItem onClick={handleLogout} sx={{ py: 1.2, color: "error.main" }}>
          <ListItemIcon><LogoutIcon fontSize="small" color="error" /></ListItemIcon>
          Logout
        </MenuItem>
      </Menu>
    </div>
  );
};

export default AdminProfileDropDown;
