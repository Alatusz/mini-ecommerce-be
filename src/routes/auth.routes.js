import express from "express";
import {
  logout,
  register,
  login,
  getMe,
} from "../controllers/auth.controller.js";
import { authenticate } from "../services/auth.service.js";
import { authLimiter } from "../middlewares/rateLimit.middleware.js";

const router = express.Router();

router.post("/register", authLimiter, register);
router.post("/login", authLimiter, login);

router.get("/me", authenticate, getMe);

router.post("/logout", logout);

export default router;
