// Server-side Firebase (Admin SDK). Bypasses security rules, so it is the ONLY place
// that writes plan, role, suspended, chatsStarted, payments and chat history.
import "server-only";
import { applicationDefault, cert, getApp, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

function init() {
  if (getApps().length) return getApp();
  // Free setup (Vercel Hobby): paste the service-account JSON (one line) into GCP_SERVICE_ACCOUNT_JSON,
  // both in .env.local and in the Vercel project's environment variables.
  // (On Cloud Run, Application Default Credentials would work with no key at all.)
  const json = process.env.GCP_SERVICE_ACCOUNT_JSON;
  return initializeApp({
    credential: json ? cert(JSON.parse(json)) : applicationDefault(),
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  });
}

const app = init();
export const adminAuth = getAuth(app);
export const adminDb = getFirestore(app);
