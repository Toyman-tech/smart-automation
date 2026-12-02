"use client";

import {
  AlertOctagon,
  AlertTriangle,
  BrainCircuit,
  CheckCircle2,
  Loader2,
  Play,
  Sparkles,
} from "lucide-react";
import type { DiagnosticsData, TelemetryData } from "@/types/telemetry";
import { formatEpochDateTime } from "@/lib/formatters";

interface DiagnosticsPanelProps {
  diagnostics: DiagnosticsData | null;
  telemetry: TelemetryData | null;
  isEvaluating: boolean;
  evalError: string | null;
  onRunDiagnostics: () => void;
}

type HealthTier = "healthy" | "warning" | "critical";

function getHealthTier(diagnostics: DiagnosticsData | null): HealthTier {
  if (!diagnostics) return "healthy";
  if (diagnostics.anomaly_detected && diagnostics.health_score < 55) {
    return "critical";
  }
  if (diagnostics.anomaly_detected || diagnostics.health_score < 75) {
    return "warning";
  }
  return "healthy";
}

const TIER_UI: Record<
  HealthTier,
  {
    badgeLabel: string;
    badgeClass: string;
    strokeColor: string;
    barClass: string;
    alertBoxClass: string;
    scoreTextClass: string;
  }
> = {
  healthy: {
    badgeLabel: "Healthy",
    badgeClass:
      "border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
    strokeColor: "#10b981",
    barClass: "bg-emerald-500",
    alertBoxClass:
      "border-emerald-500/30 bg-emerald-500/10 text-slate-800 dark:border-emerald-500/25 dark:bg-emerald-500/5 dark:text-emerald-100",
    scoreTextClass: "text-emerald-600 dark:text-emerald-400",
  },
  warning: {
    badgeLabel: "Warning",
    badgeClass:
      "border-amber-500/45 bg-amber-500/15 text-amber-800 dark:border-amber-500/40 dark:text-amber-300",
    strokeColor: "#f59e0b",
    barClass: "bg-amber-500",
    alertBoxClass:
      "border-amber-500/40 bg-amber-500/10 text-slate-800 dark:border-amber-500/35 dark:text-amber-100",
    scoreTextClass: "text-amber-600 dark:text-amber-400",
  },
  critical: {
    badgeLabel: "Critical",
    badgeClass:
      "border-rose-500/50 bg-rose-500/15 text-rose-700 dark:bg-rose-500/20 dark:text-rose-200",
    strokeColor: "#f43f5e",
    barClass: "bg-rose-500",
    alertBoxClass:
      "border-rose-500/45 bg-rose-500/10 text-slate-900 dark:border-rose-500/40 dark:text-rose-100",
    scoreTextClass: "text-rose-600 dark:text-rose-400",
  },
};

export function DiagnosticsPanel({
  diagnostics,
  telemetry,
  isEvaluating,
  evalError,
  onRunDiagnostics,
}: DiagnosticsPanelProps) {
  const score = diagnostics ? Math.max(0, Math.min(100, diagnostics.health_score)) : 0;
  const tier = getHealthTier(diagnostics);
  const ui = TIER_UI[tier];

  // SVG gauge geometry
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <section className="rounded-xl border border-scada-border bg-scada-panel p-5 shadow-sm sm:p-6">
      <div className="flex flex-col gap-3 border-b border-scada-border/80 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-cyan-500/30 bg-cyan-500/10 text-cyan-600 dark:text-cyan-400">
            <BrainCircuit className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              AI Predictive Diagnostics
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Isolation Forest anomaly engine · auto-triggered on telemetry updates
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {diagnostics && (
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${ui.badgeClass}`}
            >
              {tier === "healthy" ? (
                <CheckCircle2 className="h-3.5 w-3.5" />
              ) : tier === "warning" ? (
                <AlertTriangle className="h-3.5 w-3.5" />
              ) : (
                <AlertOctagon className="h-3.5 w-3.5" />
              )}
              {ui.badgeLabel}
            </span>
          )}

          <button
            type="button"
            onClick={onRunDiagnostics}
            disabled={!telemetry || isEvaluating}
            className="inline-flex items-center gap-2 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-3.5 py-2 text-xs font-semibold text-cyan-800 transition hover:bg-cyan-500/25 disabled:cursor-not-allowed disabled:opacity-50 dark:text-cyan-200"
          >
            {isEvaluating ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Evaluating...</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" />
                <span>Run Diagnostics Now</span>
              </>
            )}
          </button>
        </div>
      </div>

      {evalError && (
        <div className="mt-4 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-200">
          ML Inference Error: {evalError}
        </div>
      )}

      <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
        {/* Left: Circular Health Score Gauge */}
        <div className="flex flex-col items-center justify-center rounded-xl border border-scada-border/80 bg-scada-elevated p-5 lg:col-span-4">
          <div className="relative flex h-36 w-36 items-center justify-center">
            <svg className="h-full w-full -rotate-90" viewBox="0 0 128 128">
              <circle
                cx="64"
                cy="64"
                r={radius}
                fill="none"
                stroke="currentColor"
                className="text-slate-200 dark:text-slate-800"
                strokeWidth="10"
              />
              <circle
                cx="64"
                cy="64"
                r={radius}
                fill="none"
                stroke={diagnostics ? ui.strokeColor : "#64748b"}
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={diagnostics ? strokeDashoffset : circumference}
                className="transition-all duration-700 ease-out"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span
                className={`font-mono text-3xl font-bold tabular-nums ${
                  diagnostics ? ui.scoreTextClass : "text-slate-400 dark:text-slate-500"
                }`}
              >
                {diagnostics ? `${score}%` : "--"}
              </span>
              <span className="text-[10px] font-medium uppercase tracking-widest text-slate-500 dark:text-slate-400">
                Health Score
              </span>
            </div>
          </div>

          <div className="mt-3 w-full">
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
              <div
                className={`h-full rounded-full transition-all duration-700 ${
                  diagnostics ? ui.barClass : "bg-slate-400 dark:bg-slate-700"
                }`}
                style={{ width: `${diagnostics ? score : 0}%` }}
              />
            </div>
            <div className="mt-1.5 flex justify-between font-mono text-[10px] text-slate-500">
              <span>0% Fault</span>
              <span>100% Optimal</span>
            </div>
          </div>
        </div>

        {/* Right: Root Cause & Actionable Recommendation */}
        <div className="flex flex-col gap-4 lg:col-span-8">
          <div className={`rounded-xl border p-4 sm:p-5 ${ui.alertBoxClass}`}>
            <div className="flex items-start gap-3">
              <div className="mt-0.5 shrink-0">
                {tier === "healthy" ? (
                  <Sparkles className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                ) : tier === "warning" ? (
                  <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                ) : (
                  <AlertOctagon className="h-5 w-5 text-rose-600 dark:text-rose-400" />
                )}
              </div>
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-medium uppercase tracking-wider text-slate-600 dark:text-slate-400">
                    Root Cause Classification:
                  </span>
                  <span className="font-mono text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {diagnostics ? diagnostics.root_cause : "Awaiting Evaluation"}
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {diagnostics
                    ? diagnostics.recommendation
                    : "Waiting for incoming Firebase telemetry to run Isolation Forest diagnostics."}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-lg border border-scada-border bg-scada-elevated px-3.5 py-2.5">
              <p className="text-[11px] uppercase tracking-wider text-slate-500">
                Anomaly Flag
              </p>
              <p className="mt-0.5 font-mono text-sm font-semibold text-slate-800 dark:text-slate-200">
                {diagnostics
                  ? diagnostics.anomaly_detected
                    ? "TRUE (DETECTED)"
                    : "FALSE (NOMINAL)"
                  : "--"}
              </p>
            </div>
            <div className="rounded-lg border border-scada-border bg-scada-elevated px-3.5 py-2.5">
              <p className="text-[11px] uppercase tracking-wider text-slate-500">
                Model Pipeline
              </p>
              <p className="mt-0.5 font-mono text-sm font-semibold text-slate-800 dark:text-slate-200">
                IsolationForest
              </p>
            </div>
            <div className="rounded-lg border border-scada-border bg-scada-elevated px-3.5 py-2.5">
              <p className="text-[11px] uppercase tracking-wider text-slate-500">
                Last Evaluated
              </p>
              <p className="mt-0.5 font-mono text-sm font-semibold text-slate-800 dark:text-slate-200">
                {diagnostics ? formatEpochDateTime(diagnostics.last_evaluated) : "--"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
