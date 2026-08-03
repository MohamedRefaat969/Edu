import { initializeApp, getApps } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDiXoY9Q3EQDUpigi7ldO-PaBjkFGWSc9k",
  authDomain: "dashboard-db8a3.firebaseapp.com",
  projectId: "dashboard-db8a3",
  storageBucket: "dashboard-db8a3.firebasestorage.app",
  messagingSenderId: "1059988105926",
  appId: "1:1059988105926:web:9fa4629ef3aa98c7bd45c7",
  measurementId: "G-XDJP7DW27J",
};

export function getFirebaseApp() {
  const existing = getApps();
  if (existing.length > 0) return existing[0];
  return initializeApp(firebaseConfig);
}

export function getDb() {
  const app = getFirebaseApp();
  return getFirestore(app);
}

export function getFirebaseAnalytics() {
  const app = getFirebaseApp();
  // Analytics is optional; avoid breaking builds in environments where it isn't supported.
  try {
    return getAnalytics(app);
  } catch {
    return null;
  }
}

