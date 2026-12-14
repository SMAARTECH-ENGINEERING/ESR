import { useEffect, useState } from "react";
import { Box, Button, Typography } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import SpeedIcon from "@mui/icons-material/Speed";
import ShowChartIcon from "@mui/icons-material/ShowChart";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import RefreshIcon from "@mui/icons-material/Refresh";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { useNavigate } from "react-router-dom";
import api from "../../utils/api";
import {
  FLOW_UNIT,
  VOLUME_UNIT,
  toM3h,
  toM3,
  fmtFlow,
  fmtVolume,
} from "../../utils/units";
import { useAppConfig } from "../../context/AppConfigContext";
import { statusColor } from "../../theme/theme";
import {
  DASHBOARD_CHART_MAX_TANKS,
  REFRESH_MS,
  ROUTES,
} from "../../config/appConfig";
import PageHeader from "../../Components/Common/PageHeader";
import StatCard from "../../Components/Common/StatCard";
import SectionCard from "../../Components/Common/SectionCard";
import ChartBox from "../../Components/Common/ChartBox";
import DataTable from "../../Components/Common/DataTable";
import StatusChip from "../../Components/Common/StatusChip";
import LoadingScreen from "../../Components/Common/LoadingScreen";

export default function Dashboard() {
  const navigate = useNavigate();
  const theme = useTheme();
  const { tankStatuses } = useAppConfig();
  const [summary, setSummary] = useState({
    totalTanks: 0,
    online: 0,
    offline: 0,
    inactive: 0,
  });
  const [tanks, setTanks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.get("/dashboard");
      const { summary: s, tanks: t } = res.data.data;
      setSummary(s);
      setTanks(t || []);
      setLastUpdated(new Date());
    } catch (err) {
      setError(
        err?.response?.data?.message || "Failed to load dashboard data.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
    const interval = setInterval(fetchDashboard, REFRESH_MS.dashboard);
    return () => clearInterval(interval);
  }, []);

  const totalTotalizer = tanks
    .filter((t) => t.latestData)
    .reduce((sum, t) => sum + (t.latestData?.totalizer || 0), 0);

  const onlinePercent = summary.totalTanks
    ? Math.round((summary.online / summary.totalTanks) * 100)
    : 0;

  const statCards = [
    {
      label: "Total Totalizer",
      value: fmtVolume(totalTotalizer),
      unit: VOLUME_UNIT,
      badge: "All Tanks",
      icon: <SpeedIcon />,
      color: "primary",
    },
    {
      label: "Total Tanks",
      value: summary.totalTanks,
      badge: "All Units",
      icon: <ShowChartIcon />,
      color: "accent",
    },
    {
      label: "Online Tanks",
      value: summary.online,
      badge: `${onlinePercent}% Active`,
      icon: <CheckCircleIcon />,
      color: "success",
    },
    {
      label: "Offline Tanks",
      value: summary.offline,
      badge: summary.offline > 0 ? "Need Check" : "All Good",
      icon: <CancelIcon />,
      color: "error",
    },
  ];

  // One slice per status the server knows about (summary is keyed by status value)
  const pieData = tankStatuses
    .map((s) => ({
      name: s.label,
      value: summary[s.value] || 0,
      color: theme.palette[statusColor(s.value)].main,
    }))
    .filter((d) => d.value > 0);

  const totalizerChartData = tanks
    .filter((t) => t.latestData?.totalizer)
    .slice(0, DASHBOARD_CHART_MAX_TANKS)
    .map((t) => ({
      name: t.tankName,
      totalizer: toM3(t.latestData.totalizer),
    }));

  const flowRateChartData = tanks
    .filter((t) => t.latestData?.flowRate != null)
    .slice(0, DASHBOARD_CHART_MAX_TANKS)
    .map((t) => ({ name: t.tankName, flowRate: toM3h(t.latestData.flowRate) }));

  if (loading && tanks.length === 0)
    return <LoadingScreen label="Loading dashboard..." />;

  const axisTick = { fill: theme.palette.chart.axis, fontSize: 11 };
  const primary = theme.palette.primary.main;

  const columns = [
    {
      id: "tankName",
      label: "Tank Name",
      sortValue: (t) => t.tankName,
      render: (t) => (
        <Typography variant="body2" fontWeight={700}>
          {t.tankName}
        </Typography>
      ),
    },
    {
      id: "deviceId",
      label: "Device ID",
      sortValue: (t) => t.deviceId,
      render: (t) => (
        <Typography variant="caption" color="info.main" fontFamily="monospace">
          {t.deviceId}
        </Typography>
      ),
    },
    { id: "location", label: "Location", sortValue: (t) => t.location },
    {
      id: "status",
      label: "Status",
      sortValue: (t) => t.status,
      render: (t) => <StatusChip status={t.status} />,
    },
    {
      id: "flowRate",
      label: "Flow Rate",
      align: "right",
      sortValue: (t) => t.latestData?.flowRate,
      render: (t) =>
        t.latestData
          ? `${fmtFlow(t.latestData.flowRate) ?? "-"} ${FLOW_UNIT}`
          : "—",
    },
    {
      id: "totalizer",
      label: "Totalizer",
      align: "right",
      sortValue: (t) => t.latestData?.totalizer,
      render: (t) =>
        t.latestData
          ? `${fmtVolume(t.latestData.totalizer) ?? "-"} ${VOLUME_UNIT}`
          : "—",
    },
    {
      id: "level",
      label: "Water Level",
      align: "right",
      sortValue: (t) => t.latestData?.waterLevelPercent,
      render: (t) =>
        t.latestData?.waterLevelPercent != null
          ? `${t.latestData.waterLevelPercent}%`
          : "—",
    },
    {
      id: "action",
      label: "Action",
      align: "center",
      render: (t) => (
        <Button
          size="small"
          variant="contained"
          onClick={() => navigate(ROUTES.tankDetail(t._id))}
        >
          View
        </Button>
      ),
    },
  ];

  return (
    <Box>
      <PageHeader
        subtitle={
          lastUpdated
            ? `Last updated: ${lastUpdated.toLocaleTimeString()}`
            : undefined
        }
        actions={
          <>
            {error && (
              <Typography variant="caption" color="error">
                {error}
              </Typography>
            )}
            <Button
              variant="outlined"
              startIcon={<RefreshIcon />}
              onClick={fetchDashboard}
              disabled={loading}
            >
              Refresh
            </Button>
          </>
        }
      />

      {/* Stat Cards */}
      <Box
        sx={{
          display: "grid",
          gap: 2.5,
          gridTemplateColumns: {
            xs: "1fr",
            md: "repeat(2, 1fr)",
            xl: "repeat(4, 1fr)",
          },
        }}
      >
        {statCards.map((card) => (
          <StatCard key={card.label} {...card} />
        ))}
      </Box>

      {/* Charts Row 1 */}
      <Box
        sx={{
          mt: 3,
          display: "grid",
          gap: 3,
          gridTemplateColumns: { xs: "1fr", xl: "2fr 1fr" },
        }}
      >
        <SectionCard
          title="Totalizer by Tank"
          subtitle="Current totalizer reading across all tanks"
        >
          <ChartBox
            empty={totalizerChartData.length === 0}
            emptyText="No live data available"
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={totalizerChartData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke={theme.palette.chart.grid}
                />
                <XAxis
                  dataKey="name"
                  tick={axisTick}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis tick={axisTick} axisLine={false} tickLine={false} />
                <Tooltip
                  formatter={(v) => [
                    `${fmtVolume(v)} ${VOLUME_UNIT}`,
                    "Totalizer",
                  ]}
                />
                <Bar dataKey="totalizer" fill={primary} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartBox>
        </SectionCard>

        <SectionCard
          title="Tank Status"
          subtitle={tankStatuses.map((s) => s.label).join(" / ")}
        >
          <ChartBox
            empty={pieData.length === 0}
            emptyText="No tanks registered"
          >
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="45%"
                  outerRadius={90}
                  label={({ name, value }) => `${name}: ${value}`}
                >
                  {pieData.map((d) => (
                    <Cell key={d.name} fill={d.color} />
                  ))}
                </Pie>
                <Legend />
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </ChartBox>
        </SectionCard>
      </Box>

      {/* Flow Rate Chart */}
      <SectionCard
        title="Live Flow Rate"
        subtitle={`Current flow rate (${FLOW_UNIT}) across tanks`}
        sx={{ mt: 3 }}
      >
        <ChartBox
          height={256}
          empty={flowRateChartData.length === 0}
          emptyText="No flow rate data available"
        >
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={flowRateChartData}>
              <defs>
                <linearGradient id="flowGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={primary} stopOpacity={0.35} />
                  <stop offset="95%" stopColor={primary} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke={theme.palette.chart.grid}
              />
              <XAxis
                dataKey="name"
                tick={axisTick}
                axisLine={false}
                tickLine={false}
              />
              <YAxis tick={axisTick} axisLine={false} tickLine={false} />
              <Tooltip formatter={(v) => [`${v} ${FLOW_UNIT}`, "Flow Rate"]} />
              <Area
                type="monotone"
                dataKey="flowRate"
                stroke={primary}
                strokeWidth={2.5}
                fill="url(#flowGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </ChartBox>
      </SectionCard>

      {/* Tank List Table */}
      <SectionCard
        title="All Tanks"
        subtitle="Live status overview"
        disablePadding
        sx={{ mt: 3 }}
        action={
          <Button
            endIcon={<ArrowForwardIcon />}
            onClick={() => navigate(ROUTES.tanks)}
          >
            Manage Tanks
          </Button>
        }
      >
        <DataTable
          columns={columns}
          rows={tanks}
          paginate={false}
          size="small"
          emptyText="No tanks found"
        />
      </SectionCard>
    </Box>
  );
}
