import express from "express";
import { getActivityLogs } from "../controllers/activityLog.controller.js";
import { authenticate, authorize } from "../services/auth.service.js";

const router = express.Router();

router.get("/", authenticate, authorize("admin"), getActivityLogs);

export default router;
