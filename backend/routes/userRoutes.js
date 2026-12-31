import { Router } from "express";
import { loginUser, registerUser } from "../controllers/userController.js";
import {
  forgotPassword,
  resetPassword,
} from "../controllers/passwordResetController.js";

const router = Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);

export default router;
