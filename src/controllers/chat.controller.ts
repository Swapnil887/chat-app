import { Request, Response } from "express";
import {
  createOrGetChat,
  getChatMessages,
  getUserChats,
  markMessageRead,
  updateLastSeenMessage,
} from "../services/chat.service";
import { sendMessage } from "../services/chat.service";

interface SendMessageParams {
  chatId: string;
}

interface SendMessageBody {
  senderId: string;
  text: string;
}

interface GetMessagesParams {
  chatId: string;
}

interface GetMessagesQuery {
  limit?: string;
  userId?: string;
}

interface MarkMessageReadParams {
  chatId: string;
  messageId: string;
}

interface MarkMessageReadBody {
  userId: string;
}

interface UpdateLastSeenParams {
  chatId: string;
}

interface UpdateLastSeenBody {
  userId: string;
  messageId: string;
}

interface GetUserChatsParams {
  userId: string;
}

export const createChat = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { userAId, userBId } = req.body;
    if (!userAId || !userBId) {
      res.status(400).json({
        success: false,
        message: "userAId and userBId are required",
      });
      return;
    }

    const chatId = await createOrGetChat({
      userAId,
      userBId,
    });

    res.status(200).json({
      success: true,
      message: "Chat created or retrieved successfully",
      data: { chatId },
    });
  } catch (error) {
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

export const sendMessageController = async (
  req: Request<SendMessageParams, {}, SendMessageBody>,
  res: Response,
): Promise<void> => {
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

    const message = await sendMessage({
      chatId,
      senderId,
      text: text.trim(),
    });

    res.status(201).json({
      success: true,
      message: "Message sent successfully",
      data: message,
    });
  } catch (error) {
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

export const getChatMessagesController = async (
  req: Request<GetMessagesParams, {}, {}, GetMessagesQuery>,
  res: Response,
): Promise<void> => {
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

    const result = await getChatMessages(chatId, limit);

    res.status(200).json({
      success: true,
      message: "Messages fetched successfully",
      data: result,
    });
  } catch (error) {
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

export const markMessageReadController = async (
  req: Request<MarkMessageReadParams, {}, MarkMessageReadBody>,
  res: Response,
): Promise<void> => {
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

    const result = await markMessageRead(chatId, messageId, userId);

    res.status(200).json({
      success: true,
      message: "Message marked as read successfully",
      data: result,
    });
  } catch (error) {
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

export const updateLastSeenController = async (
  req: Request<UpdateLastSeenParams, {}, UpdateLastSeenBody>,
  res: Response,
): Promise<void> => {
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

    const result = await updateLastSeenMessage(chatId, userId, messageId);

    res.status(200).json({
      success: true,
      message: "Last seen message updated successfully",
      data: result,
    });
  } catch (error) {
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

export const getUserChatsController = async (
  req: Request<GetUserChatsParams>,
  res: Response,
): Promise<void> => {
  try {
    const { userId } = req.params;

    if (!userId) {
      res.status(400).json({
        success: false,
        message: "userId is required",
      });
      return;
    }

    const result = await getUserChats(userId);

    res.status(200).json({
      success: true,
      message: "User chats fetched successfully",
      data: result,
    });
  } catch (error) {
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
