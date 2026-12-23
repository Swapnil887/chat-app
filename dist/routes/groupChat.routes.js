"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const groupChat_controller_1 = require("../controllers/groupChat.controller");
const router = (0, express_1.Router)();
router.post("/create", groupChat_controller_1.createGroupController);
router.post("/:chatId/members/add", groupChat_controller_1.addGroupMembersController);
router.delete("/:chatId/members/:userId/remove", groupChat_controller_1.removeGroupMemberController);
router.get("/:chatId/members", groupChat_controller_1.getGroupMembersController);
exports.default = router;
//# sourceMappingURL=groupChat.routes.js.map