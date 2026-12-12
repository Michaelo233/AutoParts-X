import { useState, useRef } from "react";
import type { ChangeEvent, SyntheticEvent } from "react";
import { PART_PRESETS } from "../../../data/partPresets";
import type { NewCatalogPart } from "../../../types/Catalog";
import styles from "./AddAutoPartForm.module.css";

interface CategoryOption {
  id: string;
  categoryName: string;
}

interface AddAutoPartsFormProps {
  categories: CategoryOption[];
  onAddAutoPart: (part: NewCatalogPart) => Promise<void>;
}

export default function AddAutoPartsForm({
  categories,
  onAddAutoPart,
}: AddAutoPartsFormProps) {

  const [partName, setPartName] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [isReadingImage, setIsReadingImage] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const imageInputRef = useRef<HTMLInputElement>(null);

  // Handle image upload.
  const handleImageUpload = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    setImageUrl("");
    setError("");

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please upload a valid image.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be 5 MB or smaller.");
      event.target.value = "";
      return;
    }

    const reader = new FileReader();

    setIsReadingImage(true);

    reader.onload = () => {

      if (typeof reader.result !== "string") {
        setImageUrl("");
        setError("Unable to read the selected image.");
        setIsReadingImage(false);
        return;
      }

      setImageUrl(reader.result);
      setError("");
      setIsReadingImage(false);
    };

    reader.onerror = () => {
      setImageUrl("");
      setError("Unable to read the selected image.");
      setIsReadingImage(false);

      if (imageInputRef.current) {
        imageInputRef.current.value = "";
      }
    };

    reader.readAsDataURL(file);
  };

  // Validate and submit the new product.
  const handleSubmit = async (
    event: SyntheticEvent<HTMLFormElement>
  ): Promise<void> => {

    event.preventDefault();

    if (isSubmitting) return;

    setError("");
    setSuccessMessage("");

    if (isReadingImage) {
      setError("Please wait for the image to finish loading.");
      return;
    }

    const numericPrice = Number(price);

    if (!partName.trim()) {
      setError("Please select a part name.");
      return;
    }

    const selectedPreset = PART_PRESETS[partName];

    if (!selectedPreset) {
      setError("Please select a valid part name.");
      return;
    }

    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      setError("Enter a valid price.");
      return;
    }

    if (!description.trim()) {
      setError("Description is required.");
      return;
    }

    if (
      !categories.some(
        category => category.id === selectedCategory
      )
    ) {
      setError("Please select a category.");
      return;
    }

    if (selectedPreset.categoryId !== selectedCategory) {
      setError(
        `The selected part does not match the selected category. Expected category: ${selectedPreset.category}.`
      );
      return;
    }

    const newPart: NewCatalogPart = {
      partName,
      categoryId: selectedCategory,
      description: description.trim(),
      price: numericPrice,
      imageUrl,
      isFavourite: false,
    };

    setIsSubmitting(true);

    try {

      // Wait until the backend successfully saves the product.
      await onAddAutoPart(newPart);

      setSuccessMessage("Part added successfully.");

      // Reset the form after successful submission.
      setPartName("");
      setPrice("");
      setDescription("");
      setImageUrl("");
      setSelectedCategory("");

      if (imageInputRef.current) {
        imageInputRef.current.value = "";
      }

    } catch (error: unknown) {

      setError(
        error instanceof Error
          ? error.message
          : "Unable to add the product. Please try again."
      );

    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className={styles.pageContainer}>

      <header className={styles.headerSection}>
        <p className={styles.eyebrow}>AUTO PARTS</p>

        <h1 className={styles.sectionHeading}>
          Add a New Part
        </h1>
      </header>

      <section className={styles.formContainer}>

        <form
          className={styles.form}
          onSubmit={handleSubmit}
        >

          {/* Part Name */}

          <label
            htmlFor="partName"
            className={styles.label}
          >
            Part Name
          </label>

          <select
            id="partName"
            value={partName}
            onChange={event => {
              const selectedPartName = event.target.value;

              setPartName(selectedPartName);

              setSelectedCategory(
                PART_PRESETS[selectedPartName]?.categoryId ?? ""
              );
            }}
            className={styles.input}
            disabled={isSubmitting}
            required
          >
            <option value="">Select a part</option>

            {Object.keys(PART_PRESETS).map(name => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>

          {/* Category */}

          <label
            htmlFor="category"
            className={styles.label}
          >
            Category
          </label>

          <select
            id="category"
            value={selectedCategory}
            onChange={event =>
              setSelectedCategory(event.target.value)
            }
            className={styles.input}
            disabled={isSubmitting}
            required
          >
            <option value="">Select a category</option>

            {categories.map(category => (
              <option
                key={category.id}
                value={category.id}
              >
                {category.categoryName}
              </option>
            ))}
          </select>

          {/* Price */}

          <label
            htmlFor="price"
            className={styles.label}
          >
            Price
          </label>

          <input
            id="price"
            type="number"
            min="0.01"
            step="0.01"
            value={price}
            onChange={event =>
              setPrice(event.target.value)
            }
            className={styles.input}
            disabled={isSubmitting}
            required
          />

          {/* Description */}

          <label
            htmlFor="description"
            className={styles.label}
          >
            Description
          </label>

          <textarea
            id="description"
            value={description}
            onChange={event =>
              setDescription(event.target.value)
            }
            className={styles.input}
            disabled={isSubmitting}
            required
          />

          {/* Part Image */}

          <label
            htmlFor="image"
            className={styles.label}
          >
            Part Image
          </label>

          <input
            ref={imageInputRef}
            id="image"
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            className={styles.input}
            disabled={isSubmitting || isReadingImage}
          />

          {/* Image Preview */}

          {imageUrl && (
            <img
              src={imageUrl}
              alt="Auto part preview"
              style={{
                width: "180px",
                height: "180px",
                objectFit: "contain",
                borderRadius: "8px",
              }}
            />
          )}

          {/* Error Message */}

          {error && (
            <p
              role="alert"
              className={styles.errorMessage}
            >
              {error}
            </p>
          )}

          {/* Success Message */}

          {successMessage && (
            <p
              role="status"
              className={styles.successMessage}
            >
              {successMessage}
            </p>
          )}

          {/* Submit Button */}

          <button
            type="submit"
            disabled={isReadingImage || isSubmitting}
          >
            {isReadingImage
              ? "Loading image..."
              : isSubmitting
                ? "Adding part..."
                : "Add Auto Part"}
          </button>

        </form>
      </section>
    </main>
  );
}