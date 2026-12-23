import { Request, Response } from "express";
interface CreateUserBody {
    name: string;
    email: string;
}
interface GetUserChatsParams {
    userId: string;
}
export declare const createUserController: (req: Request<{}, {}, CreateUserBody>, res: Response) => Promise<void>;
export declare const getUserChatsController: (req: Request<GetUserChatsParams>, res: Response) => Promise<void>;
export {};
