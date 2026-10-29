import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  Activity,
  AlertTriangle,
  Clock,
  Cpu,
  HardDrive,
  RefreshCw,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip as ChartTooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useGetServerHealthQuery } from "../../redux/apiSlices/serverHealthApi";

const POLL_MS = 5000;

const getStatusColors = (pct) => {
  if (pct < 60) {
    return {
      accent: "#10B981",
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-500",
      badgeBg:
        "bg-emerald-50 text-emerald-700 border-emerald-200/50",
      bar: "from-emerald-500 to-emerald-400",
      label: "Healthy",
    };
  }
  if (pct < 85) {
    return {
      accent: "#F59E0B",
      iconBg: "bg-amber-50",
      iconColor: "text-amber-500",
      badgeBg: "bg-amber-50 text-amber-700 border-amber-200/50",
      bar: "from-amber-500 to-amber-400",
      label: "Moderate",
    };
  }
  return {
    accent: "#EF4444",
    iconBg: "bg-red-50",
    iconColor: "text-red-500",
    badgeBg: "bg-red-50 text-red-700 border-red-200/50",
    bar: "from-red-500 to-red-400",
    label: "Critical",
  };
};

const formatUptime = (uptime) => {
  if (!uptime) return "0m";
  const parts = [];
  if (uptime.days > 0) parts.push(`${uptime.days}d`);
  if (uptime.hours > 0) parts.push(`${uptime.hours}h`);
  if (uptime.minutes > 0) parts.push(`${uptime.minutes}m`);
  return parts.join(" ") || "0m";
};

const Card = ({ children, className = "" }) => (
  <div
    className={`bg-white rounded-2xl border border-slate-100 overflow-hidden ${className}`}
  >
    {children}
  </div>
);

const toNum = (value) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

const CustomTooltip = ({ active, payload, label, unit }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-slate-100 rounded-xl p-3 shadow-lg text-xs">
        <p className="text-slate-400 mb-1 font-medium">{label}</p>
        {payload.map((item) => (
          <p
            key={item.dataKey}
            className="font-bold text-slate-800"
            style={{ color: item.color }}
          >
            {item.name}: {toNum(item.value).toFixed(2)}
            {unit}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

const ServerHealth = () => {
  const {
    data: health,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useGetServerHealthQuery(undefined, {
    pollingInterval: POLL_MS,
    refetchOnFocus: true,
    refetchOnReconnect: true,
    skipPollingIfUnfocused: true,
  });

  const [memoryHistory, setMemoryHistory] = useState([]);
  const [loadHistory, setLoadHistory] = useState([]);

  useEffect(() => {
    if (!health) return;

    const nowStr = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    const memUsage = toNum(health.memory?.usedMemoryPercentage);
    const load1 = toNum(health.loadAverage?.["1min"]);
    const load5 = toNum(health.loadAverage?.["5min"]);
    const load15 = toNum(health.loadAverage?.["15min"]);
    const cpuUsage = toNum(health.cpuUsagePercentage ?? health.cpuUsage);

    setMemoryHistory((prev) => {
      const point = { time: nowStr, usage: memUsage };
      if (prev.length === 0) {
        return Array.from({ length: 12 }, (_, i) => ({
          time: `-${(12 - i) * 5}s`,
          usage: memUsage,
        }));
      }
      const updated = prev.length >= 20 ? prev.slice(1) : prev;
      return [...updated, point];
    });

    setLoadHistory((prev) => {
      const point = { time: nowStr, load1, load5, load15, cpuUsage };
      if (prev.length === 0) {
        return Array.from({ length: 12 }, (_, i) => ({
          time: `-${(12 - i) * 5}s`,
          load1,
          load5,
          load15,
          cpuUsage,
        }));
      }
      const updated = prev.length >= 20 ? prev.slice(1) : prev;
      return [...updated, point];
    });
  }, [health]);

  const handleRefresh = async () => {
    try {
      const result = await refetch();
      if (result.error) throw result.error;
      toast.success("Server metrics refreshed");
    } catch {
      toast.error("Failed to refresh system details");
    }
  };

  if (isLoading && !health) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-6">
        <span className="animate-spin rounded-full h-8 w-8 border-[3px] border-primary border-t-transparent mb-4" />
        <p className="text-sm font-medium text-slate-500">
          Retrieving system performance data...
        </p>
      </div>
    );
  }

  if (!health) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-6">
        <div className="h-16 w-16 bg-rose-50 text-rose-500 rounded-2xl flex items-center justify-center mb-4 border border-rose-100">
          <AlertTriangle className="w-8 h-8" />
        </div>
        <h3 className="text-lg font-bold text-slate-800">Connection Failed</h3>
        <p className="text-xs text-slate-400 max-w-sm mt-2 font-medium">
          Could not establish connection to the health API. Please check your
          network and backend server status.
        </p>
        <button
          type="button"
          onClick={handleRefresh}
          className="mt-4 h-9 px-4 text-xs font-semibold rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 inline-flex items-center gap-2"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Retry
        </button>
      </div>
    );
  }

  const memPct = toNum(health.memory?.usedMemoryPercentage);
  const cpuPct = toNum(health.cpuUsagePercentage ?? health.cpuUsage);
  const load1 = toNum(health.loadAverage?.["1min"]);
  const load5 = toNum(health.loadAverage?.["5min"]);
  const load15 = toNum(health.loadAverage?.["15min"]);
  const loadIsIdle = load1 === 0 && load5 === 0 && load15 === 0;
  const loadMax = Math.max(
    1,
    ...loadHistory.map((point) =>
      Math.max(point.load1 || 0, point.load5 || 0, point.load15 || 0)
    )
  );
  const sc = getStatusColors(memPct);
  const cpuColors = getStatusColors(cpuPct);

  const cards = [
    {
      accent: cpuColors.accent,
      iconBg: cpuColors.iconBg,
      iconColor: cpuColors.iconColor,
      icon: <Cpu className="w-4 h-4" />,
      badgeBg: cpuColors.badgeBg,
      badgeLabel: `${cpuPct.toFixed(1)}%`,
      label: "CPU cores",
      value: health.cpuCores ?? "—",
      sub: "Available processors",
    },
    {
      accent: sc.accent,
      iconBg: sc.iconBg,
      iconColor: sc.iconColor,
      icon: <HardDrive className="w-4 h-4" />,
      badgeBg: sc.badgeBg,
      badgeLabel: `${memPct.toFixed(1)}%`,
      label: "Memory usage",
      value: `${health.memory?.usedMemory?.GB ?? "—"} GB`,
      sub: `of ${health.memory?.totalMemory?.GB ?? "—"} GB total`,
    },
    {
      accent: "#8B5CF6",
      iconBg: "bg-violet-50",
      iconColor: "text-violet-500",
      icon: <Activity className="w-4 h-4" />,
      badgeBg: "bg-violet-50 text-violet-700 border-violet-200/50",
      badgeLabel: loadIsIdle ? "Idle" : "Live",
      label: "Load avg (1m)",
      value: load1.toFixed(2),
      sub: `5m: ${load5.toFixed(2)} | 15m: ${load15.toFixed(2)}`,
    },
    {
      accent: "#3B82F6",
      iconBg: "bg-blue-50",
      iconColor: "text-blue-500",
      icon: <Clock className="w-4 h-4" />,
      badgeBg: "bg-blue-50 text-blue-700 border-blue-200/50",
      badgeLabel: "Running",
      label: "System uptime",
      value: formatUptime(health.uptime),
      sub: "Continuous operation",
    },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div className="flex items-center gap-3">
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500" />
          </span>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-800">
              System Health & Infrastructure Monitor
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Live server resources and system performance metrics
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-400 font-medium">
            Last Updated:{" "}
            {health.timestamp
              ? new Date(health.timestamp).toLocaleTimeString()
              : "—"}
          </span>
          <button
            type="button"
            onClick={handleRefresh}
            disabled={isFetching}
            className="flex items-center gap-2 rounded-xl hover:bg-slate-50 border border-slate-200 text-xs font-semibold h-9 px-3 bg-white text-slate-700 disabled:opacity-50"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isFetching ? "animate-spin" : ""}`}
            />
            Refresh All
          </button>
        </div>
      </div>

      {isError && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
          Live refresh failed. Showing the last successful snapshot.
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card) => (
          <div
            key={card.label}
            className="bg-white rounded-2xl border border-slate-100 overflow-hidden hover:border-slate-200/80 hover:shadow-sm transition-all duration-200"
          >
            <div className="h-1 w-full" style={{ background: card.accent }} />
            <div className="p-5">
              <div className="flex items-center justify-between mb-3.5">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center ${card.iconBg} ${card.iconColor}`}
                >
                  {card.icon}
                </div>
                <span
                  className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${card.badgeBg}`}
                >
                  {card.badgeLabel}
                </span>
              </div>
              <p className="text-xs text-slate-400 font-medium mb-0.5">
                {card.label}
              </p>
              <p className="text-2xl font-bold text-slate-800 leading-none">
                {card.value}
              </p>
              <p className="text-xs text-slate-400 mt-2 font-medium">
                {card.sub}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <div className="p-5 pb-4">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
              <h2 className="text-sm font-semibold text-slate-800">
                Memory Usage Trend
              </h2>
            </div>
          </div>
          <div className="px-2 pb-2">
            <ResponsiveContainer width="100%" height={220} minWidth={0}>
              <AreaChart
                data={memoryHistory}
                margin={{ top: 5, right: 10, left: -15, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="memGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#f8fafc"
                  vertical={false}
                />
                <XAxis
                  dataKey="time"
                  stroke="#94a3b8"
                  tick={{ fontSize: 10, fill: "#64748b" }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="#94a3b8"
                  tick={{ fontSize: 10, fill: "#64748b" }}
                  tickLine={false}
                  axisLine={false}
                  domain={[0, 100]}
                  tickFormatter={(v) => `${v}%`}
                />
                <ChartTooltip content={<CustomTooltip unit="%" />} />
                <Area
                  type="monotone"
                  dataKey="usage"
                  stroke="#3B82F6"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#memGrad)"
                  dot={false}
                  activeDot={{ r: 4, fill: "#3B82F6", strokeWidth: 0 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <div className="p-5 pb-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-violet-500" />
                <h2 className="text-sm font-semibold text-slate-800">
                  System Load Trend
                </h2>
              </div>
              <div className="flex items-center gap-2 text-[10px] font-medium text-slate-400">
                <span className="inline-flex items-center gap-1">
                  <span className="w-2 h-0.5 bg-violet-500 rounded" /> 1m
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2 h-0.5 bg-indigo-400 rounded" /> 5m
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2 h-0.5 bg-fuchsia-400 rounded" /> 15m
                </span>
              </div>
            </div>
          </div>
          <div className="px-2 pb-2 relative">
            <ResponsiveContainer width="100%" height={220} minWidth={0}>
              <LineChart
                data={loadHistory}
                margin={{ top: 8, right: 12, left: 0, bottom: 8 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#f1f5f9"
                  vertical={false}
                />
                <XAxis
                  dataKey="time"
                  stroke="#94a3b8"
                  tick={{ fontSize: 10, fill: "#64748b" }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="#94a3b8"
                  tick={{ fontSize: 10, fill: "#64748b" }}
                  tickLine={false}
                  axisLine={false}
                  domain={[0, loadMax]}
                  allowDecimals
                />
                <ChartTooltip content={<CustomTooltip unit="" />} />
                <Line
                  type="monotone"
                  name="1m"
                  dataKey="load1"
                  stroke="#8B5CF6"
                  strokeWidth={2}
                  dot={{ r: 3, fill: "#8B5CF6", strokeWidth: 0 }}
                  activeDot={{ r: 5, fill: "#8B5CF6", strokeWidth: 0 }}
                  isAnimationActive={false}
                />
                <Line
                  type="monotone"
                  name="5m"
                  dataKey="load5"
                  stroke="#818CF8"
                  strokeWidth={2}
                  dot={{ r: 3, fill: "#818CF8", strokeWidth: 0 }}
                  activeDot={{ r: 5, fill: "#818CF8", strokeWidth: 0 }}
                  isAnimationActive={false}
                />
                <Line
                  type="monotone"
                  name="15m"
                  dataKey="load15"
                  stroke="#E879F9"
                  strokeWidth={2}
                  strokeDasharray="4 4"
                  dot={{ r: 3, fill: "#E879F9", strokeWidth: 0 }}
                  activeDot={{ r: 5, fill: "#E879F9", strokeWidth: 0 }}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
            {loadIsIdle && (
              <div className="absolute inset-x-6 top-6 rounded-xl bg-white/80 border border-slate-100 px-3 py-2 text-center pointer-events-none">
                <p className="text-xs font-semibold text-slate-700">
                  Load average is 0.00
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  API is returning idle load (1m / 5m / 15m). This is normal on
                  Windows servers.
                </p>
              </div>
            )}
          </div>
        </Card>
      </div>

      <Card>
        <div className="p-5 pb-4 border-b border-slate-100">
          <h2 className="text-sm font-semibold text-slate-800">
            System Memory Allocation
          </h2>
        </div>
        <div className="p-5 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              {
                label: "Total System RAM",
                gb: health.memory?.totalMemory?.GB,
                mb: health.memory?.totalMemory?.MB,
                color: "text-slate-800",
              },
              {
                label: "Used RAM",
                gb: health.memory?.usedMemory?.GB,
                mb: health.memory?.usedMemory?.MB,
                color: "text-amber-600",
              },
              {
                label: "Free / Available RAM",
                gb: health.memory?.freeMemory?.GB,
                mb: health.memory?.freeMemory?.MB,
                color: "text-emerald-600",
              },
            ].map((item) => (
              <div
                key={item.label}
                className="bg-slate-50 rounded-xl p-4 border border-slate-100"
              >
                <p className="text-xs text-slate-400 font-medium mb-1">
                  {item.label}
                </p>
                <p className={`text-xl font-bold ${item.color}`}>
                  {item.gb ?? "—"} GB
                </p>
                <p className="text-xs text-slate-400 mt-1 font-mono">
                  {item.mb ?? "—"} MB
                </p>
              </div>
            ))}
          </div>

          <div>
            <div className="flex justify-between text-xs text-slate-400 mb-2 font-medium">
              <span>Overall Utilization Status</span>
              <span className="font-semibold" style={{ color: sc.accent }}>
                {memPct.toFixed(2)}% — {sc.label}
              </span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden border border-slate-200/20">
              <div
                className={`h-full rounded-full bg-gradient-to-r ${sc.bar} transition-all duration-700`}
                style={{ width: `${Math.min(100, memPct)}%` }}
              />
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default ServerHealth;
