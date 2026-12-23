import { Request, Response } from "express";
interface SendMessageParams {
    chatId: string;
}
interface SendMessageBody {
    senderId: string;
    text: string;
}
interface GetMessagesParams {
    chatId: string;
}
interface GetMessagesQuery {
    limit?: string;
    userId?: string;
}
interface MarkMessageReadParams {
    chatId: string;
    messageId: string;
}
interface MarkMessageReadBody {
    userId: string;
}
interface UpdateLastSeenParams {
    chatId: string;
}
interface UpdateLastSeenBody {
    userId: string;
    messageId: string;
}
interface GetUserChatsParams {
    userId: string;
}
export declare const createChat: (req: Request, res: Response) => Promise<void>;
export declare const sendMessageController: (req: Request<SendMessageParams, {}, SendMessageBody>, res: Response) => Promise<void>;
export declare const getChatMessagesController: (req: Request<GetMessagesParams, {}, {}, GetMessagesQuery>, res: Response) => Promise<void>;
export declare const markMessageReadController: (req: Request<MarkMessageReadParams, {}, MarkMessageReadBody>, res: Response) => Promise<void>;
export declare const updateLastSeenController: (req: Request<UpdateLastSeenParams, {}, UpdateLastSeenBody>, res: Response) => Promise<void>;
export declare const getUserChatsController: (req: Request<GetUserChatsParams>, res: Response) => Promise<void>;
export {};
