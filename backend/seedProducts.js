import mongoose from "mongoose";
import { connectDB } from "./config/db.js";
import { products } from "./data/products.js";
import Product from "./models/Product.js";

async function seedProducts() {
  try {
    await connectDB();

    const result = await Product.bulkWrite(
      products.map((product) => ({
        updateOne: {
          filter: { id: product.id },
          update: { $set: product },
          upsert: true,
        },
      })),
    );

    const unchanged = result.matchedCount - result.modifiedCount;
    console.log(
      `Product seeding complete: ${result.upsertedCount} inserted, ${result.modifiedCount} updated, ${unchanged} unchanged.`,
    );
  } catch {
    console.error(
      "Product seeding failed. Check database settings and network access.",
    );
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

await seedProducts();
