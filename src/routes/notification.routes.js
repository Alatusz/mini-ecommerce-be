import express from "express";
import {
  getNotification,
  readNotification,
  readAllNotification,
} from "../controllers/notification.controller.js";
import { authenticate } from "../services/auth.service.js";

const router = express.Router();

/**
 * Customer Routes
 */

router.get("/", authenticate, getNotification);
router.patch("/read-all", authenticate, readAllNotification);

router.patch("/:id/read", authenticate, readNotification);

export default router;
