import { Router } from "express";

import {
  createUserController,
  getUserChatsController,
} from "../controllers/user.controller";

const router = Router();

router.post("/create", createUserController);

router.get("/:userId/chats", getUserChatsController);

export default router;
