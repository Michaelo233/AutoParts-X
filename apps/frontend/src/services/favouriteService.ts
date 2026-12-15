import { favouriteRepository } from "../repositories/favouriteRepository";
import type { FavouriteParts } from "../../../../shared/types/FavoriteParts";

export const favouriteService = {

    // Retrieve the authenticated user's favourites
    async getAllFavourites(
        token: string
    ): Promise<FavouriteParts[]> {

        return await favouriteRepository.getAllFavourites(token);
    },

    // Retrieve a specific favourite
    async getById(
        token: string,
        listingId: number
    ): Promise<FavouriteParts | null> {

        return await favouriteRepository.getById(
            token,
            listingId
        );
    },

    // Add a product to favourites
    async addFavourite(
        token: string,
        listingId: number
    ): Promise<FavouriteParts> {

        return await favouriteRepository.addFavourite(
            token,
            listingId
        );
    },

    // Remove a product from favourites
    async removeFavourite(
        token: string,
        listingId: number
    ): Promise<void> {

        await favouriteRepository.removeFavourite(
            token,
            listingId
        );
    }
};