import { myPartsRepository } from "../repositories/myPartsRepository";

import type {
    User,
    Part,
    NewPart
} from "../types/UserParts";

export const MyPartsService = {

    getUser(userId: string): Promise<User | undefined> {
        return myPartsRepository.getUserById(userId);
    },

    getUserParts(userId: string): Promise<Part[]> {
        return myPartsRepository.getPartsByUserId(userId);
    },

    async addPart(
        userId: string,
        newPart: NewPart
    ): Promise<Part> {

        return myPartsRepository.createPart(
            userId,
            newPart
        );
    },

    removePart(
        parts: Part[],
        id: string
    ): Part[] {

        return parts.filter(part => part.id !== id);
    },
};