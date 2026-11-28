import { initializeApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore, enableIndexedDbPersistence } from "firebase/firestore";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export let firebaseStatus = "غير مربوط";

export function getFirebaseServices() {
  const configured = Object.values(firebaseConfig).every(Boolean);
  if (!configured) return null;

  const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
  firebaseStatus = "متصل";
  const db = getFirestore(app);
  enableIndexedDbPersistence(db).catch(() => {
    // IndexedDB persistence can be unavailable in private or restricted contexts.
  });
  return {
    app,
    auth: getAuth(app),
    db,
  };
}
