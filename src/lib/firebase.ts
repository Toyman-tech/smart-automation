import { initializeApp, getApps, getApp, type FirebaseApp } from "firebase/app";
import { getDatabase, ref, type Database } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyBh0mJ9_GTDj2YC7ZZutAh6YdT5tRzvr1k",
  authDomain: "predictive-maintenance-2f305.firebaseapp.com",
  databaseURL: "https://predictive-maintenance-2f305-default-rtdb.firebaseio.com",
  projectId: "predictive-maintenance-2f305",
  storageBucket: "predictive-maintenance-2f305.firebasestorage.app",
  messagingSenderId: "619873549434",
  appId: "1:619873549434:web:6734144e565852f8afcfc3",
  measurementId: "G-XZEW3M0NT5",
};

const app: FirebaseApp = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
const db: Database = getDatabase(app);

export const DB_PATHS = {
  data: "Predictive_Maintenance/data",
  control: "Predictive_Maintenance/control",
  diagnostics: "Predictive_Maintenance/diagnostics",
} as const;

export const getDbRef = (path: string) => ref(db, path);

export { app, db };
