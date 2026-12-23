"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const chat_routes_1 = __importDefault(require("./routes/chat.routes"));
const user_routes_1 = __importDefault(require("./routes/user.routes"));
const groupChat_routes_1 = __importDefault(require("./routes/groupChat.routes"));
const messageManagement_routes_1 = __importDefault(require("./routes/messageManagement.routes"));
const app = (0, express_1.default)();
// CORS configuration
app.use((0, cors_1.default)({
    origin: "http://localhost:3000",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
}));
// Middlewares
app.use(express_1.default.json());
app.use(express_1.default.urlencoded({ extended: true }));
// Health check
app.get("/", (_req, res) => {
    res.status(200).json({
        success: true,
        message: "Chat Backend API is running",
    });
});
// API routes
app.use("/chat", chat_routes_1.default);
app.use("/user", user_routes_1.default);
// Bonus routes
app.use("/chat/group", groupChat_routes_1.default);
app.use("/chat", messageManagement_routes_1.default);
// 404 handler
app.use((_req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found",
    });
});
// Global error handler
app.use((error, _req, res, _next) => {
    console.error("Global Error:", error);
    res.status(500).json({
        success: false,
        message: "Internal server error",
    });
});
exports.default = app;
//# sourceMappingURL=app.js.map