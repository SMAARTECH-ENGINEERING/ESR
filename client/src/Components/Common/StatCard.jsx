import { Avatar, Box, Card, CardContent, Chip, Stack, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';

// Metric tile (MUI Card). `color` is a palette key (primary, success, warning, error, accent…).
export default function StatCard({ label, value, unit, icon, color = 'primary', badge }) {
  const hasValue = value !== null && value !== undefined;
  return (
    <Card
      variant="outlined"
      sx={(theme) => ({
        height: '100%',
        borderTop: `3px solid ${theme.palette[color].main}`,
        transition: theme.transitions.create(['box-shadow', 'transform']),
        '&:hover': { boxShadow: theme.shadows[4], transform: 'translateY(-2px)' },
      })}
    >
      <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
        <Stack direction="row" alignItems="flex-start" justifyContent="space-between" sx={{ mb: 2 }}>
          <Avatar
            variant="rounded"
            sx={(theme) => ({ bgcolor: alpha(theme.palette[color].main, 0.12), color: `${color}.main` })}
          >
            {icon}
          </Avatar>
          {badge && <Chip label={badge} size="small" variant="outlined" />}
        </Stack>
        <Typography variant="overline" color="text.secondary" sx={{ lineHeight: 1.4, display: 'block' }}>
          {label}
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 0.75, flexWrap: 'wrap' }}>
          <Typography variant="h4" component="p">{hasValue ? value : '—'}</Typography>
          {hasValue && unit && <Typography variant="body1" color="text.disabled">{unit}</Typography>}
        </Box>
      </CardContent>
    </Card>
  );
}
