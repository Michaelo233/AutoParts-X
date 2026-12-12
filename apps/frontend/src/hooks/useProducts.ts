import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@clerk/react";
import type { Part } from "../types/UserParts";
import { productService } from "../services/productService";

// Manages product listing state for components.
export function useProducts() {
  const { getToken, isLoaded, isSignedIn, userId } = useAuth();
  const [products, setProducts] = useState<Part[]>([]);
  const [loading, setLoading] = useState(true);

  const loadProducts = useCallback(async () => {
    if (!isLoaded) return;

    setLoading(true);

    try {
      const availableParts = await productService.getPartsForSale(
        isSignedIn ? getToken : undefined
      );

      setProducts(availableParts);
    } catch (error) {
      console.error("Unable to load products:", error);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [getToken, isLoaded, isSignedIn, userId]);

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  async function addProduct(part: Part, userName: string) {
    await productService.addPart(part, userName, getToken);
    await loadProducts();
  }

  async function removeProduct(id: string) {
    await productService.removePart(id, getToken);
    await loadProducts();
  }

  return {
    products,
    loading,
    addProduct,
    removeProduct,
  };
}