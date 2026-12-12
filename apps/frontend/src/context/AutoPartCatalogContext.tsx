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
  id?: string | number;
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

  removePart: (partId: string) => void;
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

  const usedIds = new Set<string>();

  return owners.map(owner => ({

    Category: owner.userName,

    AutoPart: owner.partsOwned.map(
      (part, index): CatalogPart => {

        const originalId = String(
          part.partId ??
          part.id ??
          `${owner.userId}-${index}`
        );

        let uniqueId = originalId;
        let duplicateNumber = 1;

        while (usedIds.has(uniqueId)) {
          uniqueId =
            `${owner.userId}-${originalId}-${duplicateNumber}`;

          duplicateNumber++;
        }

        usedIds.add(uniqueId);

        return {
          partId: uniqueId,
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

          // Retained for compatibility with CatalogPart.
          isFavourite: false,
        };
      }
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
 * Responsibilities:
 * - Load catalogue data
 * - Add auto parts
 * - Remove auto parts
 * - Manage catalogue categories
 *
 * Personal favourites are managed separately
 * by FavouritesContext.
 */
export function AutoPartCatalogProvider({
  children,
}: {
  children: ReactNode;
}) {
  const { getToken } = useAuth();

  const [catalog, setCatalog] =
    useState<CatalogGroup[]>(loadInitialCatalog);

  // Subscribe to repository updates.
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
   * Add a new auto part.
   */
  const addPart = async (
    newPart: NewCatalogPart,
    category: string
  ): Promise<void> => {

    const selectedCategory = category.trim();

    if (!selectedCategory) {
      throw new Error("Seller profile is required.");
    }

    const allParts = userPartRepository
      .getUsers()
      .flatMap(user => user.partsOwned);

    const nextPartId = `PART${String(
      allParts.length + 1
    ).padStart(3, "0")}`;

    userPartRepository.addPartToUser(
      selectedCategory,
      {
        id: nextPartId,
        partId: nextPartId,
        partName: newPart.partName,
        categoryId: newPart.categoryId,
        partDescription: newPart.description,
        partPrice: newPart.price,
        partImage: newPart.imageUrl,
        userName: selectedCategory,
        isForSale: true,
        isFavorite: false,
      }
    );

    setCatalog(
      mapOwnersToCatalog(
        userPartRepository.getUsers()
      )
    );
  };

  /**
   * Remove an auto part.
   */
  const removePart = (partId: string): void => {

    userPartRepository.removePartById(partId);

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