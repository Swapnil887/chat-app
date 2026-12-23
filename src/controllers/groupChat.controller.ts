import { Request, Response } from "express";

import {
  createGroupChat,
  addGroupMembers,
  removeGroupMember,
  getGroupMembers,
} from "../services/groupChat.service";

interface CreateGroupBody {
  name: string;
  createdBy: string;
  memberIds: string[];
}

interface AddMembersParams {
  chatId: string;
}

interface AddMembersBody {
  requesterId: string;
  memberIds: string[];
}

interface RemoveMemberParams {
  chatId: string;
  userId: string;
}

interface RemoveMemberBody {
  requesterId: string;
}

interface GetMembersParams {
  chatId: string;
}

const handleError = (error: unknown, res: Response, context: string): void => {
  if (error instanceof Error) {
    const errors: Record<string, { status: number; message: string }> = {
      USER_NOT_FOUND: { status: 404, message: "User not found" },
      CHAT_NOT_FOUND: { status: 404, message: "Chat not found" },
      NOT_A_GROUP: { status: 400, message: "This is not a group chat" },
      ONLY_ADMIN_ALLOWED: {
        status: 403,
        message: "Only group creator can manage members",
      },
      USER_NOT_MEMBER: { status: 404, message: "User is not a group member" },
      CANNOT_REMOVE_GROUP_CREATOR: {
        status: 400,
        message: "Group creator cannot be removed",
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

  console.error(context, error);

  res.status(500).json({
    success: false,
    message: "Internal server error",
  });
};

export const createGroupController = async (
  req: Request<{}, {}, CreateGroupBody>,
  res: Response,
): Promise<void> => {
  try {
    const { name, createdBy, memberIds } = req.body;

    if (!name?.trim() || !createdBy || !Array.isArray(memberIds)) {
      res.status(400).json({
        success: false,
        message: "name, createdBy and memberIds are required",
      });
      return;
    }

    const result = await createGroupChat({
      name,
      createdBy,
      memberIds,
    });

    res.status(201).json({
      success: true,
      message: "Group created successfully",
      data: result,
    });
  } catch (error) {
    handleError(error, res, "Create group error");
  }
};

export const addGroupMembersController = async (
  req: Request<AddMembersParams, {}, AddMembersBody>,
  res: Response,
): Promise<void> => {
  try {
    const { chatId } = req.params;
    const { requesterId, memberIds } = req.body;

    if (!requesterId || !Array.isArray(memberIds) || memberIds.length === 0) {
      res.status(400).json({
        success: false,
        message: "requesterId and memberIds are required",
      });
      return;
    }

    const result = await addGroupMembers(chatId, requesterId, memberIds);

    res.status(200).json({
      success: true,
      message: "Members added successfully",
      data: result,
    });
  } catch (error) {
    handleError(error, res, "Add members error");
  }
};

export const removeGroupMemberController = async (
  req: Request<RemoveMemberParams, {}, RemoveMemberBody>,
  res: Response,
): Promise<void> => {
  try {
    const { chatId, userId } = req.params;
    const { requesterId } = req.body;

    if (!requesterId) {
      res.status(400).json({
        success: false,
        message: "requesterId is required",
      });
      return;
    }

    const result = await removeGroupMember(chatId, requesterId, userId);

    res.status(200).json({
      success: true,
      message: "Member removed successfully",
      data: result,
    });
  } catch (error) {
    handleError(error, res, "Remove member error");
  }
};

export const getGroupMembersController = async (
  req: Request<GetMembersParams>,
  res: Response,
): Promise<void> => {
  try {
    const { chatId } = req.params;

    const result = await getGroupMembers(chatId);

    res.status(200).json({
      success: true,
      message: "Group members fetched successfully",
      data: result,
    });
  } catch (error) {
    handleError(error, res, "Get group members error");
  }
};
