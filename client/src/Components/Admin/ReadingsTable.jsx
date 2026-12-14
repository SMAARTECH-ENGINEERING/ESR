import { useCallback, useEffect, useMemo, useState } from 'react';
import { Box, Button, Chip, IconButton, Card, Stack, TextField, Tooltip, Typography } from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import CloseIcon from '@mui/icons-material/Close';
import api from '../../utils/api';
import { FLOW_UNIT, VOLUME_UNIT, toM3h, fmtVolume } from '../../utils/units';
import { READINGS_QUICK_RANGES, TABLE } from '../../config/appConfig';
import { useNotify } from '../../context/NotifyContext';
import useTanks from '../../hooks/useTanks';
import DataTable from '../Common/DataTable';
import TankSelect from '../Common/TankSelect';

// Server-paginated list of raw device readings with tank + date filters.
// Pass `tankId` to lock the table to one tank (Tank Detail page).

const toDateInput = (d) => {
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};
const daysAgo = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return d; };

// Date inputs are local calendar days → full-day ISO bounds
const startOfDayIso = (s) => (s ? new Date(`${s}T00:00:00`).toISOString() : undefined);
const endOfDayIso = (s) => (s ? new Date(`${s}T23:59:59.999`).toISOString() : undefined);

const fmtTime = (t) => new Date(t).toLocaleString([], {
  day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit',
});
const fmtNum = (v, digits = 2) => (v == null ? '—' : Number(v).toLocaleString(undefined, { maximumFractionDigits: digits }));

export default function ReadingsTable({ tankId: fixedTankId, title = 'Readings' }) {
  const notify = useNotify();
  const { tanks } = useTanks({ enabled: !fixedTankId });
  const [tankId, setTankId] = useState(fixedTankId || '');
  const [from, setFrom] = useState(toDateInput(new Date()));
  const [to, setTo] = useState('');
  const [quick, setQuick] = useState(READINGS_QUICK_RANGES[0].key);

  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(TABLE.readingsRowsPerPage);
  const [loading, setLoading] = useState(false);

  const today = toDateInput(new Date());

  const params = useMemo(() => ({
    ...(tankId && { tankId }),
    ...(from && { from: startOfDayIso(from) }),
    ...(to && { to: endOfDayIso(to) }),
  }), [tankId, from, to]);

  const fetchPage = useCallback(async (p = page, limit = perPage) => {
    try {
      setLoading(true);
      const res = await api.get('/iot/readings', { params: { ...params, page: p, limit } });
      setRows(res.data.data || []);
      setTotal(res.data.pagination?.total || 0);
    } catch (err) {
      notify.error(err.response?.data?.errors?.join(', ') || err.response?.data?.message || 'Failed to load readings.');
    } finally {
      setLoading(false);
    }
  }, [params, page, perPage, notify]);

  // Filters changed → back to page 1
  useEffect(() => {
    setPage(1);
    fetchPage(1, perPage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  const applyQuick = (key) => {
    const q = READINGS_QUICK_RANGES.find((r) => r.key === key);
    setQuick(key);
    setFrom(q.days == null ? '' : toDateInput(daysAgo(q.days)));
    setTo('');
  };

  const onFromChange = (v) => {
    setQuick('');
    setFrom(v);
    if (to && v && v > to) setTo(v);
  };
  const onToChange = (v) => {
    setQuick('');
    setTo(v);
    if (from && v && v < from) setFrom(v);
  };

  const columns = useMemo(() => [
    {
      id: 'timestamp',
      label: 'Date & Time',
      noWrap: true,
      render: (r) => <Typography variant="caption" color="text.secondary">{fmtTime(r.timestamp)}</Typography>,
    },
    ...(fixedTankId ? [] : [{
      id: 'tank',
      label: 'Tank',
      render: (r) => (
        <Box>
          <Typography variant="body2" fontWeight={700}>{r.tankName}</Typography>
          <Typography variant="caption" color="info.main" fontFamily="monospace">{r.deviceId}</Typography>
        </Box>
      ),
    }]),
    {
      id: 'flowRate',
      label: `Flow Rate (${FLOW_UNIT})`,
      align: 'right',
      render: (r) => <Typography variant="body2" fontWeight={700} color="primary">{fmtNum(toM3h(r.flowRate))}</Typography>,
    },
    {
      id: 'totalizer',
      label: `Totalizer (${VOLUME_UNIT})`,
      align: 'right',
      render: (r) => <Typography variant="body2" fontWeight={700} color="success.main">{fmtVolume(r.totalizer) ?? '—'}</Typography>,
    },
    {
      id: 'waterLevelPercent',
      label: 'Water Level (%)',
      align: 'right',
      render: (r) => <Typography variant="body2" color="warning.main">{fmtNum(r.waterLevelPercent, 1)}</Typography>,
    },
  ], [fixedTankId]);

  return (
    <Card variant="outlined">
      {/* Filters */}
      <Stack spacing={2} sx={{ px: 2, py: 2 }}>
        <Stack direction={{ xs: 'column', lg: 'row' }} alignItems={{ lg: 'center' }} justifyContent="space-between" spacing={1.5}>
          <Box>
            <Typography variant="subtitle1" fontWeight={700}>{title}</Typography>
            <Typography variant="caption" color="text.secondary">
              {total.toLocaleString()} reading{total === 1 ? '' : 's'} found
            </Typography>
          </Box>
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            <Button size="small" variant="outlined" color="inherit" startIcon={<RefreshIcon />} onClick={() => fetchPage()} disabled={loading}>
              Refresh
            </Button>
          </Stack>
        </Stack>

        <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap" useFlexGap>
          {!fixedTankId && (
            <TankSelect tanks={tanks} value={tankId} onChange={setTankId} allLabel="All tanks" sx={{ width: 240 }} />
          )}

          <TextField
            type="date"
            label="From"
            value={from}
            onChange={(e) => onFromChange(e.target.value)}
            InputLabelProps={{ shrink: true }}
            inputProps={{ max: today }}
            sx={{ width: 170 }}
          />
          <TextField
            type="date"
            label="To"
            value={to}
            onChange={(e) => onToChange(e.target.value)}
            InputLabelProps={{ shrink: true }}
            inputProps={{ max: today }}
            sx={{ width: 170 }}
          />

          <Stack direction="row" spacing={0.75} alignItems="center" flexWrap="wrap" useFlexGap>
            <CalendarMonthIcon fontSize="small" color="disabled" />
            {READINGS_QUICK_RANGES.map((q) => (
              <Chip
                key={q.key}
                label={q.label}
                size="small"
                color="primary"
                variant={quick === q.key ? 'filled' : 'outlined'}
                onClick={() => applyQuick(q.key)}
              />
            ))}
            {(from || to) && (
              <Tooltip title="Clear dates">
                <IconButton size="small" onClick={() => applyQuick('all')}>
                  <CloseIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            )}
          </Stack>
        </Stack>
      </Stack>

      <DataTable
        columns={columns}
        rows={rows}
        rowKey={(r, i) => r._id || `${r.deviceId}-${r.timestamp}-${i}`}
        loading={loading}
        size="small"
        emptyText={`No readings for the selected ${fixedTankId ? '' : 'tank and '}dates.`}
        server={{
          page,
          rowsPerPage: perPage,
          total,
          onPageChange: (p) => { setPage(p); fetchPage(p, perPage); },
          onRowsPerPageChange: (limit) => { setPerPage(limit); setPage(1); fetchPage(1, limit); },
        }}
      />
    </Card>
  );
}
