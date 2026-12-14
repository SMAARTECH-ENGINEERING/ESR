import { Box, CircularProgress, Typography } from '@mui/material';

// Fixed-height surface for a recharts chart, with loading and empty states.
export default function ChartBox({ height = 288, loading = false, empty = false, emptyText, emptyHint, children }) {
  const centered = loading || empty;
  return (
    <Box
      sx={{
        height,
        p: centered ? 0 : 2,
        borderRadius: 1,
        border: 1,
        borderColor: 'divider',
        bgcolor: 'chart.surface',
        ...(centered && {
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'text.disabled',
        }),
      }}
    >
      {loading && <CircularProgress size={28} />}
      {!loading && empty && (
        <>
          <Typography variant="body2">{emptyText}</Typography>
          {emptyHint && <Typography variant="caption" sx={{ mt: 0.5 }}>{emptyHint}</Typography>}
        </>
      )}
      {!centered && children}
    </Box>
  );
}
