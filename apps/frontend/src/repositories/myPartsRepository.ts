import type { Part, User, NewPart } from '../../../../shared/types/UserParts';

const baseURL = import.meta.env.VITE_API_BASE_URL ?? "";
const endpoint = `${baseURL}/api/parts`;

async function readJSON<T>(response: Response): Promise<T> {
    if (!response.ok) {
        const message = await response.text();
        throw new Error(message || `API error: ${response.status}`);
    }
    return (await response.json()) as T;
}

export const myPartsRepository = {
    async getAllUsers(): Promise<User[]> {
        const response = await fetch(`${endpoint}/users`);
        return readJSON<User[]>(response);
    },

    async getUserById(userId: string): Promise<User | undefined> {
        const response = await fetch(
            `${endpoint}/users/${encodeURIComponent(userId)}`
        );

        if (response.status === 404) {
            return undefined;
        }

        return readJSON<User | undefined>(response);
    },

    async getPartsByUserId(userId: string): Promise<Part[]> {
        const response = await fetch(
            `${endpoint}/users/${encodeURIComponent(userId)}/parts`
        );
        return readJSON<Part[]>(response);
    },

    async getAllParts(): Promise<Part[]> {
        const response = await fetch(`${endpoint}`);
        return readJSON<Part[]>(response);
    },

    // POST - Create a new product
    async createPart(
        userId: string,
        newPart: NewPart
    ): Promise<Part> {

        const user = await myPartsRepository.getUserById(userId);

        if (!user) {
            throw new Error("User not found.");
        }

        const response = await fetch(
            `${baseURL}/api/addPart/users/${encodeURIComponent(user.userName)}/listings`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    ...newPart,
                    userName: user.userName,
                    partId: "NEW",
                    isFavorite: false
                })
            }
        );

        return readJSON<Part>(response);
    }
};

