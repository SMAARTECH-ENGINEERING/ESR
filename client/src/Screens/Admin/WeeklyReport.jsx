import { useState, useEffect, useCallback } from 'react';
import { Alert, Box, Fade, Stack, TextField, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
  LineChart, Line,
} from 'recharts';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import WaterDropIcon from '@mui/icons-material/WaterDrop';
import ShowChartIcon from '@mui/icons-material/ShowChart';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import NumbersIcon from '@mui/icons-material/Numbers';
import api from '../../utils/api';
import { FLOW_UNIT, VOLUME_UNIT, toM3h, toM3, fmtFlow, fmtVolume } from '../../utils/units';
import useReportTanks from '../../hooks/useReportTanks';
import PageHeader from '../../Components/Common/PageHeader';
import StatCard from '../../Components/Common/StatCard';
import SectionCard from '../../Components/Common/SectionCard';
import ChartBox from '../../Components/Common/ChartBox';
import ReportFilterBar from '../../Components/Admin/ReportFilterBar';
import DailyBreakdownTable from '../../Components/Admin/DailyBreakdownTable';

function getMondayOfWeek(dateStr) {
  const d = dateStr ? new Date(dateStr) : new Date();
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  return d.toISOString().split('T')[0];
}

export default function WeeklyReport() {
  const theme = useTheme();
  const { tanks, tanksLoading, selectedTank, setSelectedTank, selectedTankName } = useReportTanks();
  const [startDate, setStartDate] = useState(getMondayOfWeek());
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchReport = useCallback(async () => {
    if (!selectedTank) return;
    try {
      setLoading(true);
      setError(null);
      const res = await api.get(`/reports/weekly/${selectedTank}`, { params: { startDate } });
      setReport(res.data.data);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load report.');
    } finally {
      setLoading(false);
    }
  }, [selectedTank, startDate]);

  useEffect(() => {
    if (selectedTank) fetchReport();
  }, [fetchReport, selectedTank]);

  const dailyBreakdown = report?.dailyBreakdown || [];

  const totalReadings = dailyBreakdown.reduce((s, d) => s + (d.totalReadings || 0), 0);
  const maxDayTotal = dailyBreakdown.reduce((m, d) => Math.max(m, d.dailyTotal || 0), 0);
  const avgDailyFlow = dailyBreakdown.length
    ? fmtFlow(dailyBreakdown.reduce((s, d) => s + (d.avgFlowRate || 0), 0) / dailyBreakdown.length)
    : null;

  const axisTick = { fill: theme.palette.chart.axis, fontSize: 12 };
  const grid = <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme.palette.chart.grid} />;
  const noData = dailyBreakdown.length === 0;

  return (
    <Box>
      <PageHeader
        title="Weekly Report"
        subtitle="7-day breakdown of flow rate and totalizer by tank"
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
          label="Week Start (Monday)"
          value={startDate}
          onChange={(e) => setStartDate(getMondayOfWeek(e.target.value))}
          InputLabelProps={{ shrink: true }}
        />
      </ReportFilterBar>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {report && (
        <Fade in>
          <Box>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2, color: 'text.secondary' }}>
              <CalendarTodayIcon sx={{ fontSize: 16 }} />
              <Typography variant="body2" fontWeight={600}>
                {report.weekStart} → {report.weekEnd} — {selectedTankName}
              </Typography>
            </Stack>

            {/* Summary Cards */}
            <Box sx={{ display: 'grid', gap: 2, mb: 3, gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', xl: 'repeat(4, 1fr)' } }}>
              <StatCard label="Weekly Total" value={fmtVolume(report.weeklyTotal)} unit={VOLUME_UNIT} icon={<WaterDropIcon />} color="primary" />
              <StatCard label="Avg Daily Flow" value={avgDailyFlow} unit={FLOW_UNIT} icon={<ShowChartIcon />} color="success" />
              <StatCard label="Peak Day Total" value={fmtVolume(maxDayTotal)} unit={VOLUME_UNIT} icon={<TrendingUpIcon />} color="warning" />
              <StatCard label="Total Readings" value={totalReadings} icon={<NumbersIcon />} color="accent" />
            </Box>

            {/* Daily Total Bar Chart */}
            <SectionCard title="Daily Totalizer Breakdown" sx={{ mb: 3 }}>
              <ChartBox empty={noData} emptyText="No data for this week">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dailyBreakdown.map((d) => ({ day: d.date?.slice(5), total: toM3(d.dailyTotal || 0) }))}>
                    {grid}
                    <XAxis dataKey="day" tick={axisTick} axisLine={false} tickLine={false} />
                    <YAxis tick={axisTick} axisLine={false} tickLine={false} />
                    <Tooltip formatter={(v) => [`${fmtVolume(v)} ${VOLUME_UNIT}`, 'Totalizer']} />
                    <Bar dataKey="total" fill={theme.palette.primary.main} radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </ChartBox>
            </SectionCard>

            {/* Avg Flow Rate Line Chart */}
            <SectionCard title="Avg Flow Rate Trend" sx={{ mb: 3 }}>
              <ChartBox height={256} empty={noData} emptyText="No data for this week">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={dailyBreakdown.map((d) => ({ day: d.date?.slice(5), avgFlow: toM3h(d.avgFlowRate || 0) }))}>
                    {grid}
                    <XAxis dataKey="day" tick={axisTick} axisLine={false} tickLine={false} />
                    <YAxis tick={axisTick} axisLine={false} tickLine={false} />
                    <Tooltip formatter={(v) => [`${v} ${FLOW_UNIT}`, 'Avg Flow Rate']} />
                    <Line type="monotone" dataKey="avgFlow" stroke={theme.palette.success.main} strokeWidth={2.5} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              </ChartBox>
            </SectionCard>

            <DailyBreakdownTable
              days={dailyBreakdown}
              download={{
                filename: `weekly-report-${startDate}`,
                sheetName: 'Weekly Report',
                title: `Weekly Report — ${report.weekStart} to ${report.weekEnd}`,
                subtitle: `${selectedTankName} — Weekly Total: ${fmtVolume(report.weeklyTotal)} m3`,
              }}
            />
          </Box>
        </Fade>
      )}

      {!loading && !report && !error && (
        <Typography variant="body2" color="text.disabled" align="center" sx={{ py: 10 }}>
          Select a tank and week, then click Fetch Report.
        </Typography>
      )}
    </Box>
  );
}
