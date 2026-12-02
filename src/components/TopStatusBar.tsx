"use client";

import {
  Activity,
  AlertTriangle,
  Cpu,
  Moon,
  Power,
  Sun,
  Thermometer,
  Wifi,
  WifiOff,
} from "lucide-react";
import type { TelemetryData } from "@/types/telemetry";
import { formatEpochTime } from "@/lib/formatters";
import { useTheme } from "./ThemeProvider";

export type ConnectionStatus = "waiting" | "connected" | "error";

interface TopStatusBarProps {
  connectionStatus: ConnectionStatus;
  telemetry: TelemetryData | null;
}

export function TopStatusBar({ connectionStatus, telemetry }: TopStatusBarProps) {
  const { theme, toggleTheme } = useTheme();
  const isRunning = telemetry?.is_running ?? false;
  const faultStatus = telemetry?.fault_status ?? "STOPPED";
  const tempOk = telemetry?.temp_sensor_ok ?? false;
  const mpuOk = telemetry?.mpu_sensor_ok ?? false;
  const hasFaultStatus =
    faultStatus !== "RUNNING" &&
    faultStatus !== "STOPPED" &&
    faultStatus !== "OK" &&
    faultStatus !== "NORMAL";

  return (
    <header className="sticky top-0 z-30 border-b border-scada-border bg-scada-bg/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3.5 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        {/* Left: SCADA Brand & Last Telemetry Timestamp */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-600 shadow-[0_0_20px_rgba(16,185,129,0.12)] dark:text-emerald-400">
              <Cpu className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-base font-semibold tracking-tight text-slate-900 dark:text-slate-100 sm:text-lg">
                  SCADA // Predictive Maintenance
                </h1>
                <span className="hidden rounded border border-slate-300 bg-slate-200/80 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-slate-600 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-400 sm:inline-block">
                  RTDB-LIVE
                </span>
              </div>
              <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
                Last packet:{" "}
                <span className="text-slate-700 dark:text-slate-300">
                  {telemetry
                    ? formatEpochTime(telemetry.timestamp_epoch)
                    : "Awaiting stream"}
                </span>
              </p>
            </div>
          </div>

          {/* Mobile Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              theme === "dark" ? "Switch to light theme" : "Switch to dark theme"
            }
            title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-scada-border bg-scada-panel text-slate-600 transition hover:border-slate-400 hover:text-slate-900 dark:text-slate-300 dark:hover:border-slate-600 dark:hover:text-white lg:hidden"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4 text-slate-700" />
            )}
          </button>
        </div>

        {/* Right: Connection, Motor State, Sensor Health Badges & Theme Toggle */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
          {/* Firebase Connection Indicator */}
          {connectionStatus === "connected" ? (
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-700 dark:border-emerald-500/30 dark:text-emerald-300">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75 dark:bg-emerald-400" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-600 dark:bg-emerald-400" />
              </span>
              <Wifi className="h-3.5 w-3.5" />
              <span>Connected</span>
            </div>
          ) : connectionStatus === "error" ? (
            <div className="inline-flex items-center gap-2 rounded-full border border-rose-500/40 bg-rose-500/15 px-3 py-1.5 text-xs font-medium text-rose-700 dark:text-rose-300">
              <WifiOff className="h-3.5 w-3.5" />
              <span>Firebase Error</span>
            </div>
          ) : (
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs font-medium text-amber-700 dark:border-amber-500/30 dark:text-amber-300">
              <span className="h-2 w-2 animate-pulse rounded-full bg-amber-500 dark:bg-amber-400" />
              <span>Waiting for Firebase</span>
            </div>
          )}

          {/* Motor State Badge */}
          <div
            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 font-mono text-xs font-semibold tracking-wide ${
              isRunning
                ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-700 shadow-[0_0_15px_rgba(16,185,129,0.15)] dark:text-emerald-300"
                : hasFaultStatus
                  ? "border-rose-500/40 bg-rose-500/15 text-rose-700 dark:text-rose-300"
                  : "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:border-amber-500/30 dark:bg-slate-800/90 dark:text-amber-300"
            }`}
          >
            <Power className="h-3.5 w-3.5" />
            <span>{isRunning ? "RUNNING" : "STOPPED"}</span>
            {telemetry && (
              <span className="border-l border-current/25 pl-2 text-[11px] opacity-90">
                {faultStatus}
              </span>
            )}
          </div>

          {/* DS18B20 Temperature Sensor Health Badge */}
          <div
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium ${
              telemetry === null
                ? "border-slate-300 bg-slate-200/70 text-slate-600 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-400"
                : tempOk
                  ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:border-emerald-500/30 dark:text-emerald-300"
                  : "border-rose-500/50 bg-rose-500/15 text-rose-700 shadow-[0_0_12px_rgba(244,63,94,0.18)] dark:bg-rose-500/20 dark:text-rose-200"
            }`}
            title="DS18B20 1-Wire Temperature Sensor"
          >
            {telemetry !== null && !tempOk ? (
              <AlertTriangle className="h-3.5 w-3.5 text-rose-600 dark:text-rose-400" />
            ) : (
              <Thermometer className="h-3.5 w-3.5" />
            )}
            <span>DS18B20:</span>
            <span className="font-mono font-semibold">
              {telemetry === null ? "--" : tempOk ? "OK" : "OFFLINE"}
            </span>
          </div>

          {/* MPU6050 Vibration Sensor Health Badge */}
          <div
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium ${
              telemetry === null
                ? "border-slate-300 bg-slate-200/70 text-slate-600 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-400"
                : mpuOk
                  ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:border-emerald-500/30 dark:text-emerald-300"
                  : "border-rose-500/50 bg-rose-500/15 text-rose-700 shadow-[0_0_12px_rgba(244,63,94,0.18)] dark:bg-rose-500/20 dark:text-rose-200"
            }`}
            title="MPU6050 I2C Vibration Sensor"
          >
            {telemetry !== null && !mpuOk ? (
              <AlertTriangle className="h-3.5 w-3.5 text-rose-600 dark:text-rose-400" />
            ) : (
              <Activity className="h-3.5 w-3.5" />
            )}
            <span>MPU6050:</span>
            <span className="font-mono font-semibold">
              {telemetry === null ? "--" : mpuOk ? "OK" : "OFFLINE"}
            </span>
          </div>

          {/* Desktop Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              theme === "dark" ? "Switch to light theme" : "Switch to dark theme"
            }
            title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            className="hidden h-8 items-center gap-1.5 rounded-full border border-scada-border bg-scada-panel px-2.5 text-xs font-medium text-slate-700 transition hover:border-slate-400 hover:bg-scada-elevated dark:text-slate-300 dark:hover:border-slate-600 lg:inline-flex"
          >
            {theme === "dark" ? (
              <>
                <Sun className="h-3.5 w-3.5 text-amber-400" />
                <span>Light</span>
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5 text-slate-700" />
                <span>Dark</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
