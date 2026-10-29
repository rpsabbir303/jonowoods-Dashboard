import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  Activity,
  AlertTriangle,
  Clock,
  Cpu,
  Database,
  HardDrive,
  Layers,
  RefreshCw,
  Server,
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

const toNum = (value) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

const formatBytes = (value) => {
  if (value === undefined || value === null || value === "") return "—";
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return String(value);
  return parsed.toLocaleString();
};

const formatGb = (value) => {
  if (value === undefined || value === null || value === "") return "—";
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return String(value);
  return parsed % 1 === 0 ? String(parsed) : parsed.toFixed(2);
};

const capitalize = (value, fallback = "Unknown") => {
  if (value === undefined || value === null || value === "") return fallback;
  const text = String(value);
  return text.charAt(0).toUpperCase() + text.slice(1);
};

const getStatusColors = (pct) => {
  if (pct < 60) {
    return {
      accent: "#10B981",
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-500",
      badgeBg: "bg-emerald-50 text-emerald-700 border-emerald-200",
      bar: "bg-emerald-500",
      label: "Healthy",
    };
  }
  if (pct < 85) {
    return {
      accent: "#F59E0B",
      iconBg: "bg-amber-50",
      iconColor: "text-amber-500",
      badgeBg: "bg-amber-50 text-amber-700 border-amber-200",
      bar: "bg-amber-500",
      label: "Moderate",
    };
  }
  return {
    accent: "#EF4444",
    iconBg: "bg-red-50",
    iconColor: "text-red-500",
    badgeBg: "bg-red-50 text-red-700 border-red-200",
    bar: "bg-red-500",
    label: "Critical",
  };
};

const getOverallMeta = (status) => {
  switch (String(status || "").toLowerCase()) {
    case "critical":
      return { ...getStatusColors(90), headline: "Critical Attention Needed", label: "Critical" };
    case "moderate":
      return { ...getStatusColors(70), headline: "Elevated Load", label: "Moderate" };
    default:
      return { ...getStatusColors(20), headline: "System Operational", label: "Healthy" };
  }
};

const getServiceMeta = (status) => {
  const connected = String(status || "").toLowerCase() === "connected";
  return {
    label: capitalize(status, "Disconnected"),
    badgeBg: connected
      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
      : "bg-rose-50 text-rose-700 border-rose-200",
    iconBg: connected ? "bg-emerald-50" : "bg-rose-50",
    iconColor: connected ? "text-emerald-500" : "text-rose-500",
    accent: connected ? "#10B981" : "#EF4444",
  };
};

const formatUptime = (uptime) => {
  if (!uptime) return "0d 0h 0m";
  return `${uptime.days ?? 0}d ${uptime.hours ?? 0}h ${uptime.minutes ?? 0}m`;
};

const formatTimestamp = (iso) => {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString();
};

const Card = ({ children, className = "" }) => (
  <div className={`overflow-hidden rounded-2xl border border-slate-100 bg-white ${className}`}>
    {children}
  </div>
);

const CustomTooltip = ({ active, payload, label, unit }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-slate-100 bg-white p-3 text-xs shadow-sm">
      <p className="mb-1 font-medium text-slate-400">{label}</p>
      {payload.map((item) => (
        <p key={item.dataKey} className="font-semibold" style={{ color: item.color }}>
          {item.name}: {toNum(item.value).toFixed(2)}
          {unit}
        </p>
      ))}
    </div>
  );
};

const AccentCard = ({ accent, icon, iconBg, iconColor, badge, badgeBg, label, value, sub }) => (
  <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white">
    <div className="h-1 w-full" style={{ background: accent }} />
    <div className="p-5">
      <div className="mb-3.5 flex items-center justify-between">
        <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${iconBg} ${iconColor}`}>
          {icon}
        </div>
        {badge ? (
          <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badgeBg}`}>
            {badge}
          </span>
        ) : null}
      </div>
      <p className="mb-0.5 text-xs font-medium text-slate-400">{label}</p>
      <p className="text-2xl font-bold leading-none text-slate-800">{value}</p>
      {sub ? <p className="mt-2 text-xs font-medium text-slate-400">{sub}</p> : null}
    </div>
  </div>
);

const MemoryBox = ({ label, unit, color = "text-slate-800" }) => (
  <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
    <p className="mb-1 text-xs font-medium text-slate-400">{label}</p>
    <p className={`text-xl font-bold ${color}`}>{formatGb(unit?.GB)} GB</p>
    <p className="mt-1 font-mono text-xs text-slate-400">{formatBytes(unit?.MB)} MB</p>
    <p className="mt-0.5 font-mono text-[11px] text-slate-400">
      {formatBytes(unit?.bytes)} bytes
    </p>
  </div>
);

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
      <div className="flex min-h-[60vh] flex-col items-center justify-center p-6 text-center">
        <span className="mb-4 h-8 w-8 animate-spin rounded-full border-[3px] border-primary border-t-transparent" />
        <p className="text-sm font-medium text-slate-500">
          Retrieving system performance data...
        </p>
      </div>
    );
  }

  if (!health) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center p-6 text-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-rose-100 bg-rose-50 text-rose-500">
          <AlertTriangle className="h-8 w-8" />
        </div>
        <h3 className="text-lg font-bold text-slate-800">Connection Failed</h3>
        <p className="mt-2 max-w-sm text-xs font-medium text-slate-400">
          Could not establish connection to the health API. Please check your network and backend
          server status.
        </p>
        <button
          type="button"
          onClick={handleRefresh}
          className="mt-4 inline-flex h-9 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50"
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
    load1,
    load5,
    load15,
    ...loadHistory.map((point) =>
      Math.max(point.load1 || 0, point.load5 || 0, point.load15 || 0)
    )
  );
  const overall = getOverallMeta(health.status);
  const database = getServiceMeta(health.database?.status);
  const redis = getServiceMeta(health.redis?.status);
  const memColors = getStatusColors(memPct);
  const cpuColors = getStatusColors(cpuPct);
  const processMem = health.memory?.process || {};
  const queues = Array.isArray(health.queues) ? health.queues : [];

  return (
    <div className="mx-auto max-w-7xl space-y-6 pb-8">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-5 md:flex-row md:items-center">
        <div className="flex items-center gap-3">
          <span className="relative flex h-3 w-3">
            <span
              className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-75"
              style={{ background: overall.accent }}
            />
            <span
              className="relative inline-flex h-3 w-3 rounded-full"
              style={{ background: overall.accent }}
            />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight text-slate-800">
                System Health & Infrastructure Monitor
              </h1>
              <span className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${overall.badgeBg}`}>
                {overall.headline}
              </span>
            </div>
            <p className="mt-1 text-sm text-slate-500">
              Status: <span className="font-semibold text-slate-700">{capitalize(health.status)}</span>
              {" · "}
              Last Updated: {formatTimestamp(health.timestamp)}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={isFetching}
          className="inline-flex h-9 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isFetching ? "animate-spin" : ""}`} />
          Refresh All
        </button>
      </div>

      {isError && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
          Live refresh failed. Showing the last successful snapshot.
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <AccentCard
          accent={overall.accent}
          icon={<Activity className="h-4 w-4" />}
          iconBg={overall.iconBg}
          iconColor={overall.iconColor}
          badge={overall.label}
          badgeBg={overall.badgeBg}
          label="System status"
          value={capitalize(health.status)}
          sub={overall.headline}
        />
        <AccentCard
          accent={database.accent}
          icon={<Database className="h-4 w-4" />}
          iconBg={database.iconBg}
          iconColor={database.iconColor}
          badge={database.label}
          badgeBg={database.badgeBg}
          label="MongoDB database"
          value={database.label}
          sub={`readyState: ${health.database?.readyState ?? "—"}`}
        />
        <AccentCard
          accent={redis.accent}
          icon={<Layers className="h-4 w-4" />}
          iconBg={redis.iconBg}
          iconColor={redis.iconColor}
          badge={redis.label}
          badgeBg={redis.badgeBg}
          label="Redis cache"
          value={redis.label}
          sub={`status: ${health.redis?.status ?? "—"}`}
        />
        <AccentCard
          accent="#3B82F6"
          icon={<Clock className="h-4 w-4" />}
          iconBg="bg-blue-50"
          iconColor="text-blue-500"
          badge="Running"
          badgeBg="bg-blue-50 text-blue-700 border-blue-200"
          label="System uptime"
          value={formatUptime(health.uptime)}
          sub={`${health.uptime?.days ?? 0} days · ${health.uptime?.hours ?? 0} hours · ${health.uptime?.minutes ?? 0} minutes`}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <AccentCard
          accent={cpuColors.accent}
          icon={<Cpu className="h-4 w-4" />}
          iconBg={cpuColors.iconBg}
          iconColor={cpuColors.iconColor}
          badge={`${cpuPct.toFixed(2)}%`}
          badgeBg={cpuColors.badgeBg}
          label="CPU usage"
          value={`${cpuPct.toFixed(2)}%`}
          sub={`${health.cpuCores ?? 0} cores · cpuUsage ${toNum(health.cpuUsage).toFixed(2)}%`}
        />
        <AccentCard
          accent="#6366F1"
          icon={<Server className="h-4 w-4" />}
          iconBg="bg-indigo-50"
          iconColor="text-indigo-500"
          badge="Active"
          badgeBg="bg-indigo-50 text-indigo-700 border-indigo-200"
          label="CPU cores"
          value={health.cpuCores ?? "—"}
          sub="Available processors"
        />
        <AccentCard
          accent={memColors.accent}
          icon={<HardDrive className="h-4 w-4" />}
          iconBg={memColors.iconBg}
          iconColor={memColors.iconColor}
          badge={`${memPct.toFixed(2)}%`}
          badgeBg={memColors.badgeBg}
          label="Memory usage"
          value={`${formatGb(health.memory?.usedMemory?.GB)} GB`}
          sub={`of ${formatGb(health.memory?.totalMemory?.GB)} GB total`}
        />
        <AccentCard
          accent="#8B5CF6"
          icon={<Activity className="h-4 w-4" />}
          iconBg="bg-violet-50"
          iconColor="text-violet-500"
          badge={loadIsIdle ? "Idle" : "Live"}
          badgeBg="bg-violet-50 text-violet-700 border-violet-200"
          label="Load avg (1m)"
          value={load1.toFixed(2)}
          sub={`5m: ${load5.toFixed(2)} | 15m: ${load15.toFixed(2)}`}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <div className="p-5 pb-4">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-blue-500" />
              <h2 className="text-sm font-semibold text-slate-800">Memory Usage Trend</h2>
              <span className="ml-auto font-mono text-xs text-slate-500">{memPct.toFixed(2)}%</span>
            </div>
          </div>
          <div className="px-2 pb-2">
            <ResponsiveContainer width="100%" height={220} minWidth={0}>
              <AreaChart data={memoryHistory} margin={{ top: 5, right: 10, left: -15, bottom: 0 }}>
                <defs>
                  <linearGradient id="memGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f8fafc" vertical={false} />
                <XAxis dataKey="time" stroke="#94a3b8" tick={{ fontSize: 10, fill: "#64748b" }} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" tick={{ fontSize: 10, fill: "#64748b" }} tickLine={false} axisLine={false} domain={[0, 100]} tickFormatter={(v) => `${v}%`} />
                <ChartTooltip content={<CustomTooltip unit="%" />} />
                <Area type="monotone" name="Memory" dataKey="usage" stroke="#3B82F6" strokeWidth={2} fill="url(#memGrad)" fillOpacity={1} dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <div className="p-5 pb-4">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
              <h2 className="text-sm font-semibold text-slate-800">CPU Usage Trend</h2>
              <span className="ml-auto font-mono text-xs text-slate-500">{cpuPct.toFixed(2)}%</span>
            </div>
          </div>
          <div className="px-2 pb-2">
            <ResponsiveContainer width="100%" height={220} minWidth={0}>
              <AreaChart data={loadHistory} margin={{ top: 5, right: 10, left: -15, bottom: 0 }}>
                <defs>
                  <linearGradient id="cpuGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f8fafc" vertical={false} />
                <XAxis dataKey="time" stroke="#94a3b8" tick={{ fontSize: 10, fill: "#64748b" }} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" tick={{ fontSize: 10, fill: "#64748b" }} tickLine={false} axisLine={false} domain={[0, 100]} tickFormatter={(v) => `${v}%`} />
                <ChartTooltip content={<CustomTooltip unit="%" />} />
                <Area type="monotone" name="CPU" dataKey="cpuUsage" stroke="#10B981" strokeWidth={2} fill="url(#cpuGrad)" fillOpacity={1} dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <Card>
        <div className="p-5 pb-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-violet-500" />
              <h2 className="text-sm font-semibold text-slate-800">System Load Trend</h2>
            </div>
            <div className="flex items-center gap-3 text-[10px] font-medium text-slate-400">
              <span className="inline-flex items-center gap-1">
                <span className="h-0.5 w-2 rounded bg-violet-500" /> 1m {load1.toFixed(2)}
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-0.5 w-2 rounded bg-indigo-400" /> 5m {load5.toFixed(2)}
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-0.5 w-2 rounded bg-fuchsia-400" /> 15m {load15.toFixed(2)}
              </span>
            </div>
          </div>
        </div>
        <div className="relative px-2 pb-2">
          <ResponsiveContainer width="100%" height={220} minWidth={0}>
            <LineChart data={loadHistory} margin={{ top: 8, right: 12, left: 0, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="time" stroke="#94a3b8" tick={{ fontSize: 10, fill: "#64748b" }} tickLine={false} axisLine={false} />
              <YAxis stroke="#94a3b8" tick={{ fontSize: 10, fill: "#64748b" }} tickLine={false} axisLine={false} domain={[0, loadMax]} allowDecimals />
              <ChartTooltip content={<CustomTooltip unit="" />} />
              <Line type="monotone" name="1m" dataKey="load1" stroke="#8B5CF6" strokeWidth={2} dot={false} isAnimationActive={false} />
              <Line type="monotone" name="5m" dataKey="load5" stroke="#818CF8" strokeWidth={2} dot={false} isAnimationActive={false} />
              <Line type="monotone" name="15m" dataKey="load15" stroke="#E879F9" strokeWidth={2} strokeDasharray="4 4" dot={false} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
          {loadIsIdle && (
            <p className="px-4 pb-3 text-center text-xs text-slate-500">
              Load average is 0.00. The API reported idle 1m / 5m / 15m values.
            </p>
          )}
        </div>
      </Card>

      <Card>
        <div className="border-b border-slate-100 p-5 pb-4">
          <h2 className="text-sm font-semibold text-slate-800">System Memory Allocation</h2>
          <p className="mt-0.5 text-xs text-slate-400">usedMemoryPercentage: {memPct.toFixed(2)}%</p>
        </div>
        <div className="space-y-5 p-5">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <MemoryBox label="Total System RAM" unit={health.memory?.totalMemory} />
            <MemoryBox label="Used RAM" unit={health.memory?.usedMemory} color="text-amber-600" />
            <MemoryBox label="Free / Available RAM" unit={health.memory?.freeMemory} color="text-emerald-600" />
          </div>
          <div>
            <div className="mb-2 flex justify-between text-xs font-medium text-slate-400">
              <span>Overall Utilization Status</span>
              <span className="font-semibold" style={{ color: memColors.accent }}>
                {memPct.toFixed(2)}% — {memColors.label}
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full ${memColors.bar}`}
                style={{ width: `${Math.min(100, memPct)}%` }}
              />
            </div>
          </div>
        </div>
      </Card>

      <Card>
        <div className="border-b border-slate-100 p-5 pb-4">
          <h2 className="text-sm font-semibold text-slate-800">Node Process Memory</h2>
          <p className="mt-0.5 text-xs text-slate-400">RSS · heapTotal · heapUsed</p>
        </div>
        <div className="grid grid-cols-1 gap-4 p-5 md:grid-cols-3">
          <MemoryBox label="RSS" unit={processMem.rss} />
          <MemoryBox label="Heap Total" unit={processMem.heapTotal} color="text-indigo-600" />
          <MemoryBox label="Heap Used" unit={processMem.heapUsed} color="text-violet-600" />
        </div>
      </Card>
    </div>
  );
};

export default ServerHealth;
