import { useNavigate } from 'react-router-dom';
import { Box, Button, Stack, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import HomeIcon from '@mui/icons-material/Home';
import { decryptData } from './localStorageUtils';
import { useAppConfig } from '../context/AppConfigContext';

export default function NotFound() {
  const navigate = useNavigate();
  const { homePathFor } = useAppConfig();

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', display: 'grid', placeItems: 'center', p: 3 }}>
      <Box sx={{ textAlign: 'center', maxWidth: 448 }}>
        <Typography
          sx={(theme) => ({
            fontSize: 128, fontWeight: 900, lineHeight: 1, mb: 2, userSelect: 'none',
            color: alpha(theme.palette.primary.main, 0.1),
          })}
        >
          404
        </Typography>
        <Typography variant="h5" component="h1" sx={{ mb: 1 }}>Page Not Found</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
          The page you're looking for doesn't exist or has been moved.
        </Typography>
        <Stack direction="row" spacing={1.5} justifyContent="center">
          <Button variant="outlined" startIcon={<ArrowBackIcon />} onClick={() => navigate(-1)}>
            Go Back
          </Button>
          <Button variant="contained" startIcon={<HomeIcon />} onClick={() => navigate(homePathFor(decryptData()?.user?.role))}>
            Home
          </Button>
        </Stack>
      </Box>
    </Box>
  );
}
