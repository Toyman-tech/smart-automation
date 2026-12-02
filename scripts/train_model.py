"""Train Isolation Forest anomaly detection model for motor predictive maintenance."""

from pathlib import Path
import joblib
import numpy as np
from sklearn.ensemble import IsolationForest
from sklearn.preprocessing import StandardScaler


def generate_synthetic_dataset(seed: int = 42) -> np.ndarray:
    """Generate 2,000 realistic motor telemetry samples [internal_temperature, vibration_rms]."""
    rng = np.random.default_rng(seed)

    # 1. Normal running operation (1,540 samples): 25-55 C, 0.05-0.35 g
    n_running = 1540
    temp_running = np.clip(rng.normal(loc=40.0, scale=6.5, size=n_running), 25.0, 55.0)
    # Slight realistic coupling between thermal load and baseline vibration
    vib_base = 0.10 + 0.003 * (temp_running - 25.0)
    vib_running = np.clip(vib_base + rng.normal(loc=0.0, scale=0.055, size=n_running), 0.05, 0.35)
    normal_running = np.column_stack((temp_running, vib_running))

    # 2. Normal idle / standby operation (300 samples): 20-32 C, 0.00-0.05 g
    n_idle = 300
    temp_idle = rng.uniform(low=20.0, high=32.0, size=n_idle)
    vib_idle = np.clip(np.abs(rng.normal(loc=0.012, scale=0.012, size=n_idle)), 0.0, 0.05)
    normal_idle = np.column_stack((temp_idle, vib_idle))

    # 3. Fault: Thermal overload (60 samples): >65 C, normal vibration
    n_thermal = 60
    temp_thermal = rng.uniform(low=65.5, high=95.0, size=n_thermal)
    vib_thermal = rng.uniform(low=0.06, high=0.35, size=n_thermal)
    fault_thermal = np.column_stack((temp_thermal, vib_thermal))

    # 4. Fault: Mechanical misalignment / bearing wear (60 samples): normal temp, >0.60 g
    n_mech = 60
    temp_mech = rng.uniform(low=27.0, high=54.0, size=n_mech)
    vib_mech = rng.uniform(low=0.61, high=1.65, size=n_mech)
    fault_mech = np.column_stack((temp_mech, vib_mech))

    # 5. Fault: Combined thermal & mechanical fault (40 samples): >65 C and >0.60 g
    n_combined = 40
    temp_combined = rng.uniform(low=66.0, high=98.0, size=n_combined)
    vib_combined = rng.uniform(low=0.62, high=1.75, size=n_combined)
    fault_combined = np.column_stack((temp_combined, vib_combined))

    dataset = np.vstack(
        (normal_running, normal_idle, fault_thermal, fault_mech, fault_combined)
    )
    rng.shuffle(dataset)
    return dataset


def main() -> None:
    repo_root = Path(__file__).resolve().parent.parent
    models_dir = repo_root / "api" / "models"
    models_dir.mkdir(parents=True, exist_ok=True)

    X = generate_synthetic_dataset(seed=42)

    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)

    model = IsolationForest(
        n_estimators=200,
        contamination=0.08,
        random_state=42,
    )
    model.fit(X_scaled)

    model_path = models_dir / "model.pkl"
    scaler_path = models_dir / "scaler.pkl"
    joblib.dump(model, model_path)
    joblib.dump(scaler, scaler_path)

    print(f"Trained IsolationForest on {X.shape[0]} samples.")
    print(f"Saved model  -> {model_path}")
    print(f"Saved scaler -> {scaler_path}")

    # Sanity check across operating regimes
    probes = [
        ("Stopped ambient", [23.75, 0.0]),
        ("Normal nominal", [38.5, 0.18]),
        ("Warm nominal", [51.0, 0.28]),
        ("Thermal fault", [72.0, 0.20]),
        ("Mechanical fault", [42.0, 0.85]),
        ("Combined fault", [78.0, 1.05]),
    ]
    for label, vals in probes:
        scaled = scaler.transform([vals])
        pred = int(model.predict(scaled)[0])
        score = float(model.decision_function(scaled)[0])
        print(f"  {label:18s} {vals} -> pred={pred:2d}, decision={score:+.4f}")


if __name__ == "__main__":
    main()
