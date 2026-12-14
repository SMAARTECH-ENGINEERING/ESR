import { useEffect, useState } from 'react';
import { Alert, AlertTitle, Box, Button, Chip, Card, Stack, Typography } from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import ReplayIcon from '@mui/icons-material/Replay';
import SendIcon from '@mui/icons-material/Send';
import api from '../../utils/api';
import { REFRESH_MS } from '../../config/appConfig';
import { transmissionColor } from '../../theme/theme';
import { useNotify } from '../../context/NotifyContext';
import PageHeader from '../../Components/Common/PageHeader';
import DataTable from '../../Components/Common/DataTable';

// Admin view of the IWCRCM (government reporting) integration.
// The API returns only statuses and expiry times — never auth keys.

const fmt = (d) => (d ? new Date(d).toLocaleString() : '—');

const dateCell = (value) => <Typography variant="caption" color="text.secondary">{fmt(value)}</Typography>;

const ErrorLine = ({ children }) => (
  <Typography variant="caption" color="error" display="block" noWrap title={children} sx={{ maxWidth: 280, mt: 0.5 }}>
    {children}
  </Typography>
);

const columns = [
  {
    id: 'tank',
    label: 'Tank',
    render: (d) => (
      <Box>
        <Typography variant="body2" fontWeight={700}>{d.tankName}</Typography>
        <Typography variant="caption" color="text.disabled" fontFamily="monospace">{d.localDeviceId}</Typography>
      </Box>
    ),
  },
  {
    id: 'iwcrcmDeviceId',
    label: 'IWCRCM Device ID',
    render: (d) => (
      <Typography variant="caption" color="info.main" fontFamily="monospace">
        {d.iwcrcmDeviceId}
        {!d.enabled && <Box component="span" sx={{ ml: 1, color: 'text.disabled' }}>(off)</Box>}
      </Typography>
    ),
  },
  {
    id: 'status',
    label: 'Status',
    render: (d) => (
      <>
        {d.lastStatus
          ? <Chip label={d.lastStatus} size="small" color={transmissionColor(d.lastStatus)} variant="outlined" />
          : <Typography variant="caption" color="text.disabled">—</Typography>}
        {d.lastError && <ErrorLine>{d.lastError}</ErrorLine>}
        {d.lastAuthError && <ErrorLine>{`Auth: ${d.lastAuthError}`}</ErrorLine>}
      </>
    ),
  },
  { id: 'lastSuccessAt', label: 'Last Success', noWrap: true, render: (d) => dateCell(d.lastSuccessAt) },
  { id: 'lastAttemptAt', label: 'Last Attempt', noWrap: true, render: (d) => dateCell(d.lastAttemptAt) },
  { id: 'authExpiresAt', label: 'Auth Expires', noWrap: true, render: (d) => dateCell(d.authExpiresAt) },
  {
    id: 'pending',
    label: 'Pending',
    render: (d) => (
      <Typography variant="caption">
        {d.pending}
        {d.retrying > 0 && <Box component="span" sx={{ color: 'warning.main' }}> ({d.retrying} retrying)</Box>}
      </Typography>
    ),
  },
  {
    id: 'failed',
    label: 'Failed',
    render: (d) => (
      <Typography variant="caption">
        {d.failed}
        {d.authFailures > 0 && <Box component="span" sx={{ color: 'error.main' }}> / {d.authFailures} auth</Box>}
      </Typography>
    ),
  },
  { id: 'nextScheduledAt', label: 'Next Transmission', noWrap: true, render: (d) => dateCell(d.nextScheduledAt) },
];

export default function IwcrcmStatus() {
  const notify = useNotify();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const fetchStatus = async () => {
    try {
      setLoading(true);
      const res = await api.get('/iwcrcm/status');
      setData(res.data.data);
    } catch (err) {
      notify.error(err.response?.data?.message || 'Failed to load IWCRCM status.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
    const interval = setInterval(fetchStatus, REFRESH_MS.iwcrcm);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const action = async (url, body, success) => {
    try {
      setBusy(true);
      const res = await api.post(url, body);
      notify.success(res.data.message || success);
      fetchStatus();
    } catch (err) {
      notify.error(err.response?.data?.message || 'Action failed.');
    } finally {
      setBusy(false);
    }
  };

  const devices = data?.devices || [];

  return (
    <Box>
      <PageHeader
        title="IWCRCM Integration"
        subtitle={data
          ? `${data.enabled ? 'Enabled' : 'Disabled'} · every ${data.sendIntervalMinutes} min · next run ${fmt(data.nextScheduledAt)}`
          : 'Industrial Water Consumption and Revenue Monitoring'}
        actions={(
          <>
            <Button size="small" variant="outlined" color="inherit" startIcon={<RefreshIcon />} onClick={fetchStatus} disabled={loading}>
              Refresh
            </Button>
            <Button size="small" variant="outlined" color="warning" startIcon={<ReplayIcon />} onClick={() => action('/iwcrcm/retry-failed', {}, 'Re-queued')} disabled={busy}>
              Retry failed
            </Button>
            <Button variant="contained" startIcon={<SendIcon />} onClick={() => action('/iwcrcm/run', null, 'Run complete')} disabled={busy || !data?.enabled}>
              Run now
            </Button>
          </>
        )}
      />

      <Stack spacing={2}>
        {data && !data.enabled && (
          <Alert severity="info">
            IWCRCM integration is disabled. Set <Box component="code" sx={{ fontFamily: 'monospace' }}>IWCRCM_ENABLED=true</Box> on the server to start queueing readings.
          </Alert>
        )}

        {data?.enabled && !data.configReady && (
          <Alert severity="warning">
            <AlertTitle>Configuration incomplete — readings are queued but not sent</AlertTitle>
            <Box component="ul" sx={{ m: 0, pl: 2.5 }}>
              {data.configIssues.map((issue) => <li key={issue}>{issue}</li>)}
            </Box>
          </Alert>
        )}

        {data?.enabled && data.configReady && <Alert severity="success">Configuration complete</Alert>}

        <Card variant="outlined">
          <DataTable
            columns={columns}
            rows={devices}
            rowKey="tankId"
            loading={loading}
            paginate={false}
            size="small"
            emptyText="No tanks have an IWCRCM device ID yet. Add one from Tank Management → Edit."
          />
        </Card>
      </Stack>
    </Box>
  );
}
