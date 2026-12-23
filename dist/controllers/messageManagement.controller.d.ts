import { Request, Response } from "express";
interface MessageParams {
    chatId: string;
    messageId: string;
}
interface EditMessageBody {
    senderId: string;
    text: string;
}
interface DeleteMessageBody {
    senderId: string;
}
export declare const editMessageController: (req: Request<MessageParams, {}, EditMessageBody>, res: Response) => Promise<void>;
export declare const deleteMessageController: (req: Request<MessageParams, {}, DeleteMessageBody>, res: Response) => Promise<void>;
export {};
