
import { useState } from "react";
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
  const [selectedCategory, setSelectedCategory] = useState("");
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleImageUpload = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setImageUrl("");
      setError("Please upload a valid image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setImageUrl("");
      setError("Image must be 5 MB or smaller.");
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
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (
    event: SyntheticEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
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

    if (
      !Number.isFinite(numericPrice) ||
      numericPrice <= 0
    ) {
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
      await onAddAutoPart(newPart);
      setSuccessMessage("Part added successfully.");
      setPartName("");
      setPrice("");
      setDescription("");
      setImageUrl("");
      setSelectedCategory("");
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Unable to add part."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className={styles.pageContainer}>
      <section className={styles.formContainer}>
        <form
          className={styles.form}
          onSubmit={handleSubmit}
        >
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
            required
          >
            <option value="">Select a part</option>

            {Object.keys(PART_PRESETS).map(name => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>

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
            required
          />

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
            required
          />

          <label
            htmlFor="image"
            className={styles.label}
          >
            Part Image
          </label>

          <input
            id="image"
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            className={styles.input}
          />

          {error && (
            <p role="alert" className={styles.errorMessage}>{error}</p>
          )}

          {successMessage && (
            <p role="status" className={styles.successMessage}>
              {successMessage}
            </p>
          )}

          <button type="submit" disabled={isReadingImage || isSubmitting}>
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
