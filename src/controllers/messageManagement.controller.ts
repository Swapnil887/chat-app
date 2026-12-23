import { Request, Response } from "express";

import {
  editMessage,
  deleteMessage,
} from "../services/messageManagement.service";

interface MessageParams {
  chatId: string;
  messageId: string;
}

interface EditMessageBody {
  senderId: string;
  text: string;
}

interface DeleteMessageBody {
  senderId: string;
}

const handleMessageError = (error: unknown, res: Response): void => {
  if (error instanceof Error) {
    const errors: Record<string, { status: number; message: string }> = {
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

export const editMessageController = async (
  req: Request<MessageParams, {}, EditMessageBody>,
  res: Response,
): Promise<void> => {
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

    const result = await editMessage({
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
  } catch (error) {
    handleMessageError(error, res);
  }
};

export const deleteMessageController = async (
  req: Request<MessageParams, {}, DeleteMessageBody>,
  res: Response,
): Promise<void> => {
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

    const result = await deleteMessage({
      chatId,
      messageId,
      senderId,
    });

    res.status(200).json({
      success: true,
      message: "Message deleted successfully",
      data: result,
    });
  } catch (error) {
    handleMessageError(error, res);
  }
};
