"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const messageManagement_controller_1 = require("../controllers/messageManagement.controller");
const router = (0, express_1.Router)();
router.put("/:chatId/message/:messageId/edit", messageManagement_controller_1.editMessageController);
router.delete("/:chatId/message/:messageId/delete", messageManagement_controller_1.deleteMessageController);
exports.default = router;
//# sourceMappingURL=messageManagement.routes.js.map