import { prisma } from "../../../lib/prisma";

/**
 * Favourite Parts Repository
 */
export const favouriteRepository = {
    // Get all favourite parts for a user
    getFavourites: async (userId: string) => {
        return prisma.favourite.findMany({
            where: {
                userId
            },
            include: {
                listing: true
            }
        });
    },
    getByIdFavorite: async (userId: string, listingId: number) => {
        return await prisma.favourite.findUnique({
            where: {
                userId_listingId: {
                    userId,
                    listingId
                }
            }
        });
    },

    // Add a favourite part for a user
    addFavourite: async (userId: string, listingId: number) => {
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
            },
            include: {
                listing: true
            }
        });
    },
    // Remove a favourite part for a user
    removeFavourite: async (userId: string, listingId: number) => {
        return prisma.favourite.delete({
            where: {
                userId_listingId: {
                    userId,
                    listingId
                }
            }
        });
    },
}
