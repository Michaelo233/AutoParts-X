import { useEffect, useState } from "react";
import { Show, SignInButton, useAuth } from "@clerk/react";
import { useProductSearch } from "../hooks/useAutoPartSearch";
import { useFavourites } from "../hooks/useFavourites";
import { productService } from "../services/productService";
import styles from "./AutoPartPage.module.css";

/**
 * AutoPartPage Props
 * Receives the search term from Home.tsx.
 */
interface AutoPartPageProps {
  searchTerm: string;
}


/**
 * Reset personal state when the authenticated
 * user's session changes.
 */
export default function AutoPartPage(props: AutoPartPageProps) {
  const { sessionId } = useAuth();

  return (
    <AutoPartContent
      key={sessionId ?? "guest"}
      {...props}
    />
  );
}

/**
 * Retrieves and displays available auto parts.
 * Allows authenticated users to manage favourites
 * and delete their own products.
 */
function AutoPartContent({
  searchTerm,
}: AutoPartPageProps) {

  // Clerk authentication.
  const { userId, getToken, isLoaded } = useAuth();

  useEffect(() => {
      if (isLoaded) {
          console.log("Authenticated Clerk user:", userId);
      }
  }, [isLoaded, userId]);

  // Manage product deletion state.
  const [deletingId, setDeletingId] =
    useState<string | null>(null);

  const [deleteError, setDeleteError] =
    useState<string | null>(null);

  // Manage product search.
  const {
    results,
    searchParts,
    loading,
    error,
  } = useProductSearch();

  // Manage authenticated user favourites.
  const {
    isFavourite,
    toggleFavourite,
    loading: favouriteLoading,
    error: favouriteError,
  } = useFavourites();

  // Retrieve products when the search term changes.
  useEffect(() => {
    void searchParts(searchTerm);
  }, [searchTerm, searchParts]);

  /**
   * Delete a product owned by the authenticated user.
   */
  const handleDelete = async (
    id: string,
    ownerId: string
  ) => {

    // Verify authentication and ownership.
    if (!userId || userId !== ownerId) {
      setDeleteError(
        "You can only delete your own products."
      );
      return;
    }

    if (deletingId !== null) return;

    // Confirm deletion.
    const confirmed = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmed) return;

    setDeletingId(id);
    setDeleteError(null);

    try {

      // Retrieve the authenticated Clerk session token.
      const token = await getToken();

      if (!token) {
        throw new Error("Authentication required.");
      }

      // Delete the product through the service.
      await productService.removePart(id, token);

      // Refresh the product list.
      await searchParts(searchTerm);

    } catch (error: unknown) {

      setDeleteError(
        error instanceof Error
          ? error.message
          : "Unable to delete product."
      );

    } finally {
      setDeletingId(null);
    }
  };

  return (
    <main className={styles.pageContainer}>

      {/* Page heading */}
      <header className={styles.headerSection}>

        <p className={styles.eyebrow}>
          AUTO PARTS
        </p>

        <h1 className={styles.sectionHeading}>
          Find the Right Part for Your Vehicle
        </h1>

        {/* Search results summary */}
        {searchTerm.trim() && !loading && !error && (
          <p role="status">
            Search results for: <strong>{searchTerm}</strong>
            {" — "}
            {results.length}{" "}
            {results.length === 1
              ? "part found"
              : "parts found"}
          </p>
        )}

      </header>

      {/* Loading state */}
      {loading && (
        <p role="status">
          Loading auto parts...
        </p>
      )}

      {/* Product search error */}
      {!loading && error && (
        <p role="alert">
          {error}
        </p>
      )}

      {/* Favourite error */}
      {favouriteError && (
        <p role="alert">
          {favouriteError}
        </p>
      )}

      {/* Product deletion error */}
      {deleteError && (
        <p role="alert">
          {deleteError}
        </p>
      )}

      {/* Empty results */}
      {!loading && !error && results.length === 0 && (
        <p role="status">
          {searchTerm.trim()
            ? `No auto parts found for "${searchTerm}". Try another search.`
            : "No auto parts are currently available."}
        </p>
      )}

      {/* Product cards */}
      {!loading && !error && results.length > 0 && (

        <section className={styles.cardGrid}>

          {results.map((part) => {

            const listingId = Number(part.id);
            const saved = isFavourite(listingId);

            // Check whether the current user owns this product.
            const isOwner =
              Boolean(userId) &&
              userId === String(part.userId);

              console.log("Product ownership:", {
                  product: part.partName,
                  listingId: part.id,
                  ownerId: part.userId,
                  authenticatedUserId: userId,
                  isOwner: isOwner
              });


            return (

              <article
                key={part.id}
                className={styles.productCard}
              >

                {/* Product image */}
                <div className={styles.imageWrapper}>

                  {part.partImage && (
                    <img
                      src={part.partImage}
                      alt={part.partName}
                      className={styles.cardImage}
                      loading="lazy"
                    />
                  )}

                </div>

                {/* Product information */}
                <div className={styles.cardContent}>

                  {/* Product badge */}
                  <div className={styles.categoryHeader}>
                    <span className={styles.newBadge}>
                      New
                    </span>
                  </div>

                  {/* Product name */}
                  <h2 className={styles.cardTitle}>
                    {part.partName}
                  </h2>

                  {/* Product description */}
                  <p className={styles.compatibilityText}>
                    {part.partDescription}
                  </p>

                  {/* Product price and actions */}
                  <div className={styles.cardFooter}>

                    <span className={styles.price}>
                      ${part.partPrice.toFixed(2)}
                    </span>

                    <div className={styles.buttonGroup}>

                      {/* Authenticated users can save favourites */}
                      <Show when="signed-in">

                        <button
                          type="button"
                          className={styles.favouriteBtn}
                          disabled={
                            favouriteLoading ||
                            deletingId !== null
                          }
                          aria-label={
                            saved
                              ? "Remove from favourites"
                              : "Add to favourites"
                          }
                          aria-pressed={saved}
                          title={
                            saved
                              ? "Remove from favourites"
                              : "Add to favourites"
                          }
                          onClick={() =>
                            void toggleFavourite(listingId)
                          }
                        >
                          {saved ? "★" : "☆"}
                        </button>

                      </Show>

                      {/* Guests must sign in first */}
                      <Show when="signed-out">

                        <SignInButton mode="modal">

                          <button
                            type="button"
                            className={styles.favouriteBtn}
                            aria-label="Sign in to save favourites"
                            title="Sign in to save favourites"
                          >
                            ☆
                          </button>

                        </SignInButton>

                      </Show>

                      {/* Only authenticated owners can delete */}
                      <Show when="signed-in">

                        {isOwner && (
                          <button
                            type="button"
                            className={styles.deleteButton}
                            disabled={deletingId !== null}
                            onClick={() =>
                              void handleDelete(
                                part.id,
                                String(part.userId)
                              )
                            }
                            title="Delete your product"
                          >
                            {deletingId === part.id ? "..." : "🗑️"}
                          </button>
                        )}

                      </Show>

                    </div>

                  </div>

                </div>

              </article>

            );
          })}

        </section>

      )}

    </main>
  );
}