import { SendMessageInput } from "../types/chat.types";
interface CreateChatInput {
    userAId: string;
    userBId: string;
}
export declare const createOrGetChat: ({ userAId, userBId, }: CreateChatInput) => Promise<string>;
export declare const sendMessage: ({ chatId, senderId, text, }: SendMessageInput) => Promise<{
    messageId: string;
    chatId: string;
    senderId: string;
    text: string;
    createdAt: string;
}>;
export declare const getChatMessages: (chatId: string, userId: string, limit: number) => Promise<{
    messages: {
        messageId: string;
        senderId: any;
        text: any;
        createdAt: any;
    }[];
    count: number;
}>;
export declare const markMessageRead: (chatId: string, messageId: string, userId: string) => Promise<{
    chatId: string;
    messageId: string;
    userId: string;
    readAt: string;
}>;
export declare const updateLastSeenMessage: (chatId: string, userId: string, messageId: string) => Promise<{
    chatId: string;
    userId: string;
    messageId: string;
    lastSeen: {
        messageId: string;
        updatedAt: string;
    };
    updatedAt: string;
}>;
export declare const getUserChats: (userId: string) => Promise<{
    chats: {
        chatId: string;
        members: string[];
    }[];
    count: number;
}>;
export {};
