"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getUserChats = exports.updateLastSeenMessage = exports.markMessageRead = exports.getChatMessages = exports.sendMessage = exports.createOrGetChat = void 0;
const prisma_1 = require("../config/prisma");
const firebase_1 = require("../config/firebase");
const firestore_1 = require("firebase-admin/firestore");
// export const createOrGetChat = async ({
//   userAId,
//   userBId,
// }: CreateChatInput): Promise<string> => {
//   if (userAId === userBId) {
//     throw new Error("CANNOT_CHAT_WITH_SELF");
//   }
//   const directKey = [userAId, userBId].sort().join("_");
//   try {
//     return await prisma.$transaction(async (tx) => {
//       // Check whether both users exist
//       const users = await tx.user.findMany({
//         where: {
//           id: {
//             in: [userAId, userBId],
//           },
//         },
//         select: {
//           id: true,
//         },
//       });
//       if (users.length !== 2) {
//         throw new Error("USER_NOT_FOUND");
//       }
//       // Check whether chat already exists
//       const existingChat = await tx.chat.findUnique({
//         where: { directKey },
//       });
//       if (existingChat) {
//         return existingChat.id;
//       }
//       // Create chat and both members
//       const chat = await tx.chat.create({
//         data: {
//           directKey,
//           members: {
//             create: [{ userId: userAId }, { userId: userBId }],
//           },
//         },
//       });
//       return chat.id;
//     });
//   } catch (error) {
//     // Handle concurrent requests
//     const existingChat = await prisma.chat.findUnique({
//       where: { directKey },
//     });
//     if (existingChat) {
//       return existingChat.id;
//     }
//     throw error;
//   }
// };
const createOrGetChat = async ({ userAId, userBId, }) => {
    if (userAId === userBId) {
        throw new Error("CANNOT_CHAT_WITH_SELF");
    }
    try {
        return await prisma_1.prisma.$transaction(async (tx) => {
            // Resolve email or UUID to actual database user
            const resolveUser = async (value) => {
                const isEmail = value.includes("@");
                const user = await tx.user.findUnique({
                    where: isEmail ? { email: value } : { id: value },
                    select: {
                        id: true,
                    },
                });
                if (!user) {
                    throw new Error("USER_NOT_FOUND");
                }
                return user.id;
            };
            // Get actual database IDs
            const [actualUserAId, actualUserBId] = await Promise.all([
                resolveUser(userAId),
                resolveUser(userBId),
            ]);
            // Prevent chatting with yourself
            if (actualUserAId === actualUserBId) {
                throw new Error("CANNOT_CHAT_WITH_SELF");
            }
            // Generate unique direct chat key using database IDs
            const directKey = [actualUserAId, actualUserBId].sort().join("_");
            // Check existing chat
            const existingChat = await tx.chat.findUnique({
                where: { directKey },
            });
            if (existingChat) {
                return existingChat.id;
            }
            // Create new chat
            const chat = await tx.chat.create({
                data: {
                    directKey,
                    members: {
                        create: [{ userId: actualUserAId }, { userId: actualUserBId }],
                    },
                },
            });
            return chat.id;
        });
    }
    catch (error) {
        // Handle concurrent requests
        if (error instanceof Error &&
            error.message !== "USER_NOT_FOUND" &&
            error.message !== "CANNOT_CHAT_WITH_SELF") {
            // Re-resolve IDs outside the failed transaction
            const resolveUserId = async (value) => {
                const user = await prisma_1.prisma.user.findUnique({
                    where: value.includes("@") ? { email: value } : { id: value },
                    select: { id: true },
                });
                if (!user) {
                    throw new Error("USER_NOT_FOUND");
                }
                return user.id;
            };
            const [actualUserAId, actualUserBId] = await Promise.all([
                resolveUserId(userAId),
                resolveUserId(userBId),
            ]);
            const directKey = [actualUserAId, actualUserBId].sort().join("_");
            const existingChat = await prisma_1.prisma.chat.findUnique({
                where: { directKey },
            });
            if (existingChat) {
                return existingChat.id;
            }
        }
        throw error;
    }
};
exports.createOrGetChat = createOrGetChat;
const sendMessage = async ({ chatId, senderId, text, }) => {
    // 1. Check whether chat exists in PostgreSQL
    const chat = await prisma_1.prisma.chat.findUnique({
        where: {
            id: chatId,
        },
    });
    if (!chat) {
        throw new Error("CHAT_NOT_FOUND");
    }
    // 2. Check whether sender belongs to this chat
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
    // 3. Create Firestore message
    const messageRef = firebase_1.firestore
        .collection("chats")
        .doc(chatId)
        .collection("messages")
        .doc();
    const createdAt = firestore_1.Timestamp.now();
    const messageData = {
        senderId,
        text,
        createdAt,
    };
    // 4. Save message
    await messageRef.set(messageData);
    // 5. Return message details
    return {
        messageId: messageRef.id,
        chatId,
        senderId,
        text,
        createdAt: createdAt.toDate().toISOString(),
    };
};
exports.sendMessage = sendMessage;
const getChatMessages = async (chatId, 
// userId: string,
limit) => {
    // Check whether chat exists
    const chat = await prisma_1.prisma.chat.findUnique({
        where: { id: chatId },
    });
    if (!chat) {
        throw new Error("CHAT_NOT_FOUND");
    }
    // Check whether user belongs to this chat
    // const membership = await prisma.chatMember.findUnique({
    //   where: {
    //     chatId_userId: {
    //       chatId,
    //       userId,
    //     },
    //   },
    // });
    // if (!membership) {
    //   throw new Error("USER_NOT_MEMBER");
    // }
    // Fetch messages from Firestore
    const snapshot = await firebase_1.firestore
        .collection("chats")
        .doc(chatId)
        .collection("messages")
        .orderBy("createdAt", "desc")
        .limit(limit)
        .get();
    const messages = snapshot.docs.map((doc) => {
        const data = doc.data();
        return {
            messageId: doc.id,
            senderId: data.senderId,
            text: data.text,
            createdAt: data.createdAt.toDate().toISOString(),
        };
    });
    return {
        messages,
        count: messages.length,
    };
};
exports.getChatMessages = getChatMessages;
const markMessageRead = async (chatId, messageId, userId) => {
    // 1. Check whether chat exists in PostgreSQL
    const chat = await prisma_1.prisma.chat.findUnique({
        where: {
            id: chatId,
        },
    });
    if (!chat) {
        throw new Error("CHAT_NOT_FOUND");
    }
    // 2. Check whether user belongs to this chat
    const membership = await prisma_1.prisma.chatMember.findUnique({
        where: {
            chatId_userId: {
                chatId,
                userId,
            },
        },
    });
    if (!membership) {
        throw new Error("USER_NOT_MEMBER");
    }
    // 3. Get message from Firestore
    const messageRef = firebase_1.firestore
        .collection("chats")
        .doc(chatId)
        .collection("messages")
        .doc(messageId);
    const messageSnapshot = await messageRef.get();
    if (!messageSnapshot.exists) {
        throw new Error("MESSAGE_NOT_FOUND");
    }
    // 4. Create or update read receipt
    const readAt = firestore_1.Timestamp.now();
    await messageRef.collection("readReceipts").doc(userId).set({
        userId,
        readAt,
    });
    // 5. Return response
    return {
        chatId,
        messageId,
        userId,
        readAt: readAt.toDate().toISOString(),
    };
};
exports.markMessageRead = markMessageRead;
const updateLastSeenMessage = async (chatId, userId, messageId) => {
    // 1. Check whether chat exists in PostgreSQL
    const chat = await prisma_1.prisma.chat.findUnique({
        where: {
            id: chatId,
        },
    });
    if (!chat) {
        throw new Error("CHAT_NOT_FOUND");
    }
    // 2. Check whether user belongs to this chat
    const membership = await prisma_1.prisma.chatMember.findUnique({
        where: {
            chatId_userId: {
                chatId,
                userId,
            },
        },
    });
    if (!membership) {
        throw new Error("USER_NOT_MEMBER");
    }
    // 3. Check whether message exists in Firestore
    const messageRef = firebase_1.firestore
        .collection("chats")
        .doc(chatId)
        .collection("messages")
        .doc(messageId);
    const messageSnapshot = await messageRef.get();
    if (!messageSnapshot.exists) {
        throw new Error("MESSAGE_NOT_FOUND");
    }
    // 4. Update last seen information
    const updatedAt = firestore_1.Timestamp.now();
    await firebase_1.firestore
        .collection("chats")
        .doc(chatId)
        .collection("lastSeen")
        .doc(userId)
        .set({
        userId,
        messageId,
        updatedAt,
    });
    // 5. Return response
    return {
        chatId,
        userId,
        messageId,
        lastSeen: {
            messageId,
            updatedAt: updatedAt.toDate().toISOString(),
        },
        updatedAt: updatedAt.toDate().toISOString(),
    };
};
exports.updateLastSeenMessage = updateLastSeenMessage;
const getUserChats = async (userId) => {
    // 1. Check whether user exists
    const user = await prisma_1.prisma.user.findUnique({
        where: {
            id: userId,
        },
        select: {
            id: true,
        },
    });
    if (!user) {
        throw new Error("USER_NOT_FOUND");
    }
    // 2. Fetch all chats where user is a member
    const chats = await prisma_1.prisma.chat.findMany({
        where: {
            members: {
                some: {
                    userId,
                },
            },
        },
        include: {
            members: {
                select: {
                    userId: true,
                },
            },
        },
        orderBy: {
            createdAt: "desc",
        },
    });
    // 3. Format response
    return {
        chats: chats.map((chat) => ({
            chatId: chat.id,
            members: chat.members.map((member) => member.userId),
        })),
        count: chats.length,
    };
};
exports.getUserChats = getUserChats;
//# sourceMappingURL=chat.service.js.map