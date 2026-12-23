import { prisma } from "../config/prisma";
import { firestore, Timestamp } from "../config/firebase";

interface EditMessageInput {
  chatId: string;
  messageId: string;
  senderId: string;
  text: string;
}

interface DeleteMessageInput {
  chatId: string;
  messageId: string;
  senderId: string;
}

export const editMessage = async ({
  chatId,
  messageId,
  senderId,
  text,
}: EditMessageInput) => {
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

  const messageRef = firestore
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

  const updatedAt = Timestamp.now();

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

export const deleteMessage = async ({
  chatId,
  messageId,
  senderId,
}: DeleteMessageInput) => {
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

  const messageRef = firestore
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

  const deletedAt = Timestamp.now();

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
