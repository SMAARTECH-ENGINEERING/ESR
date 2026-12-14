import React, { useState, useMemo, useEffect } from 'react';
import { Box, Button, Card, CardActionArea, Chip, InputAdornment, Stack, TextField, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import PlaceIcon from '@mui/icons-material/Place';
import SearchIcon from '@mui/icons-material/Search';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { useNavigate } from 'react-router-dom';
import SkeletonCard from '../../Components/Admin/SkeletonCard';
import PageHeader from '../../Components/Common/PageHeader';
import StatusChip from '../../Components/Common/StatusChip';
import api from '../../utils/api';
import { FLOW_UNIT, VOLUME_UNIT, fmtFlow, fmtVolume } from '../../utils/units';
import { useAppConfig } from '../../context/AppConfigContext';
import { statusColor } from '../../theme/theme';
import { REFRESH_MS, ROUTES } from '../../config/appConfig';

const SKELETON_COUNT = 10;

function Metric({ label, value, color }) {
  return (
    <Box sx={(theme) => ({ bgcolor: alpha(theme.palette[color].main, 0.1), borderRadius: 1, p: 1, textAlign: 'center', minWidth: 0 })}>
      <Typography variant="caption" sx={{ color: `${color}.main`, display: 'block', fontWeight: 600, textTransform: 'uppercase', fontSize: 10 }}>
        {label}
      </Typography>
      <Typography variant="body2" fontWeight={700} noWrap>{value}</Typography>
    </Box>
  );
}

function TankCard({ tank, onClick }) {
  const status = tank.status || 'inactive';
  const latest = tank.latestData;

  return (
    <Card
      variant="outlined"
      sx={(theme) => ({
        borderTop: `4px solid ${theme.palette[statusColor(status)].main}`,
        transition: theme.transitions.create(['box-shadow', 'transform']),
        '&:hover': { boxShadow: theme.shadows[4], transform: 'translateY(-3px)' },
      })}
    >
      <CardActionArea onClick={onClick} sx={{ p: 2 }}>
        <StatusChip status={status} sx={{ mb: 1.5 }} />

        <Typography variant="subtitle2" fontWeight={700} noWrap>{tank.tankName}</Typography>

        <Stack direction="row" alignItems="center" spacing={0.5} sx={{ mb: 1.5, color: 'text.secondary' }}>
          <PlaceIcon sx={{ fontSize: 14 }} />
          <Typography variant="caption" noWrap>{tank.location}</Typography>
        </Stack>

        {/* Live data row */}
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 1, mb: 1.5 }}>
          <Metric label="Flow Rate" color="info" value={latest?.flowRate != null ? `${fmtFlow(latest.flowRate)} ${FLOW_UNIT}` : '—'} />
          <Metric label="Totalizer" color="success" value={latest?.totalizer != null ? `${fmtVolume(latest.totalizer)} ${VOLUME_UNIT}` : '—'} />
          <Metric label="Level" color="warning" value={latest?.waterLevelPercent != null ? `${latest.waterLevelPercent}%` : '—'} />
        </Box>

        {/* Device ID + View */}
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Typography variant="caption" color="text.disabled" fontFamily="monospace" noWrap>{tank.deviceId}</Typography>
          <Button component="span" size="small" variant="contained" startIcon={<VisibilityIcon />}>View</Button>
        </Stack>
      </CardActionArea>
    </Card>
  );
}

function Report() {
  const navigate = useNavigate();
  const { tankStatuses } = useAppConfig();
  const [tanks, setTanks] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    const fetchTanks = async () => {
      try {
        setLoading(true);
        const res = await api.get('/dashboard');
        setTanks(res.data.data?.tanks || []);
      } catch {
        setTanks([]);
      } finally {
        setLoading(false);
      }
    };
    fetchTanks();
    const interval = setInterval(fetchTanks, REFRESH_MS.liveMonitor);
    return () => clearInterval(interval);
  }, []);

  const filtered = useMemo(() => {
    return tanks.filter((t) => {
      const matchSearch =
        !search ||
        t.tankName?.toLowerCase().includes(search.toLowerCase()) ||
        t.location?.toLowerCase().includes(search.toLowerCase()) ||
        t.deviceId?.toLowerCase().includes(search.toLowerCase());
      const matchStatus = !statusFilter || t.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [tanks, search, statusFilter]);

  // "All" plus one filter per status the server knows about
  const pills = useMemo(() => [
    { label: 'All', value: '', count: tanks.length, color: 'primary' },
    ...tankStatuses.map((s) => ({
      label: s.label,
      value: s.value,
      count: tanks.filter((t) => t.status === s.value).length,
      color: statusColor(s.value),
    })),
  ], [tanks, tankStatuses]);

  // First load only — background refreshes keep the cards on screen
  const showSkeleton = loading && tanks.length === 0;

  return (
    <Box>
      <PageHeader
        title="Live Monitor"
        subtitle="Click any tank card to view real-time flow rate and daily graph"
      />

      {/* Status filters */}
      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mb: 2.5 }}>
        {pills.map((pill) => (
          <Chip
            key={pill.label}
            label={`${pill.label} (${pill.count})`}
            color={pill.color}
            variant={statusFilter === pill.value ? 'filled' : 'outlined'}
            onClick={() => setStatusFilter(pill.value)}
          />
        ))}
      </Stack>

      {/* Search */}
      <TextField
        placeholder="Search tank, location, device..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        sx={{ maxWidth: 384, mb: 3, bgcolor: 'background.paper' }}
        InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment> }}
      />

      {/* Grid */}
      <Box
        sx={{
          display: 'grid',
          gap: 2,
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)', lg: 'repeat(4, 1fr)', xl: 'repeat(5, 1fr)' },
        }}
      >
        {showSkeleton
          ? Array.from({ length: SKELETON_COUNT }).map((_, i) => <SkeletonCard key={i} />)
          : filtered.map((tank) => (
              <TankCard key={tank._id} tank={tank} onClick={() => navigate(ROUTES.tankDetail(tank._id))} />
            ))}
      </Box>

      {!showSkeleton && filtered.length === 0 && (
        <Typography variant="body2" color="text.disabled" align="center" sx={{ py: 10 }}>
          No tanks match your search.
        </Typography>
      )}
    </Box>
  );
}

export default Report;
