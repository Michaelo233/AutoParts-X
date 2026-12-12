import type { FavouriteParts } from "../../../../shared/types/FavoriteParts";

const baseURL = import.meta.env.VITE_API_BASE_URL;
const API_URL = `${baseURL}/api/v1/favourites`;

export const favouriteRepository = {

    // GET - Retrieve all favourites for the authenticated user
    async getAllFavourites(
        token: string
    ): Promise<FavouriteParts[]> {

        const response = await fetch(API_URL, {
            method: "GET",
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error(
                `Failed to retrieve favourites: ${response.status}`
            );
        }

        return await response.json();
    },

    // GET - Retrieve a specific favourite
    async getById(
        token: string,
        listingId: number
    ): Promise<FavouriteParts | null> {

        const response = await fetch(
            `${API_URL}/${listingId}`,
            {
                method: "GET",
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        if (response.status === 404) {
            return null;
        }

        if (!response.ok) {
            throw new Error(
                `Failed to retrieve favourite: ${response.status}`
            );
        }

        return await response.json();
    },

    // POST - Add a product to favourites
    async addFavourite(
        token: string,
        listingId: number
    ): Promise<FavouriteParts> {

        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({ listingId })
        });

        if (!response.ok) {
            const message = await response.text();

            throw new Error(
                `Failed to add favourite: ${response.status} - ${message}`
            );
        }

        return await response.json();
    },

    // DELETE - Remove a product from favourites
    async removeFavourite(
        token: string,
        listingId: number
    ): Promise<void> {

        const response = await fetch(
            `${API_URL}/${listingId}`,
            {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        if (!response.ok) {
            throw new Error(
                `Failed to remove favourite: ${response.status}`
            );
        }
    }
};