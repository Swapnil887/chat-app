"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getUserChatsController = exports.updateLastSeenController = exports.markMessageReadController = exports.getChatMessagesController = exports.sendMessageController = exports.createChat = void 0;
const chat_service_1 = require("../services/chat.service");
const chat_service_2 = require("../services/chat.service");
const createChat = async (req, res) => {
    try {
        const { userAId, userBId } = req.body;
        if (!userAId || !userBId) {
            res.status(400).json({
                success: false,
                message: "userAId and userBId are required",
            });
            return;
        }
        const chatId = await (0, chat_service_1.createOrGetChat)({
            userAId,
            userBId,
        });
        res.status(200).json({
            success: true,
            message: "Chat created or retrieved successfully",
            data: { chatId },
        });
    }
    catch (error) {
        if (error instanceof Error) {
            if (error.message === "USER_NOT_FOUND") {
                res.status(404).json({
                    success: false,
                    message: "One or both users do not exist",
                });
                return;
            }
            if (error.message === "CANNOT_CHAT_WITH_SELF") {
                res.status(400).json({
                    success: false,
                    message: "You cannot create a chat with yourself",
                });
                return;
            }
        }
        console.error("Create chat error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};
exports.createChat = createChat;
const sendMessageController = async (req, res) => {
    try {
        const { chatId } = req.params;
        const { senderId, text } = req.body;
        if (!senderId || !text || !text.trim()) {
            res.status(400).json({
                success: false,
                message: "senderId and text are required",
            });
            return;
        }
        const message = await (0, chat_service_2.sendMessage)({
            chatId,
            senderId,
            text: text.trim(),
        });
        res.status(201).json({
            success: true,
            message: "Message sent successfully",
            data: message,
        });
    }
    catch (error) {
        if (error instanceof Error) {
            if (error.message === "CHAT_NOT_FOUND") {
                res.status(404).json({
                    success: false,
                    message: "Chat not found",
                });
                return;
            }
            if (error.message === "USER_NOT_MEMBER") {
                res.status(403).json({
                    success: false,
                    message: "You are not a member of this chat",
                });
                return;
            }
        }
        console.error("Send message error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};
exports.sendMessageController = sendMessageController;
const getChatMessagesController = async (req, res) => {
    try {
        const { chatId } = req.params;
        // const { userId } = req.query;
        const limit = Math.min(Math.max(Number(req.query.limit) || 50, 1), 100);
        // if (!userId) {
        //   res.status(400).json({
        //     success: false,
        //     message: "userId is required",
        //   });
        //   return;
        // }
        // const result = await getChatMessages(chatId, userId, limit);
        const result = await (0, chat_service_1.getChatMessages)(chatId, limit);
        res.status(200).json({
            success: true,
            message: "Messages fetched successfully",
            data: result,
        });
    }
    catch (error) {
        if (error instanceof Error) {
            if (error.message === "CHAT_NOT_FOUND") {
                res.status(404).json({
                    success: false,
                    message: "Chat not found",
                });
                return;
            }
            if (error.message === "USER_NOT_MEMBER") {
                res.status(403).json({
                    success: false,
                    message: "You are not a member of this chat",
                });
                return;
            }
        }
        console.error("Get messages error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};
exports.getChatMessagesController = getChatMessagesController;
const markMessageReadController = async (req, res) => {
    try {
        const { chatId, messageId } = req.params;
        const { userId } = req.body;
        if (!userId) {
            res.status(400).json({
                success: false,
                message: "userId is required",
            });
            return;
        }
        const result = await (0, chat_service_1.markMessageRead)(chatId, messageId, userId);
        res.status(200).json({
            success: true,
            message: "Message marked as read successfully",
            data: result,
        });
    }
    catch (error) {
        if (error instanceof Error) {
            if (error.message === "CHAT_NOT_FOUND") {
                res.status(404).json({
                    success: false,
                    message: "Chat not found",
                });
                return;
            }
            if (error.message === "USER_NOT_MEMBER") {
                res.status(403).json({
                    success: false,
                    message: "You are not a member of this chat",
                });
                return;
            }
            if (error.message === "MESSAGE_NOT_FOUND") {
                res.status(404).json({
                    success: false,
                    message: "Message not found",
                });
                return;
            }
        }
        console.error("Mark message read error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};
exports.markMessageReadController = markMessageReadController;
const updateLastSeenController = async (req, res) => {
    try {
        const { chatId } = req.params;
        const { userId, messageId } = req.body;
        if (!userId || !messageId) {
            res.status(400).json({
                success: false,
                message: "userId and messageId are required",
            });
            return;
        }
        const result = await (0, chat_service_1.updateLastSeenMessage)(chatId, userId, messageId);
        res.status(200).json({
            success: true,
            message: "Last seen message updated successfully",
            data: result,
        });
    }
    catch (error) {
        if (error instanceof Error) {
            if (error.message === "CHAT_NOT_FOUND") {
                res.status(404).json({
                    success: false,
                    message: "Chat not found",
                });
                return;
            }
            if (error.message === "USER_NOT_MEMBER") {
                res.status(403).json({
                    success: false,
                    message: "You are not a member of this chat",
                });
                return;
            }
            if (error.message === "MESSAGE_NOT_FOUND") {
                res.status(404).json({
                    success: false,
                    message: "Message not found",
                });
                return;
            }
        }
        console.error("Update last seen error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};
exports.updateLastSeenController = updateLastSeenController;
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
        const result = await (0, chat_service_1.getUserChats)(userId);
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
//# sourceMappingURL=chat.controller.js.map