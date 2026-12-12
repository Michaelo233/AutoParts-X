import type { Part } from "../types/UserParts";
import { productRepository } from "../repositories/productRepository";
import type { GetClerkToken } from "../repositories/apiAuth";

export const productService = {
  async getPartsForSale(getToken?: GetClerkToken): Promise<Part[]> {
    const parts = await productRepository.getAll(getToken);
    return parts.filter((part) => part.isForSale === true);
  },

  async getPartById(id: string): Promise<Part | undefined> {
    return productRepository.getById(id);
  },

  async addPart(
    part: Part,
    _userName: string,
    getToken: GetClerkToken
  ): Promise<Part> {
    return productRepository.add(part, getToken);
  },

  async updateProductPrice(
    part: Part,
    price: number,
    getToken: GetClerkToken
  ): Promise<Part | undefined> {
    return productRepository.update({
      ...part,
      partPrice: price,
    }, getToken);
  },

  async removePart(id: string, getToken: GetClerkToken): Promise<void> {
    await productRepository.remove(id, getToken);
  },
};