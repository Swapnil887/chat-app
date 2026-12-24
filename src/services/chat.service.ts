import { prisma } from "../config/prisma";
import { firestore } from "../config/firebase";
import { Timestamp } from "firebase-admin/firestore";
import { SendMessageInput } from "../types/chat.types";

interface CreateChatInput {
  userAId: string;
  userBId: string;
}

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

export const createOrGetChat = async ({
  userAId,
  userBId,
}: CreateChatInput): Promise<string> => {
  if (userAId === userBId) {
    throw new Error("CANNOT_CHAT_WITH_SELF");
  }

  try {
    return await prisma.$transaction(async (tx) => {
      // Resolve email or UUID to actual database user
      const resolveUser = async (value: string) => {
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
  } catch (error) {
    // Handle concurrent requests
    if (
      error instanceof Error &&
      error.message !== "USER_NOT_FOUND" &&
      error.message !== "CANNOT_CHAT_WITH_SELF"
    ) {
      // Re-resolve IDs outside the failed transaction
      const resolveUserId = async (value: string) => {
        const user = await prisma.user.findUnique({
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

      const existingChat = await prisma.chat.findUnique({
        where: { directKey },
      });

      if (existingChat) {
        return existingChat.id;
      }
    }

    throw error;
  }
};

export const sendMessage = async ({
  chatId,
  senderId,
  text,
}: SendMessageInput) => {
  // 1. Check whether chat exists in PostgreSQL
  const chat = await prisma.chat.findUnique({
    where: {
      id: chatId,
    },
  });

  if (!chat) {
    throw new Error("CHAT_NOT_FOUND");
  }

  // 2. Check whether sender belongs to this chat
  const membership = await prisma.chatMember.findUnique({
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
  const messageRef = firestore
    .collection("chats")
    .doc(chatId)
    .collection("messages")
    .doc();

  const createdAt = Timestamp.now();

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

export const getChatMessages = async (
  chatId: string,
  // userId: string,
  limit: number,
) => {
  // Check whether chat exists
  const chat = await prisma.chat.findUnique({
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
  const snapshot = await firestore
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

export const markMessageRead = async (
  chatId: string,
  messageId: string,
  userId: string,
) => {
  // 1. Check whether chat exists in PostgreSQL
  const chat = await prisma.chat.findUnique({
    where: {
      id: chatId,
    },
  });

  if (!chat) {
    throw new Error("CHAT_NOT_FOUND");
  }

  // 2. Check whether user belongs to this chat
  const membership = await prisma.chatMember.findUnique({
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
  const messageRef = firestore
    .collection("chats")
    .doc(chatId)
    .collection("messages")
    .doc(messageId);

  const messageSnapshot = await messageRef.get();

  if (!messageSnapshot.exists) {
    throw new Error("MESSAGE_NOT_FOUND");
  }

  // 4. Create or update read receipt
  const readAt = Timestamp.now();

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

export const updateLastSeenMessage = async (
  chatId: string,
  userId: string,
  messageId: string,
) => {
  // 1. Check whether chat exists in PostgreSQL
  const chat = await prisma.chat.findUnique({
    where: {
      id: chatId,
    },
  });

  if (!chat) {
    throw new Error("CHAT_NOT_FOUND");
  }

  // 2. Check whether user belongs to this chat
  const membership = await prisma.chatMember.findUnique({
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
  const messageRef = firestore
    .collection("chats")
    .doc(chatId)
    .collection("messages")
    .doc(messageId);

  const messageSnapshot = await messageRef.get();

  if (!messageSnapshot.exists) {
    throw new Error("MESSAGE_NOT_FOUND");
  }

  // 4. Update last seen information
  const updatedAt = Timestamp.now();

  await firestore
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

export const getUserChats = async (userId: string) => {
  // 1. Check whether user exists
  const user = await prisma.user.findUnique({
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
  const chats = await prisma.chat.findMany({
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
