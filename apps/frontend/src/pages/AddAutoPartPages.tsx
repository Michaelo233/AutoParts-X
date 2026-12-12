
import { Show, SignInButton, SignUpButton } from "@clerk/react";
import AddAutoPartsForm from "../components/parts/catalog/AddAutoPartForm";
import { useAutoPartCatalog } from "../context/AutoPartCatalogContext";
import categoryData from "../data/autoPartCategories.json";
import type { NewCatalogPart } from "../types/Catalog";
import styles from "../components/parts/catalog/AddAutoPartForm.module.css";

interface AddAutoPartPageProps {
  sellerName?: string;
  loading: boolean;
  error: string | null;
}

export default function AddAutoPartPage({
  sellerName = "",
  loading,
  error,
}: AddAutoPartPageProps) {
  const { addPart } = useAutoPartCatalog();

  const categories = categoryData.map(category => ({
    id: category.CategoryId,
    categoryName: category.categoryName,
  }));

  const handleAddAutoPart = async (part: NewCatalogPart): Promise<void> => {
    await addPart(part, sellerName);
  };

  return (
    <main className={styles.pageContainer}>
      <header className={styles.headerSection}>
        <p className={styles.eyebrow}>AUTO PARTS</p>
        <h1 className={styles.sectionHeading}>Add a New Part</h1>
      </header>

      <Show when="signed-out">
        <section className={styles.loginPrompt}>
          <div className={styles.promptIcon} aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <path
                d="M12 3.5 4.5 7v5.1c0 4.1 3.2 7.8 7.5 8.9 4.3-1.1 7.5-4.8 7.5-8.9V7L12 3.5Z"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinejoin="round"
              />
              <path
                d="m9 12 2 2 4-4"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <h2 className={styles.promptTitle}>Ready to sell?</h2>
          <p className={styles.promptCopy}>
            Only signed-in members can list parts for sale. Sign in or create an
            account to publish your listing and manage it from My Parts.
          </p>
          <div className={styles.authActions}>
            <SignInButton mode="modal">
              <button type="button" className={styles.signInButton}>
                Sign In
              </button>
            </SignInButton>
            <SignUpButton mode="modal">
              <button type="button" className={styles.signUpButton}>
                Create an Account
              </button>
            </SignUpButton>
          </div>
        </section>
      </Show>

      <Show when="signed-in">
        {loading ? (
          <p className={styles.accountNameMessage} role="status">
            Preparing your seller profile...
          </p>
        ) : error ? (
          <p className={styles.accountNameMessage} role="alert">
            {error}
          </p>
        ) : sellerName.trim() ? (
          <AddAutoPartsForm
            categories={categories}
            onAddAutoPart={handleAddAutoPart}
          />
        ) : (
          <p className={styles.accountNameMessage} role="alert">
            Add a name or username to your account before creating a listing.
          </p>
        )}
      </Show>
    </main>
  );
}
