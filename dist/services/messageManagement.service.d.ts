interface EditMessageInput {
    chatId: string;
    messageId: string;
    senderId: string;
    text: string;
}
interface DeleteMessageInput {
    chatId: string;
    messageId: string;
    senderId: string;
}
export declare const editMessage: ({ chatId, messageId, senderId, text, }: EditMessageInput) => Promise<{
    chatId: string;
    messageId: string;
    text: string;
    isEdited: boolean;
    updatedAt: string;
}>;
export declare const deleteMessage: ({ chatId, messageId, senderId, }: DeleteMessageInput) => Promise<{
    chatId: string;
    messageId: string;
    isDeleted: boolean;
    deletedAt: string;
}>;
export {};
