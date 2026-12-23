"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const firebase_1 = require("./config/firebase");
async function testFirebase() {
    try {
        const testRef = firebase_1.firestore
            .collection("connection_tests")
            .doc("backend_connection");
        await testRef.set({
            message: "Firebase connected successfully",
            connected: true,
            createdAt: new Date(),
        });
        const document = await testRef.get();
        console.log("Firebase connection successful!");
        console.log("Document:", document.data());
    }
    catch (error) {
        console.error("Firebase connection failed:", error);
    }
}
testFirebase();
//# sourceMappingURL=test-firebase.js.map