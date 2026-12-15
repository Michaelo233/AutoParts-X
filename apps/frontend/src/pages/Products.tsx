/**
 * Sprint 5 Architecture:
 * This component uses the useProducts custom hook to retrieve
 * available products and manage loading state.
 * Authenticated users only see products from other sellers,
 * while guests can browse all available products.
 * The hook delegates business logic to productService, which
 * accesses product data through productRepository.
 */
import { useSearchParams } from "react-router-dom";
import { useProducts } from "../hooks/useProducts";
import ProductCard from "../components/parts/catalog/ProductCard";
import styles from "./stylesPages/Products.module.css";

function Product() {
  const { products, loading } = useProducts();
  const [searchParams] = useSearchParams();

  const searchTerm = (searchParams.get("q") ?? "")
    .trim()
    .toLowerCase();

  const filteredProducts = products.filter((part) =>
    part.partName.toLowerCase().includes(searchTerm)
  );

  if (loading) {
    return <p>Loading products...</p>;
  }

  return (
    <main className={styles.container}>
      <h1 className={styles.title}>Auto Parts</h1>

      {filteredProducts.length === 0 ? (
        <p className={styles.emptyMessage}>
          No parts available for sale
        </p>
      ) : (
        <div className={styles.grid}>
          {filteredProducts.map((part) => (
            <ProductCard
              key={part.id}
              part={part}
            />
          ))}
        </div>
      )}
    </main>
  );
}

export default Product;