export interface SendMessageInput {
    chatId: string;
    senderId: string;
    text: string;
}
export interface ChatMessage {
    messageId: string;
    chatId: string;
    senderId: string;
    text: string;
    createdAt: string;
}
