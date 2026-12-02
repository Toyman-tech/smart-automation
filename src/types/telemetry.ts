export type WebPumpMode = "AUTO" | "ON" | "OFF";

export interface TelemetryData {
  fault_status: string;
  internal_temperature: number;
  is_running: boolean;
  maintenance_mode: boolean;
  mpu_sensor_ok: boolean;
  runtime_sec: number;
  temp_sensor_ok: boolean;
  timestamp_epoch: number;
  vibration_rms: number;
  web_mode: WebPumpMode | string;
}

export interface ControlState {
  maintenance_mode: boolean;
  web_pump: WebPumpMode;
}

export interface DiagnosticsData {
  health_score: number;
  anomaly_detected: boolean;
  root_cause: string;
  recommendation: string;
  last_evaluated: number;
}

export interface TelemetryHistoryPoint {
  timeLabel: string;
  timestamp_epoch: number;
  internal_temperature: number;
  vibration_rms: number;
}
