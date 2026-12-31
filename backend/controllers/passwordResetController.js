import bcrypt from "bcryptjs";
import { createHash, randomBytes } from "node:crypto";
import User from "../models/User.js";

const SALT_ROUNDS = 10;
const RESET_TOKEN_LIFETIME_MS = 15 * 60 * 1000;
const EMAIL_PATTERN = /^\S+@\S+\.\S+$/;

const isPlainObject = (value) =>
  value !== null &&
  typeof value === "object" &&
  !Array.isArray(value);

const hasOnlyFields = (value, allowedFields) =>
  Object.keys(value).every((field) => allowedFields.includes(field));

const hashResetToken = (token) =>
  createHash("sha256").update(token).digest("hex");

const isDemoResetEnabled = () =>
  process.env.DEMO_PASSWORD_RESET === "true" &&
  process.env.NODE_ENV !== "production";

const createDemoResetLink = (token) =>
  `/reset-password/${token}`;

export const forgotPassword = async (req, res) => {
  if (
    !isPlainObject(req.body) ||
    !hasOnlyFields(req.body, ["email"])
  ) {
    return res.status(400).json({
      message: "A valid email is required",
    });
  }

  const { email } = req.body;

  if (
    typeof email !== "string" ||
    email.trim().length === 0 ||
    !EMAIL_PATTERN.test(email.trim())
  ) {
    return res.status(400).json({
      message: "A valid email is required",
    });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const demoResetEnabled = isDemoResetEnabled();
  let rawToken;

  try {
    rawToken = randomBytes(32).toString("hex");
    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      const resetTokenHash = hashResetToken(rawToken);
      const resetTokenExpiresAt = new Date(
        Date.now() + RESET_TOKEN_LIFETIME_MS,
      );

      await User.findOneAndUpdate(
        { _id: existingUser._id },
        {
          $set: {
            resetTokenHash,
            resetTokenExpiresAt,
          },
        },
      );
    } else if (demoResetEnabled) {
      rawToken = randomBytes(32).toString("hex");
    }

    const response = {
      message:
        "If an account exists for this email, password reset instructions have been prepared.",
    };

    if (demoResetEnabled) {
      response.demoOnly = true;
      response.demoResetLink = createDemoResetLink(rawToken);
    }

    return res.status(200).json(response);
  } catch {
    console.error("Forgot password request failed.");
    return res.status(500).json({
      message: "Unable to process password reset request",
    });
  }
};

export const resetPassword = async (req, res) => {
  if (
    !isPlainObject(req.body) ||
    !hasOnlyFields(req.body, ["token", "newPassword"])
  ) {
    return res.status(400).json({
      message: "Reset token and new password are required",
    });
  }

  const { token, newPassword } = req.body;

  if (
    typeof token !== "string" ||
    token.trim().length === 0 ||
    typeof newPassword !== "string" ||
    newPassword.length === 0
  ) {
    return res.status(400).json({
      message: "Reset token and new password are required",
    });
  }

  try {
    const resetTokenHash = hashResetToken(token.trim());
    const hashedPassword = await bcrypt.hash(newPassword, SALT_ROUNDS);

    const updatedUser = await User.findOneAndUpdate(
      {
        resetTokenHash,
        resetTokenExpiresAt: { $gt: new Date() },
      },
      {
        $set: { password: hashedPassword },
        $unset: {
          resetTokenHash: "",
          resetTokenExpiresAt: "",
        },
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!updatedUser) {
      return res.status(400).json({
        message: "Invalid or expired reset token",
      });
    }

    return res.status(200).json({
      message: "Password reset successful",
    });
  } catch {
    console.error("Password reset failed.");
    return res.status(500).json({
      message: "Unable to reset password",
    });
  }
};
