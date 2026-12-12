import type { Part, User } from "../types/UserParts";
import type { NewCatalogPart } from "../types/Catalog";

const baseURL = import.meta.env.VITE_API_BASE_URL;
const endpoint = `${baseURL}/api/addPart`;

let users: User[] = [];
const listeners = new Set<() => void>();

const clonePart = (part: Part): Part => ({ ...part });

const cloneUser = (user: User): User => ({
  ...user,
  partsOwned: user.partsOwned.map(clonePart),
});

const notifyListeners = (): void => {
  listeners.forEach((listener) => listener());
};

// Add or replace one user in the cache using the server response.
const cacheUser = (user: User): User => {
  const index = users.findIndex(
    (item) => String(item.userId) === String(user.userId)
  );
  users =
    index < 0
      ? [...users, cloneUser(user)]
      : users.map((item, itemIndex) =>
        itemIndex === index ? cloneUser(user) : item
      );
  notifyListeners();
  return cloneUser(user);
};

// Replace the cache with the latest user list from the backend.
const cacheUsers = (nextUsers: User[]): User[] => {
  users = nextUsers.map(cloneUser);
  notifyListeners();
  return userPartRepository.getUsers();
};

async function readJSON<T>(response: Response): Promise<T> {
  if (!response.ok) {
    throw new Error(await getApiErrorMessage(response));
  }

  return (await response.json()) as T;
}

export const userPartRepository = {
  getUsers: (): User[] => users.map(cloneUser),

  refreshUsers: async (): Promise<User[]> => {
    const response = await fetch(`${endpoint}/users`);
    return cacheUsers(await readJSON<User[]>(response));
  },

  subscribe: (listener: () => void): (() => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },

  getCurrentUser: async (getToken: GetClerkToken): Promise<User> => {
    const response = await fetch(`${endpoint}/users/me`, {
      headers: await clerkAuthorizationHeaders(getToken),
    });
    return readJSON<User>(response);
  },

  addPartToUser: async (part: Part, getToken: GetClerkToken): Promise<User> => {
    const response = await fetch(`${endpoint}/users/me/parts`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(await clerkAuthorizationHeaders(getToken)),
      },
      body: JSON.stringify(part),
    });
    const updatedUser = await readJSON<User>(response);
    await userPartRepository.refreshUsers();
    return updatedUser;
  },

  removePartFromUser: async (
    partId: string,
    getToken: GetClerkToken
  ): Promise<User> => {
    const response = await fetch(
      `${endpoint}/users/me/parts/${encodeURIComponent(partId)}`,
      {
        method: "DELETE",
        headers: await clerkAuthorizationHeaders(getToken),
      }
    );
    const updatedUser = await readJSON<User>(response);
    await userPartRepository.refreshUsers();
    return updatedUser;
  },

  createOwnedListing: async (
    part: NewCatalogPart,
    token: string
  ): Promise<Part> => {

    const response = await fetch(
      `${endpoint}/me/listings`,
      {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },

        body: JSON.stringify({
          partName: part.partName,
          categoryId: part.categoryId,
          partDescription: part.description,
          partPrice: part.price,
          partImage: part.imageUrl,
        }),
      }
    );

    const savedPart = await readJSON<Part>(response);

    // Refresh the catalogue after creating a product.
    void userPartRepository.refreshUsers()
      .catch(console.error);

    return savedPart;
  },

  // Remove a part from one user and cache the updated user record.
  removePartFromUser: async (
    userName: string,
    partId: string
  ): Promise<User | null> => {
    const response = await fetch(
      `${endpoint}/${encodeURIComponent(listingId)}`,
      {
        method: "DELETE",
        headers: await clerkAuthorizationHeaders(getToken),
      }
    );
    const result = await readJSON<{ removed: boolean }>(response);
    if (result.removed) await userPartRepository.refreshUsers();
    return result.removed;
  },

  updatePart: async (
    updatedPart: Part,
    getToken: GetClerkToken
  ): Promise<Part> => {
    const response = await fetch(
      `${endpoint}/${encodeURIComponent(updatedPart.id)}`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...(await clerkAuthorizationHeaders(getToken)),
        },
        body: JSON.stringify(updatedPart),
      }
    );
    const savedPart = await readJSON<Part>(response);
    await userPartRepository.refreshUsers();
    return savedPart;
  },

  togglePartSaleStatus: async (
    partId: string,
    isForSale: boolean,
    getToken: GetClerkToken
  ): Promise<User> => {
    const response = await fetch(
      `${endpoint}/users/me/parts/${encodeURIComponent(partId)}/sale`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...(await clerkAuthorizationHeaders(getToken)),
        },
        body: JSON.stringify({ isForSale }),
      }
    );
    const updatedUser = await readJSON<User>(response);
    await userPartRepository.refreshUsers();
    return updatedUser;
  },
};
