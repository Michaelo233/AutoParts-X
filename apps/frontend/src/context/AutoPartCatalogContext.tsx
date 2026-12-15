import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { useAuth } from "@clerk/react";

import { userPartRepository } from "../repositories/userPartRepository";

import type {
  CatalogGroup,
  CatalogPart,
  NewCatalogPart,
} from "../types/Catalog";

/**
 * Represents an auto part.
 */
interface RawPart {
  id: string | number;
  partId?: string | number;
  categoryId?: string;
  partName?: string;
  description?: string;
  partDescription?: string;
  price?: number;
  partPrice?: number;
  partImage?: string;
  isFavorite?: boolean;
}

/**
 * Represents a user and their parts.
 */
interface RawOwner {
  userId: string | number;
  userName: string;
  partsOwned: RawPart[];
}

/**
 * Defines shared catalogue data and actions.
 */
interface CatalogContextValue {
  catalog: CatalogGroup[];
  categories: string[];

  addPart: (
    part: NewCatalogPart,
    category: string
  ) => Promise<void>;

  removePart: (
    listingId: string
  ) => Promise<void>;
}

/**
 * Create the catalogue context.
 */
const CatalogContext =
  createContext<CatalogContextValue | null>(null);

/**
 * Converts user-owned parts into catalogue groups.
 */
function mapOwnersToCatalog(
  owners: RawOwner[]
): CatalogGroup[] {

  return owners.map(owner => ({

    Category: owner.userName,

    AutoPart: owner.partsOwned.map(
      (part): CatalogPart => ({

        // Use the actual listing ID as the catalogue item ID.
        partId: String(part.id),

        categoryId: part.categoryId ?? "",

        partName: part.partName ?? "",

        description:
          part.partDescription ??
          part.description ??
          "",

        price:
          part.partPrice ??
          part.price ??
          0,

        imageUrl: part.partImage ?? "",

        // Personal favourites are managed separately.
        isFavourite: false,
      })
    ),
  }));
}

/**
 * Load initial catalogue data.
 */
function loadInitialCatalog(): CatalogGroup[] {

  return mapOwnersToCatalog(
    userPartRepository.getUsers()
  );
}

/**
 * AutoPartCatalogProvider
 *
 * Manages public catalogue data and authenticated
 * product creation and deletion.
 */
export function AutoPartCatalogProvider({
  children,
}: {
  children: ReactNode;
}) {

  const { getToken } = useAuth();

  const [catalog, setCatalog] =
    useState<CatalogGroup[]>(loadInitialCatalog);

  // Public: load products for guests and signed-in users.
  useEffect(() => {

    const unsubscribe =
      userPartRepository.subscribe(() => {

        setCatalog(
          mapOwnersToCatalog(
            userPartRepository.getUsers()
          )
        );
      });

    void userPartRepository.refreshUsers()
      .catch((error: unknown) => {
        console.error(
          "Unable to load auto parts.",
          error
        );
      });

    return unsubscribe;

  }, []);

  // Retrieve unique catalogue groups.
  const categories = Array.from(
    new Set(
      catalog.map(group => group.Category)
    )
  );

  /**
   * Protected: create a product for the authenticated user.
   */
  const addPart = async (
    newPart: NewCatalogPart,
    _category: string
  ): Promise<void> => {

    const token = await getToken();

    if (!token) {
      throw new Error("Please sign in first.");
    }

    await userPartRepository.createOwnedListing(
      newPart,
      token
    );

    // The repository refreshes the catalogue after creation.
  };

  /**
   * Protected: remove a listing owned by the authenticated user.
   */
  const removePart = async (
    listingId: string
  ): Promise<void> => {

    const removed =
      await userPartRepository.removePartById(
        listingId,
        getToken
      );

    if (!removed) {
      throw new Error("Unable to remove product.");
    }

    setCatalog(
      mapOwnersToCatalog(
        userPartRepository.getUsers()
      )
    );
  };

  return (
    <CatalogContext.Provider
      value={{
        catalog,
        categories,
        addPart,
        removePart,
      }}
    >
      {children}
    </CatalogContext.Provider>
  );
}

/**
 * Custom hook for accessing shared catalogue data.
 */
export function useAutoPartCatalog() {

  const context = useContext(CatalogContext);

  if (!context) {
    throw new Error(
      "useAutoPartCatalog must be used inside AutoPartCatalogProvider"
    );
  }

  return context;
}