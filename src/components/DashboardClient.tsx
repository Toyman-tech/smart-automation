"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { onValue, set } from "firebase/database";
import { DB_PATHS, getDbRef } from "@/lib/firebase";
import { formatEpochTime } from "@/lib/formatters";
import type {
  ControlState,
  DiagnosticsData,
  TelemetryData,
  TelemetryHistoryPoint,
} from "@/types/telemetry";
import { TopStatusBar, type ConnectionStatus } from "./TopStatusBar";
import { MaintenanceBanner } from "./MaintenanceBanner";
import { KpiCards } from "./KpiCards";
import { DiagnosticsPanel } from "./DiagnosticsPanel";
import { TelemetryCharts } from "./TelemetryCharts";
import { MotorControlPanel } from "./MotorControlPanel";

const MAX_HISTORY_POINTS = 40;
const AUTO_DIAGNOSTICS_COOLDOWN_MS = 3000;

export function DashboardClient() {
  const [connectionStatus, setConnectionStatus] =
    useState<ConnectionStatus>("waiting");
  const [telemetry, setTelemetry] = useState<TelemetryData | null>(null);
  const [control, setControl] = useState<ControlState | null>(null);
  const [diagnostics, setDiagnostics] = useState<DiagnosticsData | null>(null);
  const [history, setHistory] = useState<TelemetryHistoryPoint[]>([]);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [evalError, setEvalError] = useState<string | null>(null);

  const lastEvaluatedEpochRef = useRef<number | null>(null);
  const lastEvalTimestampMsRef = useRef<number>(0);
  const evalInFlightRef = useRef<boolean>(false);

  const runDiagnostics = useCallback(
    async (reading: TelemetryData, force = false) => {
      const nowMs = Date.now();
      if (!force) {
        if (evalInFlightRef.current) return;
        if (lastEvaluatedEpochRef.current === reading.timestamp_epoch) return;
        if (nowMs - lastEvalTimestampMsRef.current < AUTO_DIAGNOSTICS_COOLDOWN_MS) {
          return;
        }
      }

      evalInFlightRef.current = true;
      lastEvaluatedEpochRef.current = reading.timestamp_epoch;
      lastEvalTimestampMsRef.current = nowMs;
      setIsEvaluating(true);
      setEvalError(null);

      try {
        const response = await fetch("/api/predict", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            internal_temperature: reading.internal_temperature,
            vibration_rms: reading.vibration_rms,
            is_running: reading.is_running,
            temp_sensor_ok: reading.temp_sensor_ok,
            mpu_sensor_ok: reading.mpu_sensor_ok,
            runtime_sec: reading.runtime_sec,
          }),
        });

        if (!response.ok) {
          const text = await response.text();
          throw new Error(`API ${response.status}: ${text || response.statusText}`);
        }

        const result = (await response.json()) as DiagnosticsData;
        setDiagnostics(result);

        // Persist evaluation to Predictive_Maintenance/diagnostics in Firebase
        await set(getDbRef(DB_PATHS.diagnostics), result);
      } catch (err) {
        setEvalError(
          err instanceof Error ? err.message : "Failed to run ML diagnostics"
        );
      } finally {
        evalInFlightRef.current = false;
        setIsEvaluating(false);
      }
    },
    []
  );

  // Subscribe to Predictive_Maintenance/data
  useEffect(() => {
    const dataRef = getDbRef(DB_PATHS.data);
    const unsubscribe = onValue(
      dataRef,
      (snapshot) => {
        const val = snapshot.val() as TelemetryData | null;
        if (!val) {
          setConnectionStatus("waiting");
          return;
        }

        setConnectionStatus("connected");
        setTelemetry(val);

        setHistory((prev) => {
          const nextPoint: TelemetryHistoryPoint = {
            timeLabel: formatEpochTime(val.timestamp_epoch),
            timestamp_epoch: val.timestamp_epoch,
            internal_temperature: Number(val.internal_temperature ?? 0),
            vibration_rms: Number(val.vibration_rms ?? 0),
          };

          const last = prev[prev.length - 1];
          if (
            last &&
            last.timestamp_epoch === nextPoint.timestamp_epoch &&
            last.internal_temperature === nextPoint.internal_temperature &&
            last.vibration_rms === nextPoint.vibration_rms
          ) {
            return prev;
          }

          const updated = [...prev, nextPoint];
          return updated.length > MAX_HISTORY_POINTS
            ? updated.slice(updated.length - MAX_HISTORY_POINTS)
            : updated;
        });

        void runDiagnostics(val, false);
      },
      (error) => {
        console.error("Firebase data subscription error:", error);
        setConnectionStatus("error");
      }
    );

    return () => unsubscribe();
  }, [runDiagnostics]);

  // Subscribe to Predictive_Maintenance/control
  useEffect(() => {
    const controlRef = getDbRef(DB_PATHS.control);
    const unsubscribe = onValue(controlRef, (snapshot) => {
      const val = snapshot.val() as ControlState | null;
      if (val) {
        setControl(val);
      }
    });

    return () => unsubscribe();
  }, []);

  // Subscribe to Predictive_Maintenance/diagnostics
  useEffect(() => {
    const diagnosticsRef = getDbRef(DB_PATHS.diagnostics);
    const unsubscribe = onValue(diagnosticsRef, (snapshot) => {
      const val = snapshot.val() as DiagnosticsData | null;
      if (val) {
        setDiagnostics(val);
      }
    });

    return () => unsubscribe();
  }, []);

  const maintenanceActive = Boolean(
    control?.maintenance_mode ?? telemetry?.maintenance_mode
  );

  return (
    <div className="flex min-h-screen flex-col">
      <TopStatusBar connectionStatus={connectionStatus} telemetry={telemetry} />

      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-5 px-4 py-6 sm:px-6 lg:px-8">
        <MaintenanceBanner active={maintenanceActive} />

        <KpiCards telemetry={telemetry} control={control} />

        <DiagnosticsPanel
          diagnostics={diagnostics}
          telemetry={telemetry}
          isEvaluating={isEvaluating}
          evalError={evalError}
          onRunDiagnostics={() => {
            if (telemetry) {
              void runDiagnostics(telemetry, true);
            }
          }}
        />

        <TelemetryCharts history={history} maxPoints={MAX_HISTORY_POINTS} />

        <MotorControlPanel control={control} />
      </main>
    </div>
  );
}
