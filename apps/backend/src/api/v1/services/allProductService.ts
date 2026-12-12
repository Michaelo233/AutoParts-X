import type { Part } from "../types/UserParts";
import { productRepository } from "../repositories/productRepository";

export const allProductService = {
  async getPartsForSale(excludeUserId?: string): Promise<Part[]> {
    const parts = await productRepository.getAll(excludeUserId);
    return parts.filter((part) => part.isForSale === true);
  },

  async getPartById(id: string): Promise<Part | undefined> {
    return productRepository.getById(id);
  },

  async addPart(part: Part, userName: string): Promise<Part> {
    return productRepository.add(part, userName);
  },

  async updateProductPrice(
    id: string,
    price: number,
    userId: string
  ): Promise<Part | undefined> {
    const product = await productRepository.getById(id, true);

    if (!product) {
      return undefined;
    }

    return productRepository.update(
      {
        ...product,
        partPrice: price,
        price,
      },
      userId
    );
  },

  async removePart(id: string, userId: string): Promise<void> {
    await productRepository.remove(id, userId);
  },
};