import mongoose from "mongoose";
import { connectDB } from "./config/db.js";
import { additionalProducts } from "./data/additionalProducts.js";
import Product from "./models/Product.js";

const isDryRun = process.argv.includes("--dry-run");
const VALID_CATEGORIES = [
  "Electronics",
  "Fashion",
  "Home & Living",
  "Beauty & Personal Care",
];

const isValidHttpsUrl = (value) => {
  if (typeof value !== "string" || value.trim().length === 0) {
    return false;
  }

  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname.length > 0;
  } catch {
    return false;
  }
};

const validateProduct = (product, index) => {
  const errors = [];

  if (
    !Number.isSafeInteger(product?.id) ||
    product.id <= 0
  ) {
    errors.push("id must be a positive safe integer");
  }

  ["name", "category", "description", "image"].forEach((field) => {
    if (
      typeof product?.[field] !== "string" ||
      product[field].trim().length === 0
    ) {
      errors.push(`${field} must be a non-empty string`);
    }
  });

  if (
    typeof product?.price !== "number" ||
    !Number.isFinite(product.price) ||
    product.price < 0
  ) {
    errors.push("price must be a non-negative number");
  }

  if (
    typeof product?.rating !== "number" ||
    !Number.isFinite(product.rating) ||
    product.rating < 0 ||
    product.rating > 5
  ) {
    errors.push("rating must be between 0 and 5");
  }

  if (
    typeof product?.category === "string" &&
    !VALID_CATEGORIES.includes(product.category)
  ) {
    errors.push("category is not one of the existing categories");
  }

  if (
    typeof product?.image === "string" &&
    !isValidHttpsUrl(product.image)
  ) {
    errors.push("image must be a valid HTTPS URL");
  }

  if (errors.length > 0) {
    console.error(
      `Validation failed for additional product ${index + 1}: ${errors.join(", ")}`,
    );
  }

  return errors.length === 0;
};

const validateAdditionalProducts = () => {
  const seenIds = new Set();
  let isValid = true;

  additionalProducts.forEach((product, index) => {
    if (!validateProduct(product, index)) {
      isValid = false;
    }

    if (Number.isSafeInteger(product?.id)) {
      if (seenIds.has(product.id)) {
        console.error(`Duplicate additional product id: ${product.id}`);
        isValid = false;
      }
      seenIds.add(product.id);
    }
  });

  return isValid;
};

async function seedAdditionalProducts() {
  try {
    if (!validateAdditionalProducts()) {
      console.error("Additional product validation failed. No writes performed.");
      process.exitCode = 1;
      return;
    }

    await connectDB();

    const productIds = additionalProducts.map((product) => product.id);
    const existingProducts = await Product.find({
      id: { $in: productIds },
    })
      .select({ id: 1, _id: 0 })
      .lean();
    const existingIds = new Set(existingProducts.map((product) => product.id));
    const collidingIds = productIds.filter((id) => existingIds.has(id));
    const newProducts = additionalProducts.filter(
      (product) => !existingIds.has(product.id),
    );

    if (collidingIds.length > 0) {
      console.warn(
        `Existing ID collisions found: ${collidingIds.join(", ")}. These products will not be changed.`,
      );
    }

    if (isDryRun) {
      console.log(
        `Dry run complete: ${newProducts.length} products would be inserted, ${collidingIds.length} existing IDs skipped.`,
      );
      return;
    }

    if (newProducts.length === 0) {
      console.log("No additional products to insert.");
      return;
    }

    const result = await Product.bulkWrite(
      newProducts.map((product) => ({
        updateOne: {
          filter: { id: product.id },
          update: { $setOnInsert: product },
          upsert: true,
        },
      })),
    );

    console.log(
      `Additional product seeding complete: ${result.upsertedCount} inserted, ${collidingIds.length} existing IDs skipped.`,
    );
  } catch (error) {
    if (error?.code === 11000) {
      console.error(
        "Additional product insertion stopped because an ID collision occurred.",
      );
    } else {
      console.error(
        "Additional product seeding failed. Check database settings and network access.",
      );
    }
    process.exitCode = 1;
  } finally {
    try {
      await mongoose.disconnect();
    } catch {
      console.error("Failed to close the MongoDB connection.");
      process.exitCode = 1;
    }
  }
}

await seedAdditionalProducts();
