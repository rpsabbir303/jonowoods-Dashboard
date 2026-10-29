import React from "react";
import { Activity, Clock, Database, Layers } from "lucide-react";
import {
  formatStatusLabel,
  formatUptime,
  getOverallStatusMeta,
  getServiceStatusMeta,
} from "./healthUtils";

const Card = ({ icon: Icon, iconWrap, label, children }) => (
  <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-5 flex items-start gap-3">
    <div
      className={`h-10 w-10 rounded-lg flex items-center justify-center shrink-0 ${iconWrap}`}
    >
      <Icon className="w-5 h-5" />
    </div>
    <div className="min-w-0">
      <p className="text-[11px] font-medium uppercase tracking-wider text-gray-500">
        {label}
      </p>
      {children}
    </div>
  </div>
);

const StatusChip = ({ pill, dot, text }) => (
  <span
    className={`mt-1.5 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium border ${pill}`}
  >
    <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
    {text}
  </span>
);

const MetricCards = ({ healthData }) => {
  const overall = getOverallStatusMeta(healthData?.status);
  const database = getServiceStatusMeta(healthData?.database?.status);
  const redis = getServiceStatusMeta(healthData?.redis?.status);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      <Card icon={Activity} iconWrap={overall.iconWrap} label="System Status">
        <p className="text-base font-semibold text-gray-900 mt-1 capitalize">
          {formatStatusLabel(healthData?.status, "Unknown")}
        </p>
        <StatusChip pill={overall.pill} dot={overall.dot} text={overall.headline} />
      </Card>

      <Card icon={Database} iconWrap={database.iconWrap} label="MongoDB Database">
        <StatusChip pill={database.pill} dot={database.dot} text={database.label} />
      </Card>

      <Card icon={Layers} iconWrap={redis.iconWrap} label="Redis Cache">
        <StatusChip pill={redis.pill} dot={redis.dot} text={redis.label} />
      </Card>

      <Card
        icon={Clock}
        iconWrap="bg-gray-100 text-gray-600"
        label="Server Uptime"
      >
        <p className="text-base font-semibold text-gray-900 font-mono mt-1">
          {formatUptime(healthData?.uptime)}
        </p>
        <p className="text-xs text-gray-400 mt-1">Since last restart</p>
      </Card>
    </div>
  );
};

export default MetricCards;
