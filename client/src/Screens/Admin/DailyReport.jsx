import { useState, useEffect, useCallback } from 'react';
import { Alert, Box, Fade, Stack, TextField, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
} from 'recharts';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import WaterDropIcon from '@mui/icons-material/WaterDrop';
import ShowChartIcon from '@mui/icons-material/ShowChart';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import api from '../../utils/api';
import { FLOW_UNIT, VOLUME_UNIT, toM3h, fmtFlow, fmtVolume } from '../../utils/units';
import useReportTanks from '../../hooks/useReportTanks';
import PageHeader from '../../Components/Common/PageHeader';
import StatCard from '../../Components/Common/StatCard';
import SectionCard from '../../Components/Common/SectionCard';
import ChartBox from '../../Components/Common/ChartBox';
import DataTable from '../../Components/Common/DataTable';
import ReportFilterBar from '../../Components/Admin/ReportFilterBar';

const fmtDateTime = (d) => (d ? new Date(d).toLocaleString() : 'N/A');

// The details table and its downloads share these columns
const DETAIL_COLUMNS = [
  { id: 'metric', label: 'Metric', width: '50%', render: (d) => <Typography variant="body2" color="text.secondary" fontWeight={600}>{d.metric}</Typography> },
  { id: 'value', label: 'Value', render: (d) => <Typography variant="body2" fontWeight={700}>{d.value}</Typography> },
];

export default function DailyReport() {
  const theme = useTheme();
  const today = new Date().toISOString().split('T')[0];
  const { tanks, tanksLoading, selectedTank, setSelectedTank, selectedTankName } = useReportTanks();
  const [date, setDate] = useState(today);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchReport = useCallback(async () => {
    if (!selectedTank) return;
    try {
      setLoading(true);
      setError(null);
      const res = await api.get(`/reports/daily/${selectedTank}`, { params: { date } });
      setReport(res.data.data);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load report.');
    } finally {
      setLoading(false);
    }
  }, [selectedTank, date]);

  useEffect(() => {
    if (selectedTank) fetchReport();
  }, [fetchReport, selectedTank]);

  const r = report?.report;

  const chartData = r
    ? [
        { name: 'Avg Flow', value: toM3h(r.avgFlowRate || 0) },
        { name: 'Max Flow', value: toM3h(r.maxFlowRate || 0) },
        { name: 'Min Flow', value: toM3h(r.minFlowRate || 0) },
      ]
    : [];

  const axisTick = { fill: theme.palette.chart.axis, fontSize: 12 };

  const details = r ? [
    { metric: `Daily Total (${VOLUME_UNIT})`, value: fmtVolume(r.dailyTotal) },
    { metric: `Average Flow Rate (${FLOW_UNIT})`, value: fmtFlow(r.avgFlowRate) },
    { metric: `Maximum Flow Rate (${FLOW_UNIT})`, value: fmtFlow(r.maxFlowRate) },
    { metric: `Minimum Flow Rate (${FLOW_UNIT})`, value: fmtFlow(r.minFlowRate) },
    { metric: 'Total Readings', value: r.totalReadings },
    { metric: 'First Reading At', value: fmtDateTime(r.firstReadingAt) },
    { metric: 'Last Reading At', value: fmtDateTime(r.lastReadingAt) },
  ] : [];

  return (
    <Box>
      <PageHeader
        title="Daily Report"
        subtitle="Per-tank daily flow and totalizer statistics"
      />

      <ReportFilterBar
        tanks={tanks}
        tanksLoading={tanksLoading}
        tankId={selectedTank}
        onTankChange={setSelectedTank}
        loading={loading}
        onFetch={fetchReport}
      >
        <TextField
          type="date"
          label="Date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          InputLabelProps={{ shrink: true }}
          inputProps={{ max: today }}
        />
      </ReportFilterBar>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {r && (
        <Fade in>
          <Box>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2, color: 'text.secondary' }}>
              <CalendarTodayIcon sx={{ fontSize: 16 }} />
              <Typography variant="body2" fontWeight={600}>{report.date} — {selectedTankName}</Typography>
            </Stack>

            <Box sx={{ display: 'grid', gap: 2, mb: 3, gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', xl: 'repeat(4, 1fr)' } }}>
              <StatCard label="Daily Total" value={fmtVolume(r.dailyTotal)} unit={VOLUME_UNIT} icon={<WaterDropIcon />} color="primary" />
              <StatCard label="Avg Flow Rate" value={fmtFlow(r.avgFlowRate)} unit={FLOW_UNIT} icon={<ShowChartIcon />} color="success" />
              <StatCard label="Max Flow Rate" value={fmtFlow(r.maxFlowRate)} unit={FLOW_UNIT} icon={<TrendingUpIcon />} color="warning" />
              <StatCard label="Min Flow Rate" value={fmtFlow(r.minFlowRate)} unit={FLOW_UNIT} icon={<TrendingDownIcon />} color="accent" />
            </Box>

            {/* Flow Rate Summary Chart */}
            <SectionCard title="Flow Rate Summary" sx={{ mb: 3 }}>
              <ChartBox height={256}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme.palette.chart.grid} />
                    <XAxis dataKey="name" tick={axisTick} axisLine={false} tickLine={false} />
                    <YAxis tick={axisTick} axisLine={false} tickLine={false} />
                    <Tooltip formatter={(v) => [`${v} ${FLOW_UNIT}`]} />
                    <Bar dataKey="value" fill={theme.palette.primary.main} radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </ChartBox>
            </SectionCard>

            {/* Details Table */}
            <SectionCard title="Report Details" disablePadding>
              <DataTable
                columns={DETAIL_COLUMNS}
                rows={details}
                rowKey="metric"
                paginate={false}
                size="small"
                download={{
                  filename: `daily-report-${date}`,
                  sheetName: 'Daily Report',
                  title: `Daily Report — ${report.date}`,
                  subtitle: selectedTankName,
                }}
              />
            </SectionCard>
          </Box>
        </Fade>
      )}

      {!loading && !report && !error && (
        <Typography variant="body2" color="text.disabled" align="center" sx={{ py: 10 }}>
          Select a tank and date, then click Fetch Report.
        </Typography>
      )}
    </Box>
  );
}
