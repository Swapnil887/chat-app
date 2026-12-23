import { Router } from "express";

import {
  createGroupController,
  addGroupMembersController,
  removeGroupMemberController,
  getGroupMembersController,
} from "../controllers/groupChat.controller";

const router = Router();

router.post("/create", createGroupController);

router.post("/:chatId/members/add", addGroupMembersController);

router.delete("/:chatId/members/:userId/remove", removeGroupMemberController);

router.get("/:chatId/members", getGroupMembersController);

export default router;
