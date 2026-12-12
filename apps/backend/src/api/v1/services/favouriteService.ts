import { clerkClient } from "@clerk/express";
import { favouriteRepository } from "../repositories/favouriteRespository";
import type { FavouriteParts } from "../../../../../../shared/types/FavoriteParts";

/**
 * Favourite Service
 *
 * Handles business logic for authenticated user favourites.
 */
export const favouriteService = {

    // Get all favourite parts for a user.
    async getAllFavourites(
        userId: string
    ): Promise<FavouriteParts[]> {

        const favourites =
            await favouriteRepository.getFavourites(userId);

        return favourites.map((favourite) => ({
            ...favourite,
            id: String(favourite.listingId)
        }));
    },

    // Get a specific favourite part for a user.
    async getFavouriteByID(
        userId: string,
        listingId: number
    ): Promise<FavouriteParts | null> {

        const favourite =
            await favouriteRepository.getByIdFavorite(
                userId,
                listingId
            );

        return favourite
            ? {
                ...favourite,
                id: String(favourite.listingId)
            }
            : null;
    },

    // Add a favourite part for an authenticated user.
    async addFavourite(
        userId: string,
        listingId: number
    ): Promise<FavouriteParts> {

        // Verify that the selected listing exists.
        const listing =
            await favouriteRepository.getListingById(listingId);

        if (!listing) {
            throw new Error("Listing not found.");
        }

        // Check if the authenticated user exists in PostgreSQL.
        const existingUser =
            await favouriteRepository.getUserById(userId);

        // Synchronize the Clerk user if missing.
        if (!existingUser) {

            const clerkUser =
                await clerkClient.users.getUser(userId);

            const userName =
                clerkUser.username ||
                [clerkUser.firstName, clerkUser.lastName]
                    .filter(Boolean)
                    .join(" ") ||
                "AutoParts-X User";

            await favouriteRepository.ensureUserExists(
                userId,
                userName
            );
        }

        // Save the favourite in PostgreSQL.
        const favourite =
            await favouriteRepository.addFavourite(
                userId,
                listingId
            );

        return {
            ...favourite,
            id: String(favourite.listingId)
        };
    },

    // Remove a favourite part for a user.
    async removeFavourite(
        userId: string,
        listingId: number
    ): Promise<boolean> {

        const result =
            await favouriteRepository.removeFavourite(
                userId,
                listingId
            );

        return result.count > 0;
    },

};