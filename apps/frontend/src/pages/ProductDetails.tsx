import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import type { Part } from "../types/UserParts";
import { useProducts } from "../hooks/useProducts";
import { productService } from "../services/productService";
import { userPartService } from "../services/userPartService";
import styles from "./stylesPages/ProductDetails.module.css";

/**
 * Sprint 5 Architecture:
 * This component uses useProducts for shared product-listing logic.
 * It retrieves individual product details through productService
 * and seller information through userPartService.
 * Services use repositories for data access, keeping presentation,
 * business logic, and data access separate.
 * CSS modules provide a consistent and responsive product details layout.
 */
function ProductDetails() {
  const { id } = useParams();
  const { products } = useProducts();

  const [part, setPart] = useState<Part | null>(null);
  const [sellerName, setSellerName] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;

    async function loadPart() {
      setLoading(true);

      const selectedPart =
        products.find((product) => product.id === id) ??
        (id ? await productService.getPartById(id) : undefined);

      if (ignore) return;

      setPart(selectedPart ?? null);

      if (selectedPart) {
        const users = await userPartService.getAllUsers();

        if (ignore) return;

        const seller = users.find((user) =>
          user.partsOwned.some((item) => item.id === selectedPart.id)
        );

        setSellerName(
          seller?.userName ?? selectedPart.userName ?? null
        );
      } else {
        setSellerName(null);
      }

      setLoading(false);
    }

    void loadPart();

    return () => {
      ignore = true;
    };
  }, [id, products]);

  if (loading) {
    return (
      <p className={styles.message}>Loading part details...</p>
    );
  }

  if (!part) {
    return (
      <p className={styles.message}>Part not found.</p>
    );
  }

  return (
    <main className={styles.container}>
      <Link to="/products" className={styles.backLink}>
        Back to Products
      </Link>

      <div className={styles.detailsCard}>
        <div>
          {part.partImage?.trim() && (
            <img
              src={part.partImage}
              alt={part.partName}
              className={styles.partImage}
            />
          )}
        </div>

        <div className={styles.partInfo}>
          <h1 className={styles.partName}>
            {part.partName}
          </h1>

          <strong className={styles.partPrice}>
            ${part.partPrice.toFixed(2)}
          </strong>

          <h2 className={styles.sectionTitle}>
            Description
          </h2>

          <p className={styles.partDescription}>
            {part.partDescription}
          </p>

          <div className={styles.partMetadata}>
            <p>
              <strong>Part ID:</strong> {part.partId}
            </p>

            <p>
              <strong>Seller:</strong> {sellerName ?? "Unknown"}
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}

export default ProductDetails;