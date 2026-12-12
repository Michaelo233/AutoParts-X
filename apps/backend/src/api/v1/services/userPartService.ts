import { clerkClient } from "@clerk/express";

import {
  userPartRepository,
  type CreateOwnedPart,
} from "../repositories/userPartRepository";

import type { Part, User } from "../types/UserParts";

export const userPartService = {

  getAllUsers(): Promise<User[]> {
    return userPartRepository.getUsers();
  },

  getCurrentUser(clerkUserId: string): Promise<User> {
    return clerkUserService.getOrLinkUser(clerkUserId);
  },

  addPartToUser(userId: string, part: Part): Promise<User> {
    return userPartRepository.addPartToUser(userId, part);
  },

  addListingToUser(userId: string, part: Part): Promise<Part> {
    return userPartRepository.addListingToUser(userId, part);
  },

  removePartFromUser(userId: string, partId: string): Promise<User | null> {
    return userPartRepository.removePartFromUser(userId, partId);
  },

  removePartById(userId: string, listingId: string): Promise<boolean> {
    return userPartRepository.removePartById(userId, listingId);
  },

  // Create a product for the authenticated Clerk user.
  async createOwnedListing(
    userId: string,
    part: CreateOwnedPart
  ): Promise<Part> {

    const clerkUser = await clerkClient.users.getUser(userId);

    const userName =
      clerkUser.username ||
      [clerkUser.firstName, clerkUser.lastName]
        .filter(Boolean)
        .join(" ") ||
      "AutoParts-X User";

    return userPartRepository.createOwnedListing(
      userId,
      userName,
      part
    );
  },

  removePartFromUser(
    userName: string,
    partId: string
  ): Promise<User | null> {
    return userPartRepository.removePartFromUser(userName, partId);
  },

  removePartById(partId: string): Promise<boolean> {
    return userPartRepository.removePartById(partId);
  },

  updatePart(part: Part): Promise<Part | null> {
    return userPartRepository.updatePart(part);
  },

  togglePartSaleStatus(
    userId: string,
    partId: string,
    isForSale: boolean
  ): Promise<User | null> {
    return userPartRepository.togglePartSaleStatus(
      userName,
      partId,
      isForSale
    );
  },
};