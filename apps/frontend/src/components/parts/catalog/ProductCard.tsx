/**
 * Sprint 5 Architecture:
 * This component displays product information received through props.
 * Products.tsx uses the useProducts hook to retrieve product data
 * through productService and productRepository.
 * Users manage their own listings through My Parts.
 */
import { useNavigate } from "react-router-dom";
import type { Part } from "../../../types/UserParts";
import styles from "./ProductCard.module.css";

interface ProductCardProps {
  part: Part;
}

function ProductCard({ part }: ProductCardProps) {
  const navigate = useNavigate();

  return (
    <div className={styles.productCard}>
      <div className={styles.cardHeader}>
        <h3 className={styles.partName}>{part.partName}</h3>
      </div>

      {part.partImage?.trim() && (
        <img
          src={part.partImage}
          alt={part.partName}
          className={styles.partImage}
        />
      )}

      <strong className={styles.partPrice}>
        ${part.partPrice.toFixed(2)}
      </strong>

      <p className={styles.partDescription}>
        {part.partDescription}
      </p>

      <div className={styles.cardActions}>
        <button
          type="button"
          className={styles.detailsBtn}
          onClick={() => navigate(`/products/${part.id}`)}
        >
          View Details
        </button>
      </div>
    </div>
  );
}

export default ProductCard;