"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const user_controller_1 = require("../controllers/user.controller");
const router = (0, express_1.Router)();
router.post("/create", user_controller_1.createUserController);
router.get("/:userId/chats", user_controller_1.getUserChatsController);
exports.default = router;
//# sourceMappingURL=user.routes.js.map