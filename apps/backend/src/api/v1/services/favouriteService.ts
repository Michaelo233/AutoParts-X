import { favouriteRepository } from "../repositories/favouriteRespository";
import type { FavouriteParts, CreateFavouriteParts } from "../../../../../../shared/types/FavoriteParts";
import { prisma } from "src/lib/prisma";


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
    async getFavouriteByID(
        userId: string,
        listingId: number
    ): Promise<FavouriteParts | null> {

        const favourite = await favouriteRepository.getByIdFavorite(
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
    // Add a favourite part for a user

    async addFavourite(userId: string, listingId: number) {

        return prisma.favourite.upsert({
            where: {
                userId_listingId: {
                    userId,
                    listingId
                }
            },
            update: {},
            create: {
                userId,
                listingId
            }
        });
    },
    async removeFavourite(
        userId: string,
        listingId: number
    ): Promise<boolean> {

        const result = await prisma.favourite.deleteMany({
            where: {
                userId,
                listingId
            }
        });

        return result.count > 0;
    },

};

