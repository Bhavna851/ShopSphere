import { config } from "dotenv";
import mongoose from "mongoose";
import { fileURLToPath } from "node:url";

config({ path: fileURLToPath(new URL("../.env", import.meta.url)), quiet: true });

export async function connectDB() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error("MongoDB connection failed: MONGODB_URI is not set.");
  }

  try {
    await mongoose.connect(uri);
    console.log("MongoDB connected successfully.");
  } catch {
    throw new Error(
      "MongoDB connection failed. Check the connection settings and network access.",
    );
  }
}
