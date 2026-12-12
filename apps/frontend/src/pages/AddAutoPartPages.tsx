import { Show, SignInButton, useAuth } from "@clerk/react";

import { Show, SignInButton, SignUpButton } from "@clerk/react";
import AddAutoPartsForm from "../components/parts/catalog/AddAutoPartForm";
import categoryData from "../data/autoPartCategories.json";
import { productService } from "../services/productService";
import type { NewCatalogPart } from "../types/Catalog";
import styles from "../components/parts/catalog/AddAutoPartForm.module.css";

export default function AddAutoPartPage() {

  const { userId, getToken, isLoaded } = useAuth();

  const categories = categoryData.map(category => ({
    id: category.CategoryId,
    categoryName: category.categoryName,
  }));

  const handleAddAutoPart = async (
    part: NewCatalogPart
  ): Promise<void> => {

    if (!userId) {
      throw new Error("Please sign in first.");
    }

    const token = await getToken();

    if (!token) {
      throw new Error("Authentication required.");
    }

    await productService.createOwnedPart(part, token);
  };

  if (!isLoaded) {
    return <p>Loading...</p>;
  }

  return (
    <>
      <Show when="signed-in">

        <AddAutoPartsForm
          key={userId}
          categories={categories}
          onAddAutoPart={handleAddAutoPart}
        />

      </Show>

      <Show when="signed-out">

        <section>
          <h2>Sign in to add an auto part</h2>

          <p>Please sign in to create a product listing.</p>

          <SignInButton mode="modal">
            <button type="button">Sign In</button>
          </SignInButton>

        </section>

      </Show>
    </>
  );
}