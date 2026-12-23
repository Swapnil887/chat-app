import express, { Request, Response, NextFunction } from "express";
import cors from "cors";

import chatRoutes from "./routes/chat.routes";
import userRoutes from "./routes/user.routes";
import groupChatRoutes from "./routes/groupChat.routes";
import messageManagementRoutes from "./routes/messageManagement.routes";

const app = express();

// CORS configuration
app.use(
  cors({
    origin: "http://localhost:3000",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get("/", (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "Chat Backend API is running",
  });
});

// API routes
app.use("/chat", chatRoutes);
app.use("/user", userRoutes);

// Bonus routes
app.use("/chat/group", groupChatRoutes);
app.use("/chat", messageManagementRoutes);

// 404 handler
app.use((_req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// Global error handler
app.use((error: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error("Global Error:", error);

  res.status(500).json({
    success: false,
    message: "Internal server error",
  });
});

export default app;
