interface CreateUserInput {
    name: string;
    email: string;
}
export declare const createUser: ({ name, email }: CreateUserInput) => Promise<{
    createdAt: Date;
    email: string;
    id: string;
    name: string;
}>;
export declare const getUserChats: (userId: string) => Promise<{
    chats: {
        chatId: string;
        members: string[];
    }[];
    count: number;
}>;
export {};
