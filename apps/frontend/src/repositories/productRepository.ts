import { userPartRepository } from "./userPartRepository";
import {
  clerkAuthorizationHeaders,
  getApiErrorMessage,
  type GetClerkToken,
} from "./apiAuth";
import type { Part } from "../types/UserParts";

const baseURL = import.meta.env.VITE_API_BASE_URL;
const endpoint = `${baseURL}/api/allProducts`;

export const productRepository = {
  async getAll(getToken?: GetClerkToken): Promise<Part[]> {
    const response = await fetch(endpoint, {
      headers: getToken
        ? await clerkAuthorizationHeaders(getToken)
        : {},
    });

    if (!response.ok) {
      throw new Error("Unable to retrieve products.");
    }

    return response.json();
  },

  async getById(id: string): Promise<Part | undefined> {
    const response = await fetch(
      `${endpoint}/${encodeURIComponent(id)}`
    );

    if (response.status === 404) {
      return undefined;
    }

    if (!response.ok) {
      throw new Error("Unable to retrieve product.");
    }

    return response.json();
  },

  async add(part: Part, getToken: GetClerkToken): Promise<Part> {
    const updatedUser = await userPartRepository.addPartToUser(
      part,
      getToken
    );

    const addedPart = updatedUser.partsOwned.find(
      (item) => item.partId === part.partId
    );

    if (!addedPart) {
      throw new Error("Unable to add product.");
    }

    return addedPart ?? part;
  },

  async update(
    part: Part,
    getToken: GetClerkToken
  ): Promise<Part | undefined> {
    const response = await fetch(
      `${endpoint}/${encodeURIComponent(part.id)}`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...(await clerkAuthorizationHeaders(getToken)),
        },
        body: JSON.stringify({
          price: part.partPrice,
        }),
      }
    );

    if (response.status === 404) {
      return undefined;
    }

    if (!response.ok) {
      throw new Error(await getApiErrorMessage(response));
    }

    return response.json();
  },

  async remove(id: string, token: string): Promise<void> {

      const response = await fetch(
          `${baseURL}/api/v1/products/${encodeURIComponent(id)}`,
          {
              method: "DELETE",
              headers: {
                  Authorization: `Bearer ${token}`
              }
          }
      );

      if (!response.ok) {
          throw new Error(
              `Unable to delete product: ${response.status}`
          );
      }
  },
}