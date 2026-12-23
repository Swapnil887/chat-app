"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const chat_controller_1 = require("../controllers/chat.controller");
const router = (0, express_1.Router)();
router.post("/create", chat_controller_1.createChat);
router.post("/:chatId/message/send", chat_controller_1.sendMessageController);
router.get("/:chatId/messages", chat_controller_1.getChatMessagesController);
router.post("/:chatId/message/:messageId/read", chat_controller_1.markMessageReadController);
router.post("/:chatId/lastseen", chat_controller_1.updateLastSeenController);
router.get("/:userId/chats", chat_controller_1.getUserChatsController);
exports.default = router;
//# sourceMappingURL=chat.routes.js.map