interface CreateGroupInput {
    name: string;
    createdBy: string;
    memberIds: string[];
}
export declare const createGroupChat: ({ name, createdBy, memberIds, }: CreateGroupInput) => Promise<{
    chatId: string;
    name: string | null;
    type: string;
    createdBy: string | null;
    members: string[];
}>;
export declare const addGroupMembers: (chatId: string, requesterId: string, memberIds: string[]) => Promise<{
    chatId: string;
    addedMembers: string[];
}>;
export declare const removeGroupMember: (chatId: string, requesterId: string, userId: string) => Promise<{
    chatId: string;
    removedUserId: string;
}>;
export declare const getGroupMembers: (chatId: string) => Promise<{
    chatId: string;
    name: string | null;
    members: {
        email: string;
        id: string;
        name: string;
    }[];
}>;
export {};
