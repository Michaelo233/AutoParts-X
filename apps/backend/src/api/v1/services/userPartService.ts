import { userPartRepository } from "../repositories/userPartRepository";
import { clerkUserService } from "./clerkUserService";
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

  updatePart(part: Part, userId: string): Promise<Part | null> {
    return userPartRepository.updatePart(part, userId);
  },

  togglePartSaleStatus(
    userId: string,
    partId: string,
    isForSale: boolean
  ): Promise<User | null> {
    return userPartRepository.togglePartSaleStatus(userId, partId, isForSale);
  },
};
