import { prisma } from "../config/prisma";

interface CreateUserInput {
  name: string;
  email: string;
}

export const createUser = async ({ name, email }: CreateUserInput) => {
  // Check whether email already exists
  const existingUser = await prisma.user.findUnique({
    where: {
      email,
    },
  });

  if (existingUser) {
    throw new Error("EMAIL_ALREADY_EXISTS");
  }

  // Create user
  const user = await prisma.user.create({
    data: {
      name,
      email,
    },
    select: {
      id: true,
      name: true,
      email: true,
      createdAt: true,
    },
  });

  return user;
};

export const getUserChats = async (userId: string) => {
  // 1. Check whether user exists

  const isEmail = userId.includes("@");
  const user = await prisma.user.findUnique({
    where: isEmail ? { email: userId } : { id: userId },
    select: {
      id: true,
    },
  });

  if (!user) {
    throw new Error("USER_NOT_FOUND");
  }

  userId = user?.id;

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
