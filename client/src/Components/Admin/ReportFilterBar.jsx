import { Box, Button, Card } from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import TankSelect from '../Common/TankSelect';

// Filter row shared by the daily / weekly / monthly reports:
// tank picker, the report's own period fields (children) and the Fetch button.
export default function ReportFilterBar({ tanks, tanksLoading, tankId, onTankChange, loading, onFetch, children }) {
  return (
    <Card variant="outlined" sx={{ p: 2.5, mb: 3 }}>
      <Box
        sx={{
          display: 'grid',
          gap: 2,
          alignItems: 'center',
          gridTemplateColumns: { xs: '1fr', md: 'repeat(auto-fit, minmax(180px, 1fr))' },
        }}
      >
        <TankSelect tanks={tanks} value={tankId} onChange={onTankChange} loading={tanksLoading} />
        {children}
        <Button
          variant="contained"
          startIcon={<RefreshIcon />}
          onClick={onFetch}
          disabled={loading || !tankId}
          sx={{ height: 40 }}
        >
          {loading ? 'Loading...' : 'Fetch Report'}
        </Button>
      </Box>
    </Card>
  );
}
