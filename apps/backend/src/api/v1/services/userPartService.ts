import {
  userPartRepository,
  type CreateOwnedPart,
} from "../repositories/userPartRepository";

import { clerkUserService } from "./clerkUserService";

import type { Part, User } from "../types/UserParts";

export const userPartService = {

  // Retrieve all users.
  getAllUsers(): Promise<User[]> {
    return userPartRepository.getUsers();
  },

  // Retrieve the authenticated database user.
  getCurrentUser(clerkUserId: string): Promise<User> {
    return clerkUserService.getOrLinkUser(clerkUserId);
  },

  // Add a part to the user's inventory.
  addPartToUser(
    userId: string,
    part: Part
  ): Promise<User> {
    return userPartRepository.addPartToUser(userId, part);
  },

  // Add a listing for a user.
  addListingToUser(
    userId: string,
    part: Part
  ): Promise<Part> {
    return userPartRepository.addListingToUser(userId, part);
  },

  // Create a product for the authenticated user.
  async createOwnedListing(
    clerkUserId: string,
    part: CreateOwnedPart
  ): Promise<Part> {

    const currentUser =
      await clerkUserService.getOrLinkUser(clerkUserId);

    return userPartRepository.createOwnedListing(
      String(currentUser.userId),
      currentUser.userName,
      part
    );
  },

  // Remove a part from the user's inventory.
  removePartFromUser(
    userId: string,
    partId: string
  ): Promise<User | null> {

    return userPartRepository.removePartFromUser(
      userId,
      partId
    );
  },

  // Remove a listing owned by the user.
  removePartById(
    userId: string,
    listingId: string
  ): Promise<boolean> {

    return userPartRepository.removePartById(
      userId,
      listingId
    );
  },

  // Update a product owned by the user.
  updatePart(
    part: Part,
    userId: string
  ): Promise<Part | null> {

    return userPartRepository.updatePart(
      part,
      userId
    );
  },

  // Update the product's sale status.
  togglePartSaleStatus(
    userId: string,
    partId: string,
    isForSale: boolean
  ): Promise<User | null> {

    return userPartRepository.togglePartSaleStatus(
      userId,
      partId,
      isForSale
    );
  },
};