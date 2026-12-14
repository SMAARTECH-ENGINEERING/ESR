import { Box } from '@mui/material';
import PageHeader from '../../Components/Common/PageHeader';
import ReadingsTable from '../../Components/Admin/ReadingsTable';

// All device readings — filter by tank and date, server-side pagination, export
function Master() {
  return (
    <Box>
      <PageHeader title="All Readings" subtitle="Every reading received from your tank devices" />
      <ReadingsTable title="Device Readings" />
    </Box>
  );
}

export default Master;
