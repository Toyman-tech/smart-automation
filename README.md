# Industrial IoT Predictive Maintenance Dashboard & ML API

Production-ready SCADA / Industrial IoT predictive maintenance web application built with **Next.js (App Router, TypeScript, Tailwind CSS, Recharts)**, **Firebase Realtime Database**, and a **Vercel-compatible Python Serverless ML API (FastAPI + scikit-learn Isolation Forest)**.

## Architecture

- **Frontend (`src/app/`, `src/components/`)**: High-contrast dark SCADA dashboard subscribing live to `Predictive_Maintenance/data`, `Predictive_Maintenance/control`, and `Predictive_Maintenance/diagnostics` in Firebase Realtime Database.
- **ML Training (`scripts/train_model.py`)**: Generates 2,000 synthetic motor telemetry samples across nominal, idle, thermal overload, mechanical vibration, and combined fault regimes, fitting `StandardScaler` and `IsolationForest(contamination=0.08, random_state=42)` into `api/models/scaler.pkl` and `api/models/model.pkl`.
- **ML Inference (`api/predict.py`)**: FastAPI serverless function exposing `POST /api/predict` with sensor health pre-checks (`temp_sensor_ok`, `mpu_sensor_ok`), anomaly scoring mapped to a `0–100` health score, and root-cause attribution.
- **Deployment (`vercel.json`, `requirements.txt`)**: Lean Python dependency footprint (`fastapi`, `pydantic`, `scikit-learn`, `numpy`, `joblib`) sized cleanly for the Vercel Free Hobby Plan.

## Local Development

1. **Install dependencies**:
   ```bash
   npm install
   pip install -r requirements.txt uvicorn
   ```

2. **Train / regenerate ML artifacts** (already generated in `api/models/`):
   ```bash
   npm run train
   ```

3. **Start the Python ML API & Next.js frontend**:
   - Single command (starts FastAPI on `http://127.0.0.1:8000` and Next.js on `http://localhost:3000`):
     ```bash
     npm run dev
     ```
   - Or separately in two terminals (`npm run dev:ml` and `npm run dev:next`), or via Vercel CLI (`vercel dev`).

## Production Build Verification

```bash
npm run lint
npm run build
```
