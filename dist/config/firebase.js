"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Timestamp = exports.firestore = void 0;
const app_1 = require("firebase-admin/app");
const firestore_1 = require("firebase-admin/firestore");
Object.defineProperty(exports, "Timestamp", { enumerable: true, get: function () { return firestore_1.Timestamp; } });
const node_fs_1 = require("node:fs");
const node_path_1 = __importDefault(require("node:path"));
const getFirebaseCredentials = () => {
    // Production: Read credentials from environment variable
    if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
        const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);
        return (0, app_1.cert)({
            ...serviceAccount,
            privateKey: serviceAccount.private_key.replace(/\\n/g, "\n"),
        });
    }
    // Local development: Read credentials from JSON file
    const serviceAccountPath = node_path_1.default.resolve(process.cwd(), "secrets/firebase-service-account.json");
    const serviceAccount = JSON.parse((0, node_fs_1.readFileSync)(serviceAccountPath, "utf8"));
    return (0, app_1.cert)(serviceAccount);
};
const firebaseApp = (0, app_1.getApps)().length > 0
    ? (0, app_1.getApp)()
    : (0, app_1.initializeApp)({
        credential: getFirebaseCredentials(),
    });
exports.firestore = (0, firestore_1.getFirestore)(firebaseApp);
//# sourceMappingURL=firebase.js.map