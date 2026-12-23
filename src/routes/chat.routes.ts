import { Router } from "express";
import {
  createChat,
  getChatMessagesController,
  getUserChatsController,
  markMessageReadController,
  sendMessageController,
  updateLastSeenController,
} from "../controllers/chat.controller";

const router = Router();

router.post("/create", createChat);

router.post("/:chatId/message/send", sendMessageController);

router.get("/:chatId/messages", getChatMessagesController);

router.post("/:chatId/message/:messageId/read", markMessageReadController);

router.post("/:chatId/lastseen", updateLastSeenController);

router.get("/:userId/chats", getUserChatsController);

export default router;
