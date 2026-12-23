import { Request, Response } from "express";
import { createUser, getUserChats } from "../services/user.service";
interface CreateUserBody {
  name: string;
  email: string;
}
interface GetUserChatsParams {
  userId: string;
}

export const createUserController = async (
  req: Request<{}, {}, CreateUserBody>,
  res: Response,
): Promise<void> => {
  try {
    const { name, email } = req.body;

    if (!name || !email) {
      res.status(400).json({
        success: false,
        message: "Name and email are required",
      });
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await createUser({
      name: name.trim(),
      email: normalizedEmail,
    });

    res.status(201).json({
      success: true,
      message: "User created successfully",
      data: user,
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "EMAIL_ALREADY_EXISTS") {
        res.status(409).json({
          success: false,
          message: "Email already exists",
        });
        return;
      }
    }

    console.error("Create user error:", error);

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
