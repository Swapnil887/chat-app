"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteMessageController = exports.editMessageController = void 0;
const messageManagement_service_1 = require("../services/messageManagement.service");
const handleMessageError = (error, res) => {
    if (error instanceof Error) {
        const errors = {
            USER_NOT_MEMBER: {
                status: 403,
                message: "You are not a member of this chat",
            },
            MESSAGE_NOT_FOUND: { status: 404, message: "Message not found" },
            NOT_MESSAGE_OWNER: {
                status: 403,
                message: "You can only manage your own messages",
            },
            MESSAGE_DELETED: {
                status: 400,
                message: "Message has already been deleted",
            },
        };
        const knownError = errors[error.message];
        if (knownError) {
            res.status(knownError.status).json({
                success: false,
                message: knownError.message,
            });
            return;
        }
    }
    console.error("Message management error:", error);
    res.status(500).json({
        success: false,
        message: "Internal server error",
    });
};
const editMessageController = async (req, res) => {
    try {
        const { chatId, messageId } = req.params;
        const { senderId, text } = req.body;
        if (!senderId || !text?.trim()) {
            res.status(400).json({
                success: false,
                message: "senderId and text are required",
            });
            return;
        }
        const result = await (0, messageManagement_service_1.editMessage)({
            chatId,
            messageId,
            senderId,
            text,
        });
        res.status(200).json({
            success: true,
            message: "Message updated successfully",
            data: result,
        });
    }
    catch (error) {
        handleMessageError(error, res);
    }
};
exports.editMessageController = editMessageController;
const deleteMessageController = async (req, res) => {
    try {
        const { chatId, messageId } = req.params;
        const { senderId } = req.body;
        if (!senderId) {
            res.status(400).json({
                success: false,
                message: "senderId is required",
            });
            return;
        }
        const result = await (0, messageManagement_service_1.deleteMessage)({
            chatId,
            messageId,
            senderId,
        });
        res.status(200).json({
            success: true,
            message: "Message deleted successfully",
            data: result,
        });
    }
    catch (error) {
        handleMessageError(error, res);
    }
};
exports.deleteMessageController = deleteMessageController;
//# sourceMappingURL=messageManagement.controller.js.map