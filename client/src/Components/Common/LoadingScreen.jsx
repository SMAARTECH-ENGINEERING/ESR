import { Box, CircularProgress, Typography } from '@mui/material';

// Centered spinner. `fullScreen` fills the viewport, otherwise a tall block inside the page.
export default function LoadingScreen({ label, fullScreen = false }) {
  return (
    <Box
      sx={{
        minHeight: fullScreen ? '100vh' : '60vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 1.5,
        color: 'text.secondary',
      }}
    >
      <CircularProgress />
      {label && <Typography variant="body2" fontWeight={600}>{label}</Typography>}
    </Box>
  );
}
