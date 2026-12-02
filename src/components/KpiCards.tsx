"use client";

import { Activity, Clock, Gauge, Thermometer, Wrench } from "lucide-react";
import type { ControlState, TelemetryData } from "@/types/telemetry";
import {
  formatRuntime,
  getTemperatureLevel,
  getVibrationLevel,
  type ThresholdLevel,
} from "@/lib/formatters";

interface KpiCardsProps {
  telemetry: TelemetryData | null;
  control: ControlState | null;
}

const LEVEL_STYLES: Record<
  ThresholdLevel,
  { border: string; valueText: string; badge: string; bar: string; label: string }
> = {
  nominal: {
    border:
      "border-scada-border hover:border-emerald-500/40 dark:hover:border-emerald-500/30",
    valueText: "text-emerald-600 dark:text-emerald-400",
    badge:
      "border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:border-emerald-500/30 dark:text-emerald-300",
    bar: "bg-emerald-500",
    label: "NOMINAL",
  },
  warning: {
    border: "border-amber-500/50 dark:border-amber-500/40",
    valueText: "text-amber-600 dark:text-amber-400",
    badge:
      "border-amber-500/45 bg-amber-500/15 text-amber-800 dark:border-amber-500/40 dark:text-amber-300",
    bar: "bg-amber-500",
    label: "ELEVATED",
  },
  critical: {
    border: "border-rose-500/50",
    valueText: "text-rose-600 dark:text-rose-400",
    badge:
      "border-rose-500/45 bg-rose-500/15 text-rose-700 dark:border-rose-500/40 dark:text-rose-300",
    bar: "bg-rose-500",
    label: "CRITICAL",
  },
  offline: {
    border: "border-rose-500/50 bg-rose-500/5 dark:bg-rose-950/15",
    valueText: "text-rose-600 dark:text-rose-400",
    badge:
      "border-rose-500/50 bg-rose-500/15 text-rose-700 dark:bg-rose-500/20 dark:text-rose-200",
    bar: "bg-rose-500",
    label: "SENSOR OFFLINE",
  },
};

export function KpiCards({ telemetry, control }: KpiCardsProps) {
  const temp = telemetry?.internal_temperature ?? 0;
  const tempOk = telemetry?.temp_sensor_ok ?? false;
  const tempLevel = telemetry ? getTemperatureLevel(temp, tempOk) : "nominal";
  const tempStyle = LEVEL_STYLES[tempLevel];
  const tempPercent = Math.min(100, Math.max(0, (temp / 90) * 100));

  const vib = telemetry?.vibration_rms ?? 0;
  const mpuOk = telemetry?.mpu_sensor_ok ?? false;
  const vibLevel = telemetry ? getVibrationLevel(vib, mpuOk) : "nominal";
  const vibStyle = LEVEL_STYLES[vibLevel];
  const vibPercent = Math.min(100, Math.max(0, (vib / 1.2) * 100));

  const runtimeFormatted = telemetry ? formatRuntime(telemetry.runtime_sec) : "00:00:00";
  const activeMode = telemetry?.web_mode ?? control?.web_pump ?? "AUTO";
  const maintenanceActive = Boolean(
    control?.maintenance_mode ?? telemetry?.maintenance_mode
  );

  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {/* 1. Internal Temperature */}
      <div
        className={`rounded-xl border bg-scada-panel p-5 shadow-sm transition-colors ${tempStyle.border}`}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-slate-600 dark:text-slate-400">
            <Thermometer className="h-4 w-4 text-sky-600 dark:text-sky-400" />
            <span>Internal Temp</span>
          </div>
          <span
            className={`rounded-md border px-2 py-0.5 font-mono text-[10px] font-semibold ${tempStyle.badge}`}
          >
            {telemetry ? tempStyle.label : "WAIT"}
          </span>
        </div>

        <div className="mt-4 flex items-baseline gap-1.5">
          <span className={`font-mono text-3xl font-bold tabular-nums ${tempStyle.valueText}`}>
            {telemetry ? temp.toFixed(2) : "--.--"}
          </span>
          <span className="font-mono text-sm text-slate-500 dark:text-slate-400">°C</span>
        </div>

        <div className="mt-4">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div
              className={`h-full rounded-full transition-all duration-500 ${tempStyle.bar}`}
              style={{ width: `${telemetry ? tempPercent : 0}%` }}
            />
          </div>
          <div className="mt-1.5 flex justify-between font-mono text-[10px] text-slate-500">
            <span>Nominal &lt;55°C</span>
            <span>Fault ≥65°C</span>
          </div>
        </div>
      </div>

      {/* 2. Vibration RMS */}
      <div
        className={`rounded-xl border bg-scada-panel p-5 shadow-sm transition-colors ${vibStyle.border}`}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-slate-600 dark:text-slate-400">
            <Activity className="h-4 w-4 text-violet-600 dark:text-violet-400" />
            <span>Vibration RMS</span>
          </div>
          <span
            className={`rounded-md border px-2 py-0.5 font-mono text-[10px] font-semibold ${vibStyle.badge}`}
          >
            {telemetry ? vibStyle.label : "WAIT"}
          </span>
        </div>

        <div className="mt-4 flex items-baseline gap-1.5">
          <span className={`font-mono text-3xl font-bold tabular-nums ${vibStyle.valueText}`}>
            {telemetry ? vib.toFixed(3) : "-.---"}
          </span>
          <span className="font-mono text-sm text-slate-500 dark:text-slate-400">g</span>
        </div>

        <div className="mt-4">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div
              className={`h-full rounded-full transition-all duration-500 ${vibStyle.bar}`}
              style={{ width: `${telemetry ? vibPercent : 0}%` }}
            />
          </div>
          <div className="mt-1.5 flex justify-between font-mono text-[10px] text-slate-500">
            <span>Nominal &lt;0.35 g</span>
            <span>Fault ≥0.60 g</span>
          </div>
        </div>
      </div>

      {/* 3. Cumulative Runtime */}
      <div className="rounded-xl border border-scada-border bg-scada-panel p-5 shadow-sm transition-colors hover:border-slate-400 dark:hover:border-slate-700">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-slate-600 dark:text-slate-400">
            <Clock className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            <span>Cumulative Runtime</span>
          </div>
          <span className="rounded-md border border-slate-300 bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300">
            HH:MM:SS
          </span>
        </div>

        <div className="mt-4 flex items-baseline gap-2">
          <span className="font-mono text-3xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
            {runtimeFormatted}
          </span>
        </div>

        <p className="mt-4 font-mono text-xs text-slate-500 dark:text-slate-400">
          Total accumulated:{" "}
          <span className="text-slate-700 dark:text-slate-300">
            {telemetry ? `${telemetry.runtime_sec.toLocaleString()} sec` : "0 sec"}
          </span>
        </p>
      </div>

      {/* 4. Active Mode & Maintenance Status */}
      <div
        className={`rounded-xl border bg-scada-panel p-5 shadow-sm transition-colors ${
          maintenanceActive
            ? "border-amber-500/50 dark:border-amber-500/40"
            : "border-scada-border hover:border-slate-400 dark:hover:border-slate-700"
        }`}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-slate-600 dark:text-slate-400">
            <Gauge className="h-4 w-4 text-cyan-600 dark:text-cyan-400" />
            <span>Active Mode</span>
          </div>
          <span
            className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-[10px] font-semibold ${
              maintenanceActive
                ? "border-amber-500/45 bg-amber-500/15 text-amber-800 dark:border-amber-500/40 dark:text-amber-300"
                : "border-slate-300 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300"
            }`}
          >
            <Wrench className="h-3 w-3" />
            {maintenanceActive ? "MAINT ON" : "NORMAL"}
          </span>
        </div>

        <div className="mt-4 flex items-center gap-2.5">
          <span
            className={`font-mono text-3xl font-bold tracking-tight ${
              activeMode === "ON"
                ? "text-emerald-600 dark:text-emerald-400"
                : activeMode === "OFF"
                  ? "text-rose-600 dark:text-rose-400"
                  : "text-cyan-600 dark:text-cyan-400"
            }`}
          >
            {activeMode}
          </span>
          <span className="rounded border border-slate-300 bg-slate-100 px-2 py-0.5 font-mono text-[11px] text-slate-600 dark:border-slate-700/80 dark:bg-slate-800/60 dark:text-slate-400">
            web_mode
          </span>
        </div>

        <p className="mt-4 text-xs text-slate-600 dark:text-slate-400">
          Maintenance Mode:{" "}
          <span
            className={`font-mono font-semibold ${
              maintenanceActive
                ? "text-amber-700 dark:text-amber-300"
                : "text-slate-700 dark:text-slate-300"
            }`}
          >
            {maintenanceActive ? "ACTIVE (LOCKED)" : "STANDBY"}
          </span>
        </p>
      </div>
    </section>
  );
}
