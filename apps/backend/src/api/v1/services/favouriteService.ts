import { favouriteRepository } from "../repositories/favouriteRespository";
import type { FavouriteParts, CreateFavouriteParts } from "../../../../../../shared/types/FavoriteParts";


export const favouriteService = {
    // Get all favourite parts for a user
    async getAllFavourites(userId: string): Promise<FavouriteParts[]> {
        const favourites = await favouriteRepository.getFavourites(userId);
        return favourites.map((favourite) => ({
            ...favourite,
            id: String(favourite.listingId),
        }));
    },
    //Get by ID a favourite part for a user
    async getFavouriteByID(userId: string, listingId: number): Promise<FavouriteParts | null> {
        const favourites = await favouriteRepository.getFavourites(userId);
        const favourite = favourites.find((favourite) => favourite.listingId === listingId);
        return favourite ? { ...favourite, id: String(favourite.listingId) } : null;
    },
    // Add a favourite part for a user
    async removeFavourite(userId: string, listingId: number):
        Promise<boolean> {
        return Boolean(await favouriteRepository.removeFavourite(userId, listingId));
    },

};

