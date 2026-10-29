/**
 * @typedef {'healthy' | 'moderate' | 'critical'} ServerStatus
 * @typedef {'connected' | 'disconnected'} ServiceStatus
 *
 * @typedef {Object} MemoryUnit
 * @property {number} bytes
 * @property {number} GB
 * @property {number} MB
 *
 * @typedef {Object} ServerHealthData
 * @property {ServerStatus} status
 * @property {{ status: ServiceStatus, readyState: number }} database
 * @property {{ status: ServiceStatus }} redis
 * @property {number} cpuCores
 * @property {number} cpuUsage
 * @property {number} cpuUsagePercentage
 * @property {{ '1min': number, '5min': number, '15min': number }} loadAverage
 * @property {{ totalMemory: MemoryUnit, freeMemory: MemoryUnit, usedMemory: MemoryUnit, usedMemoryPercentage: number }} memory
 * @property {{ days: number, hours: number, minutes: number }} uptime
 * @property {string} timestamp
 */

export const toNumber = (value, fallback = 0) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

export const clampPercent = (value) =>
  Math.min(100, Math.max(0, toNumber(value)));

export const formatUptime = (uptime) => {
  if (!uptime) return "—";
  return `${uptime.days ?? 0}d ${uptime.hours ?? 0}h ${uptime.minutes ?? 0}m`;
};

export const formatTimestamp = (iso) => {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
};

export const formatGb = (value) => {
  if (value === undefined || value === null || value === "") return "—";
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return String(value);
  return parsed % 1 === 0 ? String(parsed) : parsed.toFixed(2);
};

export const formatLoad = (value) => toNumber(value).toFixed(2);

export const formatStatusLabel = (rawStatus, fallback = "Unknown") => {
  if (rawStatus === undefined || rawStatus === null || rawStatus === "") {
    return fallback;
  }
  const value = String(rawStatus);
  return value.charAt(0).toUpperCase() + value.slice(1);
};

export const getOverallStatusMeta = (rawStatus) => {
  switch (String(rawStatus || "").toLowerCase()) {
    case "critical":
      return {
        key: "critical",
        label: "Critical",
        headline: "Critical Attention Needed",
        pill: "bg-rose-50 text-rose-700 border-rose-200",
        dot: "bg-rose-500",
        text: "text-rose-700",
        bar: "bg-rose-500",
        stroke: "#f43f5e",
        iconWrap: "bg-rose-50 text-rose-600",
      };
    case "moderate":
      return {
        key: "moderate",
        label: "Moderate",
        headline: "Elevated Load",
        pill: "bg-amber-50 text-amber-700 border-amber-200",
        dot: "bg-amber-500",
        text: "text-amber-700",
        bar: "bg-amber-500",
        stroke: "#d97706",
        iconWrap: "bg-amber-50 text-amber-600",
      };
    case "healthy":
    default:
      return {
        key: "healthy",
        label: "Healthy",
        headline: "System Operational",
        pill: "bg-emerald-50 text-emerald-700 border-emerald-200",
        dot: "bg-emerald-500",
        text: "text-emerald-700",
        bar: "bg-emerald-500",
        stroke: "#059669",
        iconWrap: "bg-emerald-50 text-emerald-600",
      };
  }
};

export const getCpuTone = (percent) => {
  if (percent > 85) return getOverallStatusMeta("critical");
  if (percent >= 60) return getOverallStatusMeta("moderate");
  return getOverallStatusMeta("healthy");
};

export const getMemoryTone = (percent) => getCpuTone(percent);

export const getServiceStatusMeta = (rawStatus) => {
  const connected = String(rawStatus || "").toLowerCase() === "connected";
  return {
    connected,
    label: formatStatusLabel(rawStatus, "Disconnected"),
    pill: connected
      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
      : "bg-rose-50 text-rose-700 border-rose-200",
    dot: connected ? "bg-emerald-500" : "bg-rose-500",
    iconWrap: connected
      ? "bg-emerald-50 text-emerald-600"
      : "bg-rose-50 text-rose-600",
  };
};

export const getHealthErrorMessage = (error) => {
  const status = error?.status;
  if (status === 401 || status === 403) {
    return "You are not authorized to view server health. Sign in as an admin and try again.";
  }
  if (status === "FETCH_ERROR" || error?.error === "TypeError: Failed to fetch") {
    return "Unable to reach the health service. Check your connection and try again.";
  }
  return (
    error?.data?.message ||
    error?.data?.errorMessages?.[0]?.message ||
    error?.error ||
    `Request failed${status ? ` (${status})` : ""}.`
  );
};
