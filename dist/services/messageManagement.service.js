"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteMessage = exports.editMessage = void 0;
const prisma_1 = require("../config/prisma");
const firebase_1 = require("../config/firebase");
const editMessage = async ({ chatId, messageId, senderId, text, }) => {
    const membership = await prisma_1.prisma.chatMember.findUnique({
        where: {
            chatId_userId: {
                chatId,
                userId: senderId,
            },
        },
    });
    if (!membership) {
        throw new Error("USER_NOT_MEMBER");
    }
    const messageRef = firebase_1.firestore
        .collection("chats")
        .doc(chatId)
        .collection("messages")
        .doc(messageId);
    const snapshot = await messageRef.get();
    if (!snapshot.exists) {
        throw new Error("MESSAGE_NOT_FOUND");
    }
    const message = snapshot.data();
    if (message?.senderId !== senderId) {
        throw new Error("NOT_MESSAGE_OWNER");
    }
    if (message?.isDeleted === true) {
        throw new Error("MESSAGE_DELETED");
    }
    const updatedAt = firebase_1.Timestamp.now();
    await messageRef.update({
        text: text.trim(),
        isEdited: true,
        updatedAt,
    });
    return {
        chatId,
        messageId,
        text: text.trim(),
        isEdited: true,
        updatedAt: updatedAt.toDate().toISOString(),
    };
};
exports.editMessage = editMessage;
const deleteMessage = async ({ chatId, messageId, senderId, }) => {
    const membership = await prisma_1.prisma.chatMember.findUnique({
        where: {
            chatId_userId: {
                chatId,
                userId: senderId,
            },
        },
    });
    if (!membership) {
        throw new Error("USER_NOT_MEMBER");
    }
    const messageRef = firebase_1.firestore
        .collection("chats")
        .doc(chatId)
        .collection("messages")
        .doc(messageId);
    const snapshot = await messageRef.get();
    if (!snapshot.exists) {
        throw new Error("MESSAGE_NOT_FOUND");
    }
    const message = snapshot.data();
    if (message?.senderId !== senderId) {
        throw new Error("NOT_MESSAGE_OWNER");
    }
    if (message?.isDeleted === true) {
        throw new Error("MESSAGE_DELETED");
    }
    const deletedAt = firebase_1.Timestamp.now();
    await messageRef.update({
        text: "",
        isDeleted: true,
        deletedAt,
    });
    return {
        chatId,
        messageId,
        isDeleted: true,
        deletedAt: deletedAt.toDate().toISOString(),
    };
};
exports.deleteMessage = deleteMessage;
//# sourceMappingURL=messageManagement.service.js.map