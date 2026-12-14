import { useState, useEffect, useCallback } from 'react';
import { Alert, Box, Fade, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
  AreaChart, Area,
} from 'recharts';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import WaterDropIcon from '@mui/icons-material/WaterDrop';
import ShowChartIcon from '@mui/icons-material/ShowChart';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import NumbersIcon from '@mui/icons-material/Numbers';
import api from '../../utils/api';
import { FLOW_UNIT, VOLUME_UNIT, toM3h, toM3, fmtVolume } from '../../utils/units';
import { MONTHLY_REPORT_YEARS_BACK } from '../../config/appConfig';
import useReportTanks from '../../hooks/useReportTanks';
import PageHeader from '../../Components/Common/PageHeader';
import StatCard from '../../Components/Common/StatCard';
import SectionCard from '../../Components/Common/SectionCard';
import ChartBox from '../../Components/Common/ChartBox';
import ReportFilterBar from '../../Components/Admin/ReportFilterBar';
import DailyBreakdownTable from '../../Components/Admin/DailyBreakdownTable';

// English month names (also printed in the PDF export)
const MONTHS = Array.from({ length: 12 }, (_, i) => new Date(2000, i, 1).toLocaleString('en', { month: 'long' }));

export default function MonthlyReport() {
  const theme = useTheme();
  const now = new Date();
  const { tanks, tanksLoading, selectedTank, setSelectedTank, selectedTankName } = useReportTanks();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchReport = useCallback(async () => {
    if (!selectedTank) return;
    try {
      setLoading(true);
      setError(null);
      const res = await api.get(`/reports/monthly/${selectedTank}`, { params: { year, month } });
      setReport(res.data.data);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load report.');
    } finally {
      setLoading(false);
    }
  }, [selectedTank, year, month]);

  useEffect(() => {
    if (selectedTank) fetchReport();
  }, [fetchReport, selectedTank]);

  const dailyBreakdown = report?.dailyBreakdown || [];
  const totalReadings = dailyBreakdown.reduce((s, d) => s + (d.totalReadings || 0), 0);
  const maxDayTotal = dailyBreakdown.reduce((m, d) => Math.max(m, d.dailyTotal || 0), 0);
  const avgDailyTotal = dailyBreakdown.length
    ? Math.round(dailyBreakdown.reduce((s, d) => s + (d.dailyTotal || 0), 0) / dailyBreakdown.length)
    : null;

  const years = Array.from({ length: MONTHLY_REPORT_YEARS_BACK }, (_, i) => now.getFullYear() - i);

  const axisTick = { fill: theme.palette.chart.axis, fontSize: 11 };
  const grid = <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme.palette.chart.grid} />;
  const primary = theme.palette.primary.main;
  const noData = dailyBreakdown.length === 0;

  return (
    <Box>
      <PageHeader
        title="Monthly Report"
        subtitle="Monthly aggregated flow and totalizer data per tank"
      />

      <ReportFilterBar
        tanks={tanks}
        tanksLoading={tanksLoading}
        tankId={selectedTank}
        onTankChange={setSelectedTank}
        loading={loading}
        onFetch={fetchReport}
      >
        <TextField select label="Year" value={year} onChange={(e) => setYear(Number(e.target.value))}>
          {years.map((y) => <MenuItem key={y} value={y}>{y}</MenuItem>)}
        </TextField>
        <TextField select label="Month" value={month} onChange={(e) => setMonth(Number(e.target.value))}>
          {MONTHS.map((m, i) => <MenuItem key={m} value={i + 1}>{m}</MenuItem>)}
        </TextField>
      </ReportFilterBar>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {report && (
        <Fade in>
          <Box>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2, color: 'text.secondary' }}>
              <CalendarTodayIcon sx={{ fontSize: 16 }} />
              <Typography variant="body2" fontWeight={600}>
                {MONTHS[month - 1]} {year} — {selectedTankName}
              </Typography>
            </Stack>

            {/* Summary Cards */}
            <Box sx={{ display: 'grid', gap: 2, mb: 3, gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', xl: 'repeat(4, 1fr)' } }}>
              <StatCard label="Monthly Total" value={fmtVolume(report.monthlyTotal)} unit={VOLUME_UNIT} icon={<WaterDropIcon />} color="primary" />
              <StatCard label="Avg Daily Total" value={fmtVolume(avgDailyTotal)} unit={VOLUME_UNIT} icon={<ShowChartIcon />} color="success" />
              <StatCard label="Peak Day" value={fmtVolume(maxDayTotal)} unit={VOLUME_UNIT} icon={<TrendingUpIcon />} color="warning" />
              <StatCard label="Total Readings" value={totalReadings} icon={<NumbersIcon />} color="accent" />
            </Box>

            {/* Daily Total Area Chart */}
            <SectionCard title="Daily Totalizer Trend" sx={{ mb: 3 }}>
              <ChartBox empty={noData} emptyText="No data available for this month">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={dailyBreakdown.map((d) => ({ day: d.date?.split('-')[2], total: toM3(d.dailyTotal || 0) }))}>
                    <defs>
                      <linearGradient id="monthlyGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={primary} stopOpacity={0.3} />
                        <stop offset="95%" stopColor={primary} stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    {grid}
                    <XAxis dataKey="day" tick={axisTick} axisLine={false} tickLine={false} />
                    <YAxis tick={axisTick} axisLine={false} tickLine={false} />
                    <Tooltip formatter={(v) => [`${fmtVolume(v)} ${VOLUME_UNIT}`, 'Daily Total']} />
                    <Area type="monotone" dataKey="total" stroke={primary} strokeWidth={2.5} fill="url(#monthlyGrad)" />
                  </AreaChart>
                </ResponsiveContainer>
              </ChartBox>
            </SectionCard>

            {/* Avg Flow Rate Bar Chart */}
            <SectionCard title="Daily Avg Flow Rate" sx={{ mb: 3 }}>
              <ChartBox height={256} empty={noData} emptyText="No data available">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dailyBreakdown.map((d) => ({ day: d.date?.split('-')[2], avgFlow: toM3h(d.avgFlowRate || 0) }))}>
                    {grid}
                    <XAxis dataKey="day" tick={axisTick} axisLine={false} tickLine={false} />
                    <YAxis tick={axisTick} axisLine={false} tickLine={false} />
                    <Tooltip formatter={(v) => [`${v} ${FLOW_UNIT}`, 'Avg Flow Rate']} />
                    <Bar dataKey="avgFlow" fill={theme.palette.success.main} radius={[3, 3, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </ChartBox>
            </SectionCard>

            <DailyBreakdownTable
              days={dailyBreakdown}
              emptyText="No data for this month"
              download={{
                filename: `monthly-report-${year}-${String(month).padStart(2, '0')}`,
                sheetName: 'Monthly Report',
                title: `Monthly Report — ${MONTHS[month - 1]} ${year}`,
                subtitle: `${selectedTankName} — Monthly Total: ${fmtVolume(report.monthlyTotal)} m3`,
              }}
            />
          </Box>
        </Fade>
      )}

      {!loading && !report && !error && (
        <Typography variant="body2" color="text.disabled" align="center" sx={{ py: 10 }}>
          Select a tank, year, and month, then click Fetch Report.
        </Typography>
      )}
    </Box>
  );
}
