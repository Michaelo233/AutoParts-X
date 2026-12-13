import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@clerk/react";
import type { Part } from "../types/UserParts";
import { productService } from "../services/productService";

// Manages product listing state for components.
export function useProducts() {
  const { getToken, isLoaded, isSignedIn, userId } = useAuth();
  const [products, setProducts] = useState<Part[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Public: guests and signed-in users can view products.
  const loadProducts = useCallback(async () => {
    if (!isLoaded) return;

    setLoading(true);
    setError("");

    try {
      const availableParts = await productService.getPartsForSale(
        isSignedIn ? getToken : undefined
      );

      setProducts(availableParts);
    } catch (error: unknown) {
      setProducts([]);
      setError(
        error instanceof Error
          ? error.message
          : "Unable to load products."
      );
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

  // Protected: only signed-in owners can delete products.
  async function removeProduct(id: string): Promise<void> {
    setError("");

    try {
      if (!userId) {
        throw new Error("Please sign in first.");
      }

      const product = products.find(part => part.id === id);

      if (!product || String(product.userId) !== userId) {
        throw new Error("You can only delete your own products.");
      }

      const token = await getToken();

      if (!token) {
        throw new Error("Authentication required.");
      }

      await productService.removePart(id, token);

      await loadProducts();

    } catch (error: unknown) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to delete product."
      );
    }
  }

  return {
    products,
    loading,
    error,
    addProduct,
    removeProduct,
  };
}