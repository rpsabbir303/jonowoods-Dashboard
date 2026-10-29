import React from "react";
import { MemoryStick } from "lucide-react";
import {
  clampPercent,
  formatGb,
  getMemoryTone,
} from "./healthUtils";

const MemoryUsageCard = ({ healthData }) => {
  const memory = healthData?.memory || {};
  const percent = clampPercent(memory.usedMemoryPercentage);
  const tone = getMemoryTone(percent);

  const stats = [
    { label: "Used", value: `${formatGb(memory.usedMemory?.GB)} GB` },
    { label: "Free", value: `${formatGb(memory.freeMemory?.GB)} GB` },
    { label: "Total", value: `${formatGb(memory.totalMemory?.GB)} GB` },
  ];

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 h-full flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <div className={`h-9 w-9 rounded-lg flex items-center justify-center ${tone.iconWrap}`}>
            <MemoryStick className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-gray-900">Memory Usage</h2>
            <p className="text-xs text-gray-500">Physical RAM utilization</p>
          </div>
        </div>
        <span
          className={`text-xs font-mono font-semibold px-2 py-0.5 rounded-full border ${tone.pill}`}
        >
          {percent.toFixed(2)}%
        </span>
      </div>

      <div className="flex items-end gap-2 mb-4">
        <span className="text-4xl font-semibold text-gray-900 font-mono leading-none">
          {percent.toFixed(1)}
        </span>
        <span className="text-sm text-gray-500 mb-1">% used</span>
      </div>

      <div className="w-full h-3 rounded-full bg-gray-100 overflow-hidden">
        <div
          className={`h-full rounded-full ${tone.bar}`}
          style={{
            width: `${percent}%`,
            transition: "width 600ms ease",
          }}
        />
      </div>

      <div className="grid grid-cols-3 gap-3 mt-auto pt-6">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-lg border border-gray-100 bg-gray-50 p-3">
            <p className="text-[11px] uppercase tracking-wider text-gray-400">
              {stat.label}
            </p>
            <p className="text-sm font-semibold font-mono text-gray-900 mt-1">
              {stat.value}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MemoryUsageCard;
