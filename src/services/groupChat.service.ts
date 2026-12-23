import { prisma } from "../config/prisma";

interface CreateGroupInput {
  name: string;
  createdBy: string;
  memberIds: string[];
}

export const createGroupChat = async ({
  name,
  createdBy,
  memberIds,
}: CreateGroupInput) => {
  const uniqueMemberIds = [...new Set([createdBy, ...memberIds])];

  return prisma.$transaction(async (tx) => {
    const users = await tx.user.findMany({
      where: {
        id: {
          in: uniqueMemberIds,
        },
      },
      select: {
        id: true,
      },
    });

    if (users.length !== uniqueMemberIds.length) {
      throw new Error("USER_NOT_FOUND");
    }

    const group = await tx.chat.create({
      data: {
        name: name.trim(),
        type: "GROUP",
        createdById: createdBy,
        directKey: null,
        members: {
          create: uniqueMemberIds.map((userId) => ({
            userId,
          })),
        },
      },
      include: {
        members: {
          select: {
            userId: true,
          },
        },
      },
    });

    return {
      chatId: group.id,
      name: group.name,
      type: group.type,
      createdBy: group.createdById,
      members: group.members.map((member) => member.userId),
    };
  });
};

export const addGroupMembers = async (
  chatId: string,
  requesterId: string,
  memberIds: string[],
) => {
  return prisma.$transaction(async (tx) => {
    const chat = await tx.chat.findUnique({
      where: { id: chatId },
    });

    if (!chat) throw new Error("CHAT_NOT_FOUND");

    if (chat.type !== "GROUP") {
      throw new Error("NOT_A_GROUP");
    }

    if (chat.createdById !== requesterId) {
      throw new Error("ONLY_ADMIN_ALLOWED");
    }

    const uniqueIds = [...new Set(memberIds)];

    const users = await tx.user.findMany({
      where: {
        id: { in: uniqueIds },
      },
      select: { id: true },
    });

    if (users.length !== uniqueIds.length) {
      throw new Error("USER_NOT_FOUND");
    }

    const existing = await tx.chatMember.findMany({
      where: {
        chatId,
        userId: { in: uniqueIds },
      },
      select: { userId: true },
    });

    const existingIds = new Set(existing.map((member) => member.userId));

    const newIds = uniqueIds.filter((id) => !existingIds.has(id));

    if (newIds.length > 0) {
      await tx.chatMember.createMany({
        data: newIds.map((userId) => ({
          chatId,
          userId,
        })),
      });
    }

    return {
      chatId,
      addedMembers: newIds,
    };
  });
};

export const removeGroupMember = async (
  chatId: string,
  requesterId: string,
  userId: string,
) => {
  return prisma.$transaction(async (tx) => {
    const chat = await tx.chat.findUnique({
      where: { id: chatId },
    });

    if (!chat) throw new Error("CHAT_NOT_FOUND");

    if (chat.type !== "GROUP") {
      throw new Error("NOT_A_GROUP");
    }

    if (chat.createdById !== requesterId) {
      throw new Error("ONLY_ADMIN_ALLOWED");
    }

    if (userId === chat.createdById) {
      throw new Error("CANNOT_REMOVE_GROUP_CREATOR");
    }

    const membership = await tx.chatMember.findUnique({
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

    await tx.chatMember.delete({
      where: {
        chatId_userId: {
          chatId,
          userId,
        },
      },
    });

    return {
      chatId,
      removedUserId: userId,
    };
  });
};

export const getGroupMembers = async (chatId: string) => {
  const chat = await prisma.chat.findUnique({
    where: { id: chatId },
    include: {
      members: {
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      },
    },
  });

  if (!chat) throw new Error("CHAT_NOT_FOUND");

  if (chat.type !== "GROUP") {
    throw new Error("NOT_A_GROUP");
  }

  return {
    chatId: chat.id,
    name: chat.name,
    members: chat.members.map((member) => member.user),
  };
};
