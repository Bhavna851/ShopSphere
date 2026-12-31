import bcrypt from "bcryptjs";
import { config } from "dotenv";
import mongoose from "mongoose";
import { fileURLToPath } from "node:url";
import { connectDB } from "../config/db.js";
import User from "../models/User.js";

config({
  path: fileURLToPath(new URL("../.env", import.meta.url)),
  quiet: true,
});

const EMAIL_PATTERN = /^\S+@\S+\.\S+$/;
const SALT_ROUNDS = 10;

const reportExistingUser = (user) => {
  if (user.role === "admin") {
    console.log(
      "An admin account already exists for this email. No changes made.",
    );
    return;
  }

  console.error(
    "This email belongs to an existing customer account. Promotion refused.",
  );
  process.exitCode = 1;
};

async function createAdmin() {
  const name = process.env.ADMIN_NAME;
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  let normalizedEmail;

  try {
    if (process.env.ALLOW_ADMIN_CREATION !== "true") {
      console.error(
        "Admin creation is disabled. Set ALLOW_ADMIN_CREATION=true to continue.",
      );
      process.exitCode = 1;
      return;
    }

    if (typeof name !== "string" || name.trim().length === 0) {
      console.error("A valid admin name is required.");
      process.exitCode = 1;
      return;
    }

    if (
      typeof email !== "string" ||
      email.trim().length === 0 ||
      !EMAIL_PATTERN.test(email.trim())
    ) {
      console.error("A valid admin email is required.");
      process.exitCode = 1;
      return;
    }

    if (
      typeof password !== "string" ||
      password.length < 12 ||
      password.trim().length === 0
    ) {
      console.error("Admin password must be at least 12 characters.");
      process.exitCode = 1;
      return;
    }

    normalizedEmail = email.trim().toLowerCase();

    await connectDB();

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      reportExistingUser(existingUser);
      return;
    }

    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
    await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: "admin",
    });

    console.log("Admin account created successfully.");
  } catch (error) {
    if (error?.code === 11000) {
      try {
        const existingUser = await User.findOne({
          email: normalizedEmail,
        });

        if (existingUser) {
          reportExistingUser(existingUser);
          return;
        }
      } catch {
        console.error(
          "Admin account creation failed because of a duplicate account.",
        );
        process.exitCode = 1;
        return;
      }

      console.error(
        "Admin account creation failed because of a duplicate account.",
      );
      process.exitCode = 1;
      return;
    }

    console.error("Admin account creation failed.");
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

await createAdmin();
