import type { Part, User } from '../types/UserParts';
import type { GetClerkToken } from '../repositories/apiAuth';
import { userPartRepository } from '../repositories/userPartRepository';

export const userPartService = {
  async getAllUsers(): Promise<User[]> {
    return userPartRepository.refreshUsers();
  },

  async getCurrentUser(getToken: GetClerkToken): Promise<User> {
    return userPartRepository.getCurrentUser(getToken);
  },

  async addPartToUser(part: Part, getToken: GetClerkToken): Promise<User> {
    if (!part.partName.trim()) {
      throw new Error('Part name is required.');
    }
    if (!Number.isFinite(part.partPrice) || part.partPrice <= 0) {
      throw new Error('Part price must be greater than zero.');
    }
    if (!part.partDescription.trim()) {
      throw new Error('Part description is required.');
    }

    return userPartRepository.addPartToUser(part, getToken);
  },

  async removePartFromUser(
    partId: string,
    getToken: GetClerkToken
  ): Promise<User> {
    return userPartRepository.removePartFromUser(partId, getToken);
  },

  async togglePartSaleStatus(
    partId: string,
    isForSale: boolean,
    getToken: GetClerkToken
  ): Promise<User> {
    return userPartRepository.togglePartSaleStatus(partId, isForSale, getToken);
  },

  async getVisibleMarketParts(): Promise<Part[]> {
    return (await userPartRepository.refreshUsers())
      .flatMap((user) => user.partsOwned)
      .filter((part) => part.isForSale === true);
  },
};
