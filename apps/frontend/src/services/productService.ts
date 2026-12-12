import type { Part } from "../types/UserParts";
import type { NewCatalogPart } from "../types/Catalog";

import { productRepository } from "../repositories/productRepository";
import { userPartRepository } from "../repositories/userPartRepository";

export const productService = {

  async getPartsForSale(): Promise<Part[]> {
    const parts = await productRepository.getAll();

    return parts.filter(part => part.isForSale === true);
  },

  async getPartById(id: string): Promise<Part | undefined> {
    return productRepository.getById(id);
  },

  async addPart(part: Part, userName: string): Promise<Part> {
    return productRepository.add(part, userName);
  },

  // Create a product for the authenticated user.
  async createOwnedPart(
    part: NewCatalogPart,
    token: string
  ): Promise<Part> {
    return userPartRepository.createOwnedListing(part, token);
  },

  async updateProductPrice(
    part: Part,
    price: number
  ): Promise<Part | undefined> {
    return productRepository.update({
      ...part,
      partPrice: price,
    });
  },

  // Delete an authenticated user's product.
  async removePart(
    id: string,
    token: string
  ): Promise<void> {
    await productRepository.remove(id, token);
  },
};