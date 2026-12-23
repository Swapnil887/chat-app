import { Request, Response } from "express";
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
export declare const createGroupController: (req: Request<{}, {}, CreateGroupBody>, res: Response) => Promise<void>;
export declare const addGroupMembersController: (req: Request<AddMembersParams, {}, AddMembersBody>, res: Response) => Promise<void>;
export declare const removeGroupMemberController: (req: Request<RemoveMemberParams, {}, RemoveMemberBody>, res: Response) => Promise<void>;
export declare const getGroupMembersController: (req: Request<GetMembersParams>, res: Response) => Promise<void>;
export {};
