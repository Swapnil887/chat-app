import { initializeApp, cert, getApps, getApp } from "firebase-admin/app";
import { getFirestore, Timestamp } from "firebase-admin/firestore";
import { readFileSync } from "node:fs";
import path from "node:path";

const getFirebaseCredentials = () => {
  // Production: Read credentials from environment variable
  if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
    const serviceAccount = JSON.parse(
      process.env.FIREBASE_SERVICE_ACCOUNT_JSON,
    );

    return cert({
      ...serviceAccount,
      privateKey: serviceAccount.private_key.replace(/\\n/g, "\n"),
    });
  }

  // Local development: Read credentials from JSON file
  const serviceAccountPath = path.resolve(
    process.cwd(),
    "secrets/firebase-service-account.json",
  );

  const serviceAccount = JSON.parse(readFileSync(serviceAccountPath, "utf8"));

  return cert(serviceAccount);
};

const firebaseApp =
  getApps().length > 0
    ? getApp()
    : initializeApp({
        credential: getFirebaseCredentials(),
      });

export const firestore = getFirestore(firebaseApp);
export { Timestamp };
