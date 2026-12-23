import { Router } from "express";

import {
  editMessageController,
  deleteMessageController,
} from "../controllers/messageManagement.controller";

const router = Router();

router.put("/:chatId/message/:messageId/edit", editMessageController);

router.delete("/:chatId/message/:messageId/delete", deleteMessageController);

export default router;
