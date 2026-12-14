import { useEffect, useState, useCallback, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Chip,
  Paper,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts";
import PlaceIcon from "@mui/icons-material/Place";
import MemoryIcon from "@mui/icons-material/Memory";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import RefreshIcon from "@mui/icons-material/Refresh";
import WaterDropIcon from "@mui/icons-material/WaterDrop";
import ShowChartIcon from "@mui/icons-material/ShowChart";
import SpeedIcon from "@mui/icons-material/Speed";
import FiberManualRecordIcon from "@mui/icons-material/FiberManualRecord";
import io from "socket.io-client";
import api from "../../utils/api";
import {
  FLOW_UNIT,
  VOLUME_UNIT,
  toM3h,
  toM3,
  fmtFlow,
  fmtVolume,
} from "../../utils/units";
import {
  API_URL,
  CHART_CUSTOM_MAX_DAYS,
  CHART_RANGES,
  REFRESH_MS,
} from "../../config/appConfig";
import ReadingsTable from "../../Components/Admin/ReadingsTable";
import PageHeader from "../../Components/Common/PageHeader";
import StatCard from "../../Components/Common/StatCard";
import SectionCard from "../../Components/Common/SectionCard";
import ChartBox from "../../Components/Common/ChartBox";
import StatusChip from "../../Components/Common/StatusChip";
import LoadingScreen from "../../Components/Common/LoadingScreen";

const DEFAULT_RANGE = CHART_RANGES[0].key;
const MS_PER_DAY = 86400000;

const todayInput = () => {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

// Axis label detail depends on bucket size
const formatBucket = (t, bucketMinutes) => {
  const d = new Date(t);
  if (bucketMinutes <= 5)
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  if (bucketMinutes <= 30)
    return d.toLocaleString([], {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  if (bucketMinutes <= 120)
    return d.toLocaleString([], {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
    });
  return d.toLocaleDateString([], { day: "2-digit", month: "short" });
};

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const p = payload[0].payload;
  return (
    <Paper elevation={4} sx={{ px: 2, py: 1.5 }}>
      <Typography
        variant="caption"
        color="text.secondary"
        fontWeight={700}
        display="block"
        sx={{ mb: 0.5 }}
      >
        {new Date(p.t).toLocaleString()}
      </Typography>
      <Typography
        variant="caption"
        color="primary"
        fontWeight={700}
        display="block"
      >
        Avg Flow: {p.flowAvg ?? "—"} {FLOW_UNIT}
      </Typography>
      <Typography variant="caption" color="text.secondary" display="block">
        Max Flow: {p.flowMax ?? "—"} {FLOW_UNIT}
      </Typography>
      <Typography
        variant="caption"
        color="success.main"
        fontWeight={700}
        display="block"
      >
        Totalizer: {fmtVolume(p.totalizer) ?? "—"} {VOLUME_UNIT}
      </Typography>
      {p.level != null && (
        <Typography variant="caption" color="warning.main" display="block">
          Water Level: {p.level}%
        </Typography>
      )}
      <Typography variant="caption" color="text.disabled" display="block">
        {p.count} reading{p.count === 1 ? "" : "s"}
      </Typography>
    </Paper>
  );
};

export default function TankDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const theme = useTheme();

  const [tank, setTank] = useState(null);
  const [latestData, setLatestData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [liveConnected, setLiveConnected] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);

  // Chart range
  const [range, setRange] = useState(DEFAULT_RANGE);
  const [customFrom, setCustomFrom] = useState("");
  const [customTo, setCustomTo] = useState(todayInput());
  const [appliedCustom, setAppliedCustom] = useState(null);
  const [chart, setChart] = useState({ points: [], bucketMinutes: 5 });
  const [chartLoading, setChartLoading] = useState(false);
  const [chartError, setChartError] = useState(null);
  const lastChartFetch = useRef(0);

  const fetchDetail = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const dashRes = await api.get(`/dashboard/${id}`);
      const { tank: t, latestData: ld } = dashRes.data.data;
      setTank(t);
      setLatestData(ld);
      setLastUpdated(new Date());
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load tank data.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchDetail();
  }, [fetchDetail]);

  const fetchChart = useCallback(
    async ({ silent = false } = {}) => {
      if (range === "custom" && !appliedCustom) return;
      try {
        if (!silent) setChartLoading(true);
        setChartError(null);
        const params =
          range === "custom"
            ? {
                from: new Date(`${appliedCustom.from}T00:00:00`).toISOString(),
                to: new Date(`${appliedCustom.to}T23:59:59.999`).toISOString(),
              }
            : { range };
        params.tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
        const res = await api.get(`/iot/chart/${id}`, { params });
        const { points, bucketMinutes } = res.data.data;
        setChart({
          bucketMinutes,
          points: points.map((p) => ({
            ...p,
            flowAvg: toM3h(p.flowAvg),
            flowMax: toM3h(p.flowMax),
            totalizer: toM3(p.totalizer),
            label: formatBucket(p.t, bucketMinutes),
          })),
        });
        lastChartFetch.current = Date.now();
      } catch (err) {
        setChartError(
          err?.response?.data?.errors?.join(", ") ||
            err?.response?.data?.message ||
            "Failed to load chart.",
        );
      } finally {
        if (!silent) setChartLoading(false);
      }
    },
    [id, range, appliedCustom],
  );

  useEffect(() => {
    fetchChart();
  }, [fetchChart]);

  // Keep the live chart fresh without reloading on every single reading
  const fetchChartRef = useRef(fetchChart);
  fetchChartRef.current = fetchChart;
  const rangeRef = useRef(range);
  rangeRef.current = range;

  const applyCustomRange = () => {
    if (!customFrom || !customTo)
      return setChartError("Select both From and To dates.");
    if (customFrom > customTo)
      return setChartError('"From" date must be before "To" date.');
    const days = (new Date(customTo) - new Date(customFrom)) / MS_PER_DAY + 1;
    if (days > CHART_CUSTOM_MAX_DAYS)
      return setChartError(
        `Custom range can be at most ${CHART_CUSTOM_MAX_DAYS} days.`,
      );
    setAppliedCustom({ from: customFrom, to: customTo });
    return undefined;
  };

  // Socket.IO — real-time updates
  useEffect(() => {
    if (!id) return;
    const socket = io(API_URL, { transports: ["websocket"] });

    socket.on("connect", () => {
      setLiveConnected(true);
      socket.emit("subscribe:tank", id);
    });
    socket.on("disconnect", () => setLiveConnected(false));

    socket.on("tank:data", (data) => {
      if (data.tankId !== id) return;
      setLatestData({
        flowRate: data.flowRate,
        totalizer: data.totalizer,
        waterLevelPercent: data.waterLevelPercent,
        timestamp: data.timestamp,
      });
      setLastUpdated(new Date());
      // Default (1-day) view: refresh the chart at most once per interval
      if (
        rangeRef.current === DEFAULT_RANGE &&
        Date.now() - lastChartFetch.current > REFRESH_MS.liveChart
      ) {
        fetchChartRef.current({ silent: true });
      }
      setTank((prev) =>
        prev ? { ...prev, status: data.status, lastSeen: data.lastSeen } : prev,
      );
    });

    socket.on("tank:status", (data) => {
      if (data.tankId !== id) return;
      setTank((prev) => (prev ? { ...prev, status: data.status } : prev));
    });

    return () => {
      socket.emit("unsubscribe:tank", id);
      socket.disconnect();
    };
  }, [id]);

  if (loading) return <LoadingScreen label="Loading tank data..." />;

  if (error || !tank) {
    return (
      <Stack
        alignItems="center"
        justifyContent="center"
        spacing={2}
        sx={{ minHeight: "60vh" }}
      >
        <Typography color="error" fontWeight={600}>
          {error || "Tank not found."}
        </Typography>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate(-1)}>
          Go Back
        </Button>
      </Stack>
    );
  }

  const status = tank.status || "inactive";
  const rangeTitle = CHART_RANGES.find((r) => r.key === range)?.title;
  const axisTick = { fill: theme.palette.chart.axis, fontSize: 10 };
  const axisLabel = { fill: theme.palette.text.disabled, fontSize: 10 };
  const primary = theme.palette.primary.main;
  const success = theme.palette.success.main;

  return (
    <Box>
      <PageHeader
        title={tank.tankName}
        subtitle={
          <Stack
            component="span"
            direction="row"
            spacing={2}
            alignItems="center"
            flexWrap="wrap"
            useFlexGap
          >
            <Stack
              component="span"
              direction="row"
              spacing={0.5}
              alignItems="center"
            >
              <PlaceIcon sx={{ fontSize: 16 }} /> {tank.location}
            </Stack>
            <Stack
              component="span"
              direction="row"
              spacing={0.5}
              alignItems="center"
            >
              <MemoryIcon sx={{ fontSize: 16 }} /> {tank.deviceId}
            </Stack>
            {lastUpdated && (
              <Typography
                component="span"
                variant="caption"
                color="text.disabled"
              >
                Last updated: {lastUpdated.toLocaleTimeString()}
              </Typography>
            )}
          </Stack>
        }
        actions={
          <>
            <Chip
              size="small"
              variant="outlined"
              color={liveConnected ? "success" : "neutral"}
              icon={<FiberManualRecordIcon sx={{ fontSize: 12 }} />}
              label={liveConnected ? "Live" : "Disconnected"}
            />
            <StatusChip status={status} />
            <Button
              size="small"
              variant="outlined"
              startIcon={<RefreshIcon />}
              onClick={() => {
                fetchDetail();
                fetchChart();
              }}
            >
              Refresh
            </Button>
          </>
        }
      />

      {/* 3 Metric Cards */}
      <Box
        sx={{
          display: "grid",
          gap: 2.5,
          gridTemplateColumns: {
            xs: "1fr",
            sm: "repeat(2, 1fr)",
            xl: "repeat(2, 1fr)",
          },
        }}
      >
        <StatCard
          label="Flow Rate"
          value={fmtFlow(latestData?.flowRate)}
          unit={FLOW_UNIT}
          badge="Live"
          icon={<WaterDropIcon />}
          color="primary"
        />
        <StatCard
          label="Totalizer"
          value={fmtVolume(latestData?.totalizer)}
          unit={VOLUME_UNIT}
          badge="Cumulative"
          icon={<ShowChartIcon />}
          color="success"
        />
        
      </Box>

      {/* Flow / Totalizer chart with selectable range */}
      <SectionCard
        sx={{ mt: 3 }}
        title="Flow & Totalizer"
        subtitle={[
          range === "custom"
            ? appliedCustom
              ? `${new Date(appliedCustom.from).toLocaleDateString()} – ${new Date(appliedCustom.to).toLocaleDateString()}`
              : "Pick a date range"
            : rangeTitle,
          `${chart.bucketMinutes < 60 ? `${chart.bucketMinutes}-minute` : `${chart.bucketMinutes / 60}-hour`} averages`,
        ].join(" · ")}
      >
        <Stack spacing={1.5} sx={{ mb: 2 }} alignItems="flex-start">
          <ToggleButtonGroup
            exclusive
            size="small"
            color="primary"
            value={range}
            onChange={(_, value) => {
              if (value) {
                setChartError(null);
                setRange(value);
              }
            }}
          >
            {CHART_RANGES.map((r) => (
              <ToggleButton key={r.key} value={r.key} sx={{ px: 2 }}>
                {r.label}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>

          {range === "custom" && (
            <Stack
              direction="row"
              spacing={1}
              alignItems="center"
              flexWrap="wrap"
              useFlexGap
            >
              <TextField
                type="date"
                label="From"
                value={customFrom}
                onChange={(e) => setCustomFrom(e.target.value)}
                InputLabelProps={{ shrink: true }}
                inputProps={{ max: customTo || todayInput() }}
                sx={{ width: 170 }}
              />
              <TextField
                type="date"
                label="To"
                value={customTo}
                onChange={(e) => setCustomTo(e.target.value)}
                InputLabelProps={{ shrink: true }}
                inputProps={{ min: customFrom, max: todayInput() }}
                sx={{ width: 170 }}
              />
              <Button variant="contained" onClick={applyCustomRange}>
                Apply
              </Button>
            </Stack>
          )}
        </Stack>

        {chartError && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {chartError}
          </Alert>
        )}

        <ChartBox
          height={320}
          loading={chartLoading}
          empty={chart.points.length === 0}
          emptyText="No readings in this period"
          emptyHint="Try a longer range, or check that the device is sending data"
        >
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={chart.points}>
              <defs>
                <linearGradient id="flowAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={primary} stopOpacity={0.25} />
                  <stop offset="95%" stopColor={primary} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke={theme.palette.chart.grid}
              />
              <XAxis
                dataKey="label"
                tick={axisTick}
                axisLine={false}
                tickLine={false}
                interval="preserveStartEnd"
                minTickGap={24}
              />
              <YAxis
                yAxisId="left"
                tick={axisTick}
                axisLine={false}
                tickLine={false}
                label={{
                  value: FLOW_UNIT,
                  angle: -90,
                  position: "insideLeft",
                  dx: -4,
                  ...axisLabel,
                }}
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                tick={axisTick}
                axisLine={false}
                tickLine={false}
                label={{
                  value: VOLUME_UNIT,
                  angle: 90,
                  position: "insideRight",
                  dx: 4,
                  ...axisLabel,
                }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: 12, paddingTop: 12 }} />
              <Area
                yAxisId="left"
                type="monotone"
                dataKey="flowAvg"
                name="Flow Rate (avg)"
                stroke={primary}
                strokeWidth={2.5}
                fill="url(#flowAreaGrad)"
                dot={false}
                activeDot={{ r: 5, fill: primary }}
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="totalizer"
                name="Totalizer"
                stroke={success}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 5, fill: success }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </ChartBox>
      </SectionCard>

      {/* All readings for this tank — paginated, date filter, export */}
      <Box sx={{ mt: 3 }}>
        <ReadingsTable tankId={id} title={`${tank.tankName} — Readings`} />
      </Box>
    </Box>
  );
}
