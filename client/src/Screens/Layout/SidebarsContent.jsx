import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Alert, Button, Collapse, List, ListItemButton, ListItemIcon, ListItemText, Skeleton, Stack,
} from '@mui/material';
import ExpandLess from '@mui/icons-material/ExpandLess';
import ExpandMore from '@mui/icons-material/ExpandMore';
import useMenu from '../../hooks/useMenu';
import { getMenuIcon } from '../../config/iconRegistry';

const itemSx = {
  borderRadius: 2,
  mb: 0.5,
  color: 'text.secondary',
  '& .MuiListItemIcon-root': { minWidth: 36, color: 'inherit' },
  '& .MuiListItemText-primary': { fontWeight: 600, fontSize: 14 },
  '&:hover': { bgcolor: 'primary.light', color: 'primary.contrastText' },
  '&.Mui-selected, &.Mui-selected:hover': { bgcolor: 'primary.main', color: 'primary.contrastText' },
};

function MenuEntry({ item, selected, onClick, nested = false, trailing }) {
  const Icon = getMenuIcon(item.icon);
  return (
    <ListItemButton selected={selected} onClick={onClick} sx={{ ...itemSx, ...(nested && { ml: 1.5 }) }}>
      <ListItemIcon><Icon fontSize={nested ? 'small' : 'medium'} /></ListItemIcon>
      <ListItemText primary={item.label} />
      {trailing}
    </ListItemButton>
  );
}

// Menu items come from the server (GET /api/config/menu), already filtered for the user's role.
const SidebarsContent = ({ onNavigate }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { items, loading, error, reload } = useMenu();

  const hasActiveChild = (item) => item.children?.some((c) => location.pathname.startsWith(c.path));

  const [openMenus, setOpenMenus] = useState({});

  // Auto-open the parent of the active screen
  useEffect(() => {
    setOpenMenus((prev) => {
      const next = { ...prev };
      items.forEach((item) => { if (hasActiveChild(item)) next[item.key] = true; });
      return next;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname, items]);

  const go = (path) => {
    navigate(path);
    if (onNavigate) onNavigate();
  };

  if (loading) {
    return (
      <Stack spacing={1} sx={{ mt: 1 }}>
        {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} variant="rounded" height={44} />)}
      </Stack>
    );
  }

  if (error) {
    return (
      <Alert severity="error" action={<Button color="inherit" size="small" onClick={reload}>Retry</Button>}>
        {error}
      </Alert>
    );
  }

  return (
    <List component="nav" disablePadding>
      {items.map((item) => {
        const hasChildren = item.children?.length > 0;
        const isOpen = !!openMenus[item.key];

        if (!hasChildren) {
          return (
            <MenuEntry
              key={item.key}
              item={item}
              selected={location.pathname === item.path}
              onClick={() => go(item.path)}
            />
          );
        }

        return (
          <React.Fragment key={item.key}>
            <MenuEntry
              item={item}
              selected={false}
              onClick={() => setOpenMenus((prev) => ({ ...prev, [item.key]: !prev[item.key] }))}
              trailing={isOpen ? <ExpandLess fontSize="small" /> : <ExpandMore fontSize="small" />}
            />
            <Collapse in={isOpen} timeout="auto" unmountOnExit>
              <List component="div" disablePadding>
                {item.children.map((child) => (
                  <MenuEntry
                    key={child.key}
                    item={child}
                    nested
                    selected={location.pathname === child.path}
                    onClick={() => go(child.path)}
                  />
                ))}
              </List>
            </Collapse>
          </React.Fragment>
        );
      })}
    </List>
  );
};

export default SidebarsContent;
