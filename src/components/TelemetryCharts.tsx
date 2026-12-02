"use client";

import { useEffect, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Activity, Thermometer } from "lucide-react";
import type { TelemetryHistoryPoint } from "@/types/telemetry";
import { useTheme } from "./ThemeProvider";

interface TelemetryChartsProps {
  history: TelemetryHistoryPoint[];
  maxPoints: number;
}

export function TelemetryCharts({ history, maxPoints }: TelemetryChartsProps) {
  const [mounted, setMounted] = useState(false);
  const { theme } = useTheme();
  const isDark = theme === "dark";

  useEffect(() => {
    setMounted(true);
  }, []);

  const gridStroke = isDark ? "#1e293b" : "#e2e8f0";
  const axisStroke = isDark ? "#64748b" : "#475569";
  const tempStroke = isDark ? "#38bdf8" : "#0284c7";
  const vibStroke = isDark ? "#a78bfa" : "#7c3aed";
  const tooltipStyle = {
    backgroundColor: isDark ? "#0f172a" : "#ffffff",
    borderColor: isDark ? "#334155" : "#cbd5e1",
    borderRadius: "8px",
    fontSize: "12px",
    color: isDark ? "#e2e8f0" : "#0f172a",
  };

  return (
    <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      {/* Chart 1: Internal Temperature */}
      <div className="rounded-xl border border-scada-border bg-scada-panel p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-sky-500/30 bg-sky-500/10 text-sky-600 dark:text-sky-400">
              <Thermometer className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Internal Temperature (°C)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Warning threshold 55°C · Fault threshold 65°C
              </p>
            </div>
          </div>
          <span className="rounded-md border border-scada-border bg-scada-elevated px-2.5 py-1 font-mono text-[11px] text-slate-600 dark:text-slate-400">
            {history.length}/{maxPoints} pts
          </span>
        </div>

        <div className="h-64 w-full">
          {!mounted ? (
            <div className="flex h-full items-center justify-center rounded-lg border border-scada-border/60 bg-scada-elevated font-mono text-xs text-slate-500">
              Initializing chart renderer...
            </div>
          ) : history.length === 0 ? (
            <div className="flex h-full items-center justify-center rounded-lg border border-dashed border-scada-border bg-scada-elevated/60 font-mono text-xs text-slate-500">
              Waiting for temperature telemetry...
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={history}
                margin={{ top: 10, right: 12, left: -12, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="tempGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={tempStroke} stopOpacity={0.32} />
                    <stop offset="95%" stopColor={tempStroke} stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis
                  dataKey="timeLabel"
                  stroke={axisStroke}
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  minTickGap={24}
                />
                <YAxis
                  stroke={axisStroke}
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  domain={[0, (dataMax: number) => Math.max(75, Math.ceil(dataMax + 10))]}
                />
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(value) => [
                    `${Number(value ?? 0).toFixed(2)} °C`,
                    "Temperature",
                  ]}
                />
                <ReferenceLine
                  y={55}
                  stroke="#f59e0b"
                  strokeDasharray="4 4"
                  strokeOpacity={0.75}
                />
                <ReferenceLine
                  y={65}
                  stroke="#f43f5e"
                  strokeDasharray="4 4"
                  strokeOpacity={0.85}
                />
                <Area
                  type="monotone"
                  dataKey="internal_temperature"
                  stroke={tempStroke}
                  strokeWidth={2}
                  fill="url(#tempGradient)"
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Chart 2: Vibration RMS */}
      <div className="rounded-xl border border-scada-border bg-scada-panel p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-violet-500/30 bg-violet-500/10 text-violet-600 dark:text-violet-400">
              <Activity className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Vibration RMS (g)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Warning threshold 0.35 g · Fault threshold 0.60 g
              </p>
            </div>
          </div>
          <span className="rounded-md border border-scada-border bg-scada-elevated px-2.5 py-1 font-mono text-[11px] text-slate-600 dark:text-slate-400">
            {history.length}/{maxPoints} pts
          </span>
        </div>

        <div className="h-64 w-full">
          {!mounted ? (
            <div className="flex h-full items-center justify-center rounded-lg border border-scada-border/60 bg-scada-elevated font-mono text-xs text-slate-500">
              Initializing chart renderer...
            </div>
          ) : history.length === 0 ? (
            <div className="flex h-full items-center justify-center rounded-lg border border-dashed border-scada-border bg-scada-elevated/60 font-mono text-xs text-slate-500">
              Waiting for vibration telemetry...
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={history}
                margin={{ top: 10, right: 12, left: -12, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="vibGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={vibStroke} stopOpacity={0.34} />
                    <stop offset="95%" stopColor={vibStroke} stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis
                  dataKey="timeLabel"
                  stroke={axisStroke}
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  minTickGap={24}
                />
                <YAxis
                  stroke={axisStroke}
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  domain={[0, (dataMax: number) => Math.max(0.8, Number((dataMax + 0.15).toFixed(2)))]}
                />
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(value) => [
                    `${Number(value ?? 0).toFixed(3)} g`,
                    "Vibration RMS",
                  ]}
                />
                <ReferenceLine
                  y={0.35}
                  stroke="#f59e0b"
                  strokeDasharray="4 4"
                  strokeOpacity={0.75}
                />
                <ReferenceLine
                  y={0.6}
                  stroke="#f43f5e"
                  strokeDasharray="4 4"
                  strokeOpacity={0.85}
                />
                <Area
                  type="monotone"
                  dataKey="vibration_rms"
                  stroke={vibStroke}
                  strokeWidth={2}
                  fill="url(#vibGradient)"
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </section>
  );
}
