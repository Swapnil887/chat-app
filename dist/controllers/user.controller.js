"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getUserChatsController = exports.createUserController = void 0;
const user_service_1 = require("../services/user.service");
const createUserController = async (req, res) => {
    try {
        const { name, email } = req.body;
        if (!name || !email) {
            res.status(400).json({
                success: false,
                message: "Name and email are required",
            });
            return;
        }
        const normalizedEmail = email.trim().toLowerCase();
        const user = await (0, user_service_1.createUser)({
            name: name.trim(),
            email: normalizedEmail,
        });
        res.status(201).json({
            success: true,
            message: "User created successfully",
            data: user,
        });
    }
    catch (error) {
        if (error instanceof Error) {
            if (error.message === "EMAIL_ALREADY_EXISTS") {
                res.status(409).json({
                    success: false,
                    message: "Email already exists",
                });
                return;
            }
        }
        console.error("Create user error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};
exports.createUserController = createUserController;
const getUserChatsController = async (req, res) => {
    try {
        const { userId } = req.params;
        if (!userId) {
            res.status(400).json({
                success: false,
                message: "userId is required",
            });
            return;
        }
        const result = await (0, user_service_1.getUserChats)(userId);
        res.status(200).json({
            success: true,
            message: "User chats fetched successfully",
            data: result,
        });
    }
    catch (error) {
        if (error instanceof Error && error.message === "USER_NOT_FOUND") {
            res.status(404).json({
                success: false,
                message: "User not found",
            });
            return;
        }
        console.error("Get user chats error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};
exports.getUserChatsController = getUserChatsController;
//# sourceMappingURL=user.controller.js.map