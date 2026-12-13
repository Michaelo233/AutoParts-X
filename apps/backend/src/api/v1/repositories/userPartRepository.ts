import { randomUUID } from "node:crypto";
import { prisma } from "../../../lib/prisma";
import { listingToPart } from "./partMapper";
import type { Part, User } from "../types/UserParts";

// Data required to create a new part listing for a user. 
export type CreateOwnedPart = Pick<
  Part,
  "partName" |
  "categoryId" |
  "partDescription" |
  "partPrice" |
  "partImage"
>;

const listingIncludes = {
  part: true,
  user: true,
  favourites: true,
} as const;

const userIncludes = {
  listings: { include: listingIncludes },
} as const;

const toUser = (user: {
  userId: string;
  userName: string;
  listings: Parameters<typeof listingToPart>[0][];
}): User => ({
  userId: user.userId,
  userName: user.userName,
  partsOwned: user.listings.map(listingToPart),
});

const toIntegerId = (id: string): number | undefined => {
  const parsed = Number(id);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : undefined;
};

const authError = (
  statusCode: number,
  code: string,
  message: string
): Error & { statusCode: number; code: string } =>
  Object.assign(new Error(message), { statusCode, code });

const createListingForUser = async (
  userId: string,
  part: Part
): Promise<Part> => {
  const requestedPartId = toIntegerId(part.partId);

  const listing = await prisma.$transaction(async (transaction) => {
    const catalogPart = requestedPartId
      ? await transaction.part.findUnique({ where: { partId: requestedPartId } })
      : null;
    const savedPart =
      catalogPart ??
      (await transaction.part.create({
        data: {
          partName: part.partName.trim(),
          categoryId: part.categoryId,
        },
      }));

    return transaction.listing.create({
      data: {
        userId,
        partId: savedPart.partId,
        description: part.partDescription ?? part.description ?? "",
        price: part.partPrice ?? part.price ?? 0,
        partImage: part.partImage,
        isForSale: part.isForSale ?? true,
        ...(part.isFavorite
          ? {
            favourites: {
              create: { userId },
            },
          }
          : {}),
      },
      include: listingIncludes,
    });
  });

  return listingToPart(listing);
};

const getUserById = async (userId: string) =>
  prisma.user.findUnique({
    where: { userId },
    include: userIncludes,
  });

export const userPartRepository = {
  async getUsers(): Promise<User[]> {
    const users = await prisma.user.findMany({
      where: { listings: { some: { isForSale: true } } },
      include: {
        listings: {
          where: { isForSale: true },
          include: listingIncludes,
        },
      },
    });

    return users.map(toUser);
  },

  async getUserByClerkId(clerkUserId: string): Promise<User | null> {
    const user = await prisma.user.findUnique({
      where: { clerkUserId },
      include: userIncludes,
    });

    return user ? toUser(user) : null;
  },

  async linkOrCreateClerkUser(
    clerkUserId: string,
    userName: string
  ): Promise<User> {
    const normalizedName = userName.trim();
    if (!normalizedName) {
      throw authError(
        400,
        "CLERK_PROFILE_NAME_REQUIRED",
        "Add a name or username to your Clerk profile."
      );
    }

    const alreadyLinked = await userPartRepository.getUserByClerkId(clerkUserId);
    if (alreadyLinked) return alreadyLinked;

    const matchingUsers = await prisma.user.findMany({
      where: {
        userName: { equals: normalizedName, mode: "insensitive" },
      },
      include: userIncludes,
      take: 2,
    });

    if (matchingUsers.length > 1) {
      throw authError(
        409,
        "AMBIGUOUS_LEGACY_USER",
        "More than one existing profile has this name. Contact support to link your account."
      );
    }

    const legacyUser = matchingUsers[0];
    if (legacyUser) {
      if (legacyUser.clerkUserId) {
        throw authError(
          409,
          "LEGACY_USER_ALREADY_LINKED",
          "This existing profile is already linked to another account."
        );
      }

      const claim = await prisma.user.updateMany({
        where: { userId: legacyUser.userId, clerkUserId: null },
        data: { clerkUserId },
      });

      if (claim.count === 1) {
        const linkedUser = await userPartRepository.getUserByClerkId(clerkUserId);
        if (linkedUser) return linkedUser;
      }

      const concurrentlyLinkedUser =
        await userPartRepository.getUserByClerkId(clerkUserId);
      if (concurrentlyLinkedUser) return concurrentlyLinkedUser;

      throw authError(
        409,
        "LEGACY_USER_ALREADY_LINKED",
        "This existing profile was linked to another account."
      );
    }

    const createdUser = await prisma.user.create({
      data: {
        userId: randomUUID(),
        userName: normalizedName,
        clerkUserId,
      },
      include: userIncludes,
    });

    return toUser(createdUser);
  },

  async addPartToUser(userId: string, part: Part): Promise<User> {
    const user = await getUserById(userId);
    if (!user) {
      throw authError(404, "USER_NOT_FOUND", "Your user profile was not found.");
    }

    await createListingForUser(userId, part);
    const updatedUser = await getUserById(userId);
    if (!updatedUser) {
      throw new Error("Unable to load saved user.");
    }

    return toUser(updatedUser);
  },

  async addListingToUser(userId: string, part: Part): Promise<Part> {
    const user = await getUserById(userId);
    if (!user) {
      throw authError(404, "USER_NOT_FOUND", "Your user profile was not found.");
    }

    return createListingForUser(userId, part);
  },

  async createOwnedListing(
    userId: string,
    userName: string,
    part: CreateOwnedPart
  ): Promise<Part> {

    const listing = await prisma.$transaction(async (tx) => {

      // Synchronize the Clerk user with PostgreSQL.
      await tx.user.upsert({
        where: {
          userId
        },
        update: {},
        create: {
          userId,
          userName
        }
      });

      // Create the product and associate it with the owner.
      return tx.listing.create({
        data: {
          user: {
            connect: {
              userId
            }
          },

          part: {
            create: {
              partName: part.partName.trim(),
              category: {
                connect: {
                  categoryId: part.categoryId
                }
              }
            }
          },

          description: part.partDescription.trim(),
          price: part.partPrice,
          partImage: part.partImage,
          isForSale: true
        },

        include: listingIncludes
      });
    });

    return listingToPart(listing);
  },

  async removePartFromUser(
    userId: string,
    partId: string
  ): Promise<User | null> {
    const parsedPartId = toIntegerId(partId);
    if (!parsedPartId) return null;

    const listings = await prisma.listing.findMany({
      where: { userId, partId: parsedPartId },
      select: { id: true },
    });
    if (!listings.length) return null;

    const listingIds = listings.map(({ id }) => id);
    await prisma.$transaction([
      prisma.favourite.deleteMany({ where: { listingId: { in: listingIds } } }),
      prisma.listing.deleteMany({ where: { id: { in: listingIds }, userId } }),
    ]);

    const updatedUser = await getUserById(userId);
    return updatedUser ? toUser(updatedUser) : null;
  },

  async removePartById(userId: string, listingId: string): Promise<boolean> {
    const parsedListingId = toIntegerId(listingId);
    if (!parsedListingId) return false;

    const listing = await prisma.listing.findFirst({
      where: { id: parsedListingId, userId },
      select: { id: true },
    });
    if (!listing) return false;

    await prisma.$transaction([
      prisma.favourite.deleteMany({ where: { listingId: parsedListingId } }),
      prisma.listing.deleteMany({
        where: { id: parsedListingId, userId },
      }),
    ]);
    return true;
  },

  async updatePart(updatedPart: Part, userId: string): Promise<Part | null> {
    const listingId = toIntegerId(updatedPart.id);
    if (!listingId) return null;

    const listing = await prisma.listing.findFirst({
      where: { id: listingId, userId },
      include: listingIncludes,
    });
    if (!listing) return null;

    const savedListing = await prisma.listing.update({
      where: { id: listingId },
      data: {
        description:
          updatedPart.partDescription ?? updatedPart.description ?? listing.description,
        price: updatedPart.partPrice ?? updatedPart.price ?? Number(listing.price),
        partImage: updatedPart.partImage,
        isForSale: updatedPart.isForSale ?? listing.isForSale,
      },
      include: listingIncludes,
    });

    return listingToPart(savedListing);
  },

  async togglePartSaleStatus(
    userId: string,
    partId: string,
    isForSale: boolean
  ): Promise<User | null> {
    const parsedPartId = toIntegerId(partId);
    if (!parsedPartId) return null;

    const result = await prisma.listing.updateMany({
      where: { userId, partId: parsedPartId },
      data: { isForSale },
    });
    if (!result.count) return null;

    const updatedUser = await getUserById(userId);
    return updatedUser ? toUser(updatedUser) : null;
  },
};
