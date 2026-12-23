import { initializeApp, cert, getApps, getApp } from "firebase-admin/app";
import { getFirestore, Timestamp } from "firebase-admin/firestore";
import { readFileSync } from "node:fs";
import path from "node:path";

const serviceAccountPath = path.resolve(
  process.cwd(),
  "secrets/firebase-service-account.json",
);

const serviceAccount = JSON.parse(readFileSync(serviceAccountPath, "utf8"));

const firebaseApp =
  getApps().length > 0
    ? getApp()
    : initializeApp({
        credential: cert(serviceAccount),
      });

export const firestore = getFirestore(firebaseApp);
export { Timestamp };
