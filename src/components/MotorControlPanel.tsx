"use client";

import { useState } from "react";
import { update } from "firebase/database";
import { Loader2, Power, ShieldAlert, Sliders, Wrench } from "lucide-react";
import { DB_PATHS, getDbRef } from "@/lib/firebase";
import type { ControlState, WebPumpMode } from "@/types/telemetry";

interface MotorControlPanelProps {
  control: ControlState | null;
}

const PUMP_MODES: { value: WebPumpMode; label: string; desc: string }[] = [
  { value: "AUTO", label: "AUTO", desc: "PLC / Sensor Driven" },
  { value: "ON", label: "ON", desc: "Force Start" },
  { value: "OFF", label: "OFF", desc: "Force Stop" },
];

export function MotorControlPanel({ control }: MotorControlPanelProps) {
  const [isUpdating, setIsUpdating] = useState(false);
  const [writeError, setWriteError] = useState<string | null>(null);
  const [lastUpdatedLabel, setLastUpdatedLabel] = useState<string | null>(null);

  const currentMode: WebPumpMode = control?.web_pump ?? "AUTO";
  const maintenanceMode = control?.maintenance_mode ?? false;

  const handleSetPumpMode = async (mode: WebPumpMode) => {
    setIsUpdating(true);
    setWriteError(null);
    try {
      await update(getDbRef(DB_PATHS.control), { web_pump: mode });
      setLastUpdatedLabel(`Mode set to ${mode}`);
    } catch (err) {
      setWriteError(
        err instanceof Error ? err.message : "Failed to update pump mode in Firebase"
      );
    } finally {
      setIsUpdating(false);
    }
  };

  const handleToggleMaintenance = async () => {
    setIsUpdating(true);
    setWriteError(null);
    const nextState = !maintenanceMode;
    try {
      await update(getDbRef(DB_PATHS.control), { maintenance_mode: nextState });
      setLastUpdatedLabel(
        `Maintenance mode ${nextState ? "enabled" : "disabled"}`
      );
    } catch (err) {
      setWriteError(
        err instanceof Error
          ? err.message
          : "Failed to update maintenance mode in Firebase"
      );
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <section className="rounded-xl border border-scada-border bg-scada-panel p-5 shadow-sm sm:p-6">
      <div className="flex flex-col gap-2 border-b border-scada-border/80 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <Sliders className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Remote Motor Control Panel
            </h2>
            <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
              Target node: {DB_PATHS.control}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isUpdating && (
            <span className="inline-flex items-center gap-1.5 font-mono text-xs text-cyan-700 dark:text-cyan-300">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Syncing...
            </span>
          )}
          {!isUpdating && lastUpdatedLabel && (
            <span className="rounded border border-scada-border bg-scada-elevated px-2.5 py-1 font-mono text-[11px] text-slate-700 dark:text-slate-300">
              {lastUpdatedLabel}
            </span>
          )}
        </div>
      </div>

      {writeError && (
        <div className="mt-4 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-200">
          Control Write Error: {writeError}
        </div>
      )}

      <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* 3-Way Segmented Control: web_pump */}
        <div className="rounded-xl border border-scada-border bg-scada-elevated p-4 lg:col-span-7">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Power className="h-4 w-4 text-cyan-600 dark:text-cyan-400" />
              <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
                Pump Command (
                <code className="font-mono text-xs text-cyan-700 dark:text-cyan-300">
                  web_pump
                </code>
                )
              </span>
            </div>
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
              Active:{" "}
              <strong className="text-slate-900 dark:text-slate-100">
                {currentMode}
              </strong>
            </span>
          </div>

          <div
            role="group"
            aria-label="Motor Pump Mode"
            className="grid grid-cols-3 gap-2 rounded-xl border border-scada-border bg-scada-bg p-1.5"
          >
            {PUMP_MODES.map((item) => {
              const isActive = currentMode === item.value;
              const activeClasses =
                item.value === "ON"
                  ? "border-emerald-500/60 bg-emerald-500/20 text-emerald-800 shadow-[0_0_16px_rgba(16,185,129,0.16)] dark:text-emerald-200"
                  : item.value === "OFF"
                    ? "border-rose-500/60 bg-rose-500/20 text-rose-800 shadow-[0_0_16px_rgba(244,63,94,0.16)] dark:text-rose-200"
                    : "border-cyan-500/60 bg-cyan-500/20 text-cyan-900 shadow-[0_0_16px_rgba(6,182,212,0.16)] dark:text-cyan-200";

              return (
                <button
                  key={item.value}
                  type="button"
                  disabled={isUpdating}
                  onClick={() => handleSetPumpMode(item.value)}
                  className={`flex flex-col items-center justify-center rounded-lg border px-3 py-3 transition ${
                    isActive
                      ? activeClasses
                      : "border-transparent bg-transparent text-slate-600 hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-200"
                  } disabled:cursor-not-allowed disabled:opacity-60`}
                >
                  <span className="font-mono text-sm font-bold tracking-wider">
                    {item.label}
                  </span>
                  <span className="mt-0.5 text-[10px] opacity-80">{item.desc}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Maintenance Mode Switch */}
        <div
          className={`flex flex-col justify-between rounded-xl border p-4 transition-colors lg:col-span-5 ${
            maintenanceMode
              ? "border-amber-500/50 bg-amber-500/10"
              : "border-scada-border bg-scada-elevated"
          }`}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                {maintenanceMode ? (
                  <ShieldAlert className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                ) : (
                  <Wrench className="h-4 w-4 text-slate-500 dark:text-slate-400" />
                )}
                <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  Maintenance Mode
                </span>
              </div>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                Engages safety lockout on{" "}
                <code className="font-mono text-slate-800 dark:text-slate-300">
                  maintenance_mode
                </code>{" "}
                to prevent unintended motor actuation during inspection.
              </p>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={maintenanceMode}
              aria-label="Toggle Maintenance Mode"
              disabled={isUpdating}
              onClick={handleToggleMaintenance}
              className={`relative inline-flex h-7 shrink-0 cursor-pointer items-center rounded-full border transition-colors focus:outline-none focus:ring-2 focus:ring-amber-400/50 disabled:cursor-not-allowed disabled:opacity-60 ${
                maintenanceMode
                  ? "border-amber-500/60 bg-amber-500 dark:border-amber-400/60"
                  : "border-slate-300 bg-slate-300 dark:border-slate-700 dark:bg-slate-800"
              }`}
              style={{ width: "52px" }}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                  maintenanceMode ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-scada-border/70 pt-3 font-mono text-xs">
            <span className="text-slate-600 dark:text-slate-400">Interlock State</span>
            <span
              className={`font-semibold ${
                maintenanceMode
                  ? "text-amber-700 dark:text-amber-300"
                  : "text-emerald-600 dark:text-emerald-400"
              }`}
            >
              {maintenanceMode ? "TRUE · LOCKOUT ACTIVE" : "FALSE · READY"}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
