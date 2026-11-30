import express from "express";
import { authenticate, authorize } from "../services/auth.service.js";
import { getCms, updateCms } from "../controllers/cms.controller.js";

const router = express.Router();

/**
 * Public Routes (ใครก็เข้าถึงได้ ไม่ต้อง Login)
 */
router.get("/", getCms);

/**
 * Protected Routes (ต้อง Login และมี Role เป็น Admin หรือ Staff เท่านั้น)
 */
router.put("/", authenticate, authorize("admin", "staff"), updateCms);

export default router;
