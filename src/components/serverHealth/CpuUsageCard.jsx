import React from "react";
import { Cpu } from "lucide-react";
import {
  clampPercent,
  formatLoad,
  getCpuTone,
  toNumber,
} from "./healthUtils";

const RadialGauge = ({ percent, stroke }) => {
  const size = 196;
  const strokeWidth = 14;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dash = (percent / 100) * circumference;
  const display =
    percent % 1 === 0 ? percent.toFixed(0) : percent.toFixed(1);

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className="mx-auto"
      role="img"
      aria-label={`CPU usage ${display} percent`}
    >
      <g transform={`rotate(-90 ${size / 2} ${size / 2})`}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#f3f4f6"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circumference}`}
          style={{ transition: "stroke-dasharray 600ms ease, stroke 300ms ease" }}
        />
      </g>
      <text
        x="50%"
        y="48%"
        textAnchor="middle"
        dominantBaseline="middle"
        fill="#111827"
        fontSize="32"
        fontWeight="600"
        fontFamily="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
      >
        {display}%
      </text>
      <text
        x="50%"
        y="64%"
        textAnchor="middle"
        fill="#6b7280"
        fontSize="11"
      >
        CPU used
      </text>
    </svg>
  );
};

const CpuUsageCard = ({ healthData }) => {
  const percent = clampPercent(
    healthData?.cpuUsagePercentage ?? healthData?.cpuUsage
  );
  const tone = getCpuTone(percent);
  const cores = toNumber(healthData?.cpuCores, 0);
  const load = healthData?.loadAverage || {};

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 h-full flex flex-col">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <div className={`h-9 w-9 rounded-lg flex items-center justify-center ${tone.iconWrap}`}>
            <Cpu className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-gray-900">CPU Usage</h2>
            <p className="text-xs text-gray-500">
              {cores} CPU {cores === 1 ? "Core" : "Cores"} active
            </p>
          </div>
        </div>
        <span
          className={`text-xs font-mono font-semibold px-2 py-0.5 rounded-full border ${tone.pill}`}
        >
          {percent.toFixed(2)}%
        </span>
      </div>

      <div className="flex-1 flex items-center justify-center py-2">
        <RadialGauge percent={percent} stroke={tone.stroke} />
      </div>

      <div className="grid grid-cols-3 gap-2 mt-2">
        {[
          { label: "1m", value: load["1min"] },
          { label: "5m", value: load["5min"] },
          { label: "15m", value: load["15min"] },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-lg border border-gray-100 bg-gray-50 px-2 py-2 text-center"
          >
            <p className="text-[10px] uppercase tracking-wider text-gray-400">
              {item.label}
            </p>
            <p className="text-xs font-mono font-semibold text-gray-800">
              {formatLoad(item.value)}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CpuUsageCard;
