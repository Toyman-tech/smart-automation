export function formatRuntime(runtimeSec: number): string {
  if (!Number.isFinite(runtimeSec) || runtimeSec < 0) {
    return "00:00:00";
  }
  const totalSeconds = Math.floor(runtimeSec);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return [
    String(hours).padStart(2, "0"),
    String(minutes).padStart(2, "0"),
    String(seconds).padStart(2, "0"),
  ].join(":");
}

export function formatEpochTime(epochSec: number | null | undefined): string {
  if (!epochSec || !Number.isFinite(epochSec)) {
    return "--:--:--";
  }
  // Support both seconds and milliseconds gracefully
  const ms = epochSec > 1e12 ? epochSec : epochSec * 1000;
  const date = new Date(ms);
  return date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
}

export function formatEpochDateTime(epochSec: number | null | undefined): string {
  if (!epochSec || !Number.isFinite(epochSec)) {
    return "Not yet evaluated";
  }
  const ms = epochSec > 1e12 ? epochSec : epochSec * 1000;
  const date = new Date(ms);
  return date.toLocaleString([], {
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
}

export type ThresholdLevel = "nominal" | "warning" | "critical" | "offline";

export function getTemperatureLevel(temp: number, sensorOk: boolean): ThresholdLevel {
  if (!sensorOk) return "offline";
  if (temp >= 65) return "critical";
  if (temp >= 55) return "warning";
  return "nominal";
}

export function getVibrationLevel(vib: number, sensorOk: boolean): ThresholdLevel {
  if (!sensorOk) return "offline";
  if (vib >= 0.6) return "critical";
  if (vib >= 0.35) return "warning";
  return "nominal";
}
