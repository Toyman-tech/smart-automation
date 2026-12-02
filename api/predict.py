"""Vercel Python Serverless Function for Motor Predictive Maintenance ML Inference."""

from pathlib import Path
import time
import joblib
import numpy as np
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

MODELS_DIR = Path(__file__).resolve().parent / "models"
MODEL = joblib.load(MODELS_DIR / "model.pkl")
SCALER = joblib.load(MODELS_DIR / "scaler.pkl")

app = FastAPI(
    title="Industrial IoT Predictive Maintenance ML API",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)


class TelemetryInput(BaseModel):
    internal_temperature: float = Field(..., description="DS18B20 temperature in Celsius")
    vibration_rms: float = Field(..., description="MPU6050 RMS vibration in g")
    is_running: bool = Field(default=False, description="Motor running state")
    temp_sensor_ok: bool = Field(default=True, description="DS18B20 sensor health flag")
    mpu_sensor_ok: bool = Field(default=True, description="MPU6050 sensor health flag")
    runtime_sec: int = Field(default=0, ge=0, description="Cumulative runtime in seconds")


class PredictionResponse(BaseModel):
    health_score: int
    anomaly_detected: bool
    root_cause: str
    recommendation: str
    last_evaluated: int


def _map_decision_to_health(decision_score: float) -> int:
    """Map IsolationForest decision_function output cleanly onto 0-100 health score."""
    if decision_score >= 0.0:
        # Inlier: 0.0 -> 72, >=0.20 -> 99
        normalized = min(decision_score / 0.20, 1.0)
        return int(round(72 + normalized * 27))
    # Outlier: -0.28 -> 5, 0.0 -> 68
    severity = min(abs(decision_score) / 0.28, 1.0)
    return int(round(68 - severity * 63))


def _check_sensor_health(payload: TelemetryInput, now_epoch: int) -> PredictionResponse | None:
    """Return immediate hardware fault diagnostic if either physical sensor is offline."""
    if payload.temp_sensor_ok and payload.mpu_sensor_ok:
        return None

    if not payload.temp_sensor_ok and not payload.mpu_sensor_ok:
        return PredictionResponse(
            health_score=35,
            anomaly_detected=True,
            root_cause="Sensor Hardware Fault",
            recommendation=(
                "DS18B20 temperature sensor and MPU6050 vibration sensor offline — "
                "check 1-Wire and I2C wiring"
            ),
            last_evaluated=now_epoch,
        )

    if not payload.temp_sensor_ok:
        return PredictionResponse(
            health_score=50,
            anomaly_detected=True,
            root_cause="Sensor Hardware Fault",
            recommendation=(
                "DS18B20 temperature sensor offline — "
                "check 1-Wire wiring and pull-up resistor"
            ),
            last_evaluated=now_epoch,
        )

    return PredictionResponse(
        health_score=50,
        anomaly_detected=True,
        root_cause="Sensor Hardware Fault",
        recommendation="MPU6050 vibration sensor offline — check I2C wiring",
        last_evaluated=now_epoch,
    )


def _classify_root_cause(
    payload: TelemetryInput,
    is_anomaly: bool,
    health_score: int,
) -> tuple[bool, int, str, str]:
    """Combine ML anomaly output with physical domain thresholds for clear root-cause attribution."""
    temp = payload.internal_temperature
    vib = payload.vibration_rms

    high_temp = temp >= 65.0
    elevated_temp = temp >= 55.0
    high_vib = vib >= 0.60
    elevated_vib = vib >= 0.35

    # Physical hard fault thresholds always trigger an anomaly regardless of borderline ML score
    if high_temp or high_vib:
        is_anomaly = True

    if not is_anomaly:
        if elevated_temp and elevated_vib:
            return (
                False,
                min(health_score, 78),
                "Normal Operation",
                "Parameters slightly elevated above nominal baseline; continue monitoring thermal and vibration trends.",
            )
        if elevated_temp:
            return (
                False,
                min(health_score, 82),
                "Normal Operation",
                "Temperature approaching upper nominal limit (55°C); verify airflow and load stability.",
            )
        if elevated_vib:
            return (
                False,
                min(health_score, 82),
                "Normal Operation",
                "Vibration approaching upper nominal limit (0.35 g); schedule routine alignment check.",
            )
        return (
            False,
            max(health_score, 75),
            "Normal Operation",
            "All parameters within nominal limits.",
        )

    # Anomaly path: distinguish Thermal, Mechanical, and Combined faults
    if (high_temp and high_vib) or (elevated_temp and elevated_vib):
        capped = min(health_score, 32 if (high_temp and high_vib) else 48)
        return (
            True,
            capped,
            "Combined Thermal & Mechanical Fault",
            "Critical dual anomaly: excessive temperature and RMS vibration detected. "
            "Stop motor, inspect cooling system, shaft alignment, and bearings.",
        )

    if high_temp or (elevated_temp and not elevated_vib) or (temp > 55.0 and (temp - 40.0) / 15.0 >= (vib - 0.18) / 0.17):
        capped = min(health_score, 45 if high_temp else 58)
        return (
            True,
            capped,
            "Thermal Overload",
            "Abnormal winding/housing temperature rise detected. "
            "Reduce load, verify cooling fan operation, and check ambient ventilation.",
        )

    if high_vib or elevated_vib or vib > 0.35:
        capped = min(health_score, 45 if high_vib else 58)
        return (
            True,
            capped,
            "Mechanical Vibration Anomaly",
            "Excessive mechanical vibration detected. "
            "Inspect bearing wear, rotor balance, shaft coupling alignment, and mounting bolts.",
        )

    # Outlier in low/unexpected region (e.g. sub-ambient or zeroed drift while running)
    if payload.is_running and vib < 0.02:
        return (
            True,
            min(health_score, 60),
            "Mechanical Vibration Anomaly",
            "Motor marked running with near-zero vibration; verify mechanical coupling and MPU6050 mounting.",
        )

    return (
        True,
        min(health_score, 62),
        "Thermal Overload" if temp < 15.0 or temp > 50.0 else "Mechanical Vibration Anomaly",
        "Operating point outside learned nominal envelope. Inspect motor load and sensor calibration.",
    )


def evaluate_telemetry(payload: TelemetryInput) -> PredictionResponse:
    now_epoch = int(time.time())

    sensor_fault = _check_sensor_health(payload, now_epoch)
    if sensor_fault is not None:
        return sensor_fault

    features = np.array([[payload.internal_temperature, payload.vibration_rms]], dtype=np.float64)
    scaled = SCALER.transform(features)
    decision_score = float(MODEL.decision_function(scaled)[0])
    raw_pred = int(MODEL.predict(scaled)[0])

    base_health = _map_decision_to_health(decision_score)
    ml_anomaly = raw_pred == -1

    anomaly_detected, health_score, root_cause, recommendation = _classify_root_cause(
        payload=payload,
        is_anomaly=ml_anomaly,
        health_score=base_health,
    )

    return PredictionResponse(
        health_score=max(0, min(100, health_score)),
        anomaly_detected=anomaly_detected,
        root_cause=root_cause,
        recommendation=recommendation,
        last_evaluated=now_epoch,
    )


@app.get("/api/predict")
@app.get("/")
def health_check() -> dict[str, str]:
    return {"status": "ok", "model": "IsolationForest", "endpoint": "/api/predict"}


@app.post("/api/predict", response_model=PredictionResponse)
@app.post("/", response_model=PredictionResponse)
def predict(payload: TelemetryInput) -> PredictionResponse:
    return evaluate_telemetry(payload)
