import { Chip } from '@mui/material';
import WifiIcon from '@mui/icons-material/Wifi';
import WifiOffIcon from '@mui/icons-material/WifiOff';
import { useAppConfig } from '../../context/AppConfigContext';
import { statusColor } from '../../theme/theme';

// Tank status badge — label comes from the server config, colour from the theme.
export default function StatusChip({ status, size = 'small', sx }) {
  const { statusLabel } = useAppConfig();
  return (
    <Chip
      size={size}
      variant="outlined"
      color={statusColor(status)}
      icon={status === 'online' ? <WifiIcon /> : <WifiOffIcon />}
      label={statusLabel(status)}
      sx={sx}
    />
  );
}
