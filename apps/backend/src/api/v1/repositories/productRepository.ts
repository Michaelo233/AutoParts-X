import { prisma } from "../../../lib/prisma";
import { listingToPart } from "./partMapper";
import { userPartRepository } from "./userPartRepository";
import type { Part } from "../types/UserParts";

interface ProductRepository {
  getAll(excludeUserId?: string): Promise<Part[]>;
  getById(id: string, includeNotForSale?: boolean): Promise<Part | undefined>;
  add(part: Part, userId: string): Promise<Part>;
  update(part: Part, userId: string): Promise<Part | undefined>;
  remove(id: string, userId: string): Promise<void>;
  removeOwnedProduct(listingId: number, userId: string): Promise<boolean>;
}

const toListingId = (id: string): number | undefined => {
  const parsed = Number(id);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : undefined;
};

const listingIncludes = {
  part: true,
  user: true,
  favourites: true,
} as const;

export const productRepository: ProductRepository = {
  async getAll(excludeUserId?: string): Promise<Part[]> {
    const listings = await prisma.listing.findMany({
      where: {
        isForSale: true,
        ...(excludeUserId
          ? { userId: { not: excludeUserId } }
          : {}),
      },
      include: listingIncludes,
    });
    return listings.map(listingToPart);
  },

  async getById(
    id: string,
    includeNotForSale = false
  ): Promise<Part | undefined> {
    const listingId = toListingId(id);
    if (!listingId) return undefined;

    const listing = await prisma.listing.findFirst({
      where: {
        id: listingId,
        ...(includeNotForSale ? {} : { isForSale: true }),
      },
      include: listingIncludes,
    });
    return listing ? listingToPart(listing) : undefined;
  },

  async add(part: Part, userId: string): Promise<Part> {
    return userPartRepository.addListingToUser(userId, part);
  },

  async update(part: Part, userId: string): Promise<Part | undefined> {
    const updatedPart = await userPartRepository.updatePart(part, userId);
    return updatedPart ?? undefined;
  },

  async remove(id: string, userId: string): Promise<void> {
    await userPartRepository.removePartById(userId, id);
  },

  async removeOwnedProduct(
    listingId: number,
    userId: string
  ): Promise<boolean> {

    return prisma.$transaction(async (tx) => {

      const listing = await tx.listing.findFirst({
        where: {
          id: listingId,
          userId
        }
      });

      if (!listing) {
        return false;
      }

      await tx.favourite.deleteMany({
        where: {
          listingId
        }
      });

      await tx.listing.delete({
        where: {
          id: listingId,
          userId
        }
      });

      return true;
    });
  },
};