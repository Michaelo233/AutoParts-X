import { prisma } from "../../../lib/prisma";

/**
 * Favourite Parts Repository
 *
 * Responsible for database operations.
 */
export const favouriteRepository = {

    // Get all favourite parts for a user.
    async getFavourites(userId: string) {
        return prisma.favourite.findMany({
            where: {
                userId
            },
            include: {
                listing: true
            }
        });
    },

    // Get a specific favourite.
    async getByIdFavorite(
        userId: string,
        listingId: number
    ) {
        return prisma.favourite.findUnique({
            where: {
                userId_listingId: {
                    userId,
                    listingId
                }
            }
        });
    },

    // Check if the user exists in PostgreSQL.
    async getUserById(userId: string) {
        return prisma.user.findUnique({
            where: {
                userId
            }
        });
    },

    // Synchronize the Clerk user with PostgreSQL.
    async ensureUserExists(
        userId: string,
        userName: string
    ) {
        return prisma.user.upsert({
            where: {
                userId
            },
            update: {},
            create: {
                userId,
                userName
            }
        });
    },

    // Check if the listing exists.
    async getListingById(listingId: number) {
        return prisma.listing.findUnique({
            where: {
                id: listingId
            }
        });
    },

    // Save a favourite without creating duplicates.
    async addFavourite(
        userId: string,
        listingId: number
    ) {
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
    ) {
        return prisma.favourite.deleteMany({
            where: {
                userId,
                listingId
            }
        });
    },
};