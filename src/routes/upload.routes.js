import { Router } from "express";
import path from "path";
import multer from "multer";
import sharp from "sharp";
import crypto from "crypto";
import { upload, uploadDir } from "../middlewares/upload.middleware.js";
import { authenticate, authorize } from "../services/auth.service.js";
import { uploadLimiter } from "../middlewares/rateLimit.middleware.js";

const router = Router();

router.post(
  "/single",
  authenticate,
  authorize("admin", "staff"),
  uploadLimiter,
  (req, res) => {
    upload.single("image")(req, res, async (err) => {
      if (err instanceof multer.MulterError) {
        if (err.code === "LIMIT_FILE_SIZE") {
          return res.status(400).json({ error: "File size exceeds 5MB limit" });
        }
        return res.status(400).json({ error: err.message });
      } else if (err) {
        return res.status(400).json({ error: err.message });
      }

      if (!req.file) {
        return res.status(400).json({ error: "No image file provided" });
      }

      try {
        const filename = `image-${Date.now()}-${crypto.randomUUID().slice(0, 8)}.webp`;

        const outputPath = path.join(uploadDir, filename);

        await sharp(req.file.buffer)
          .rotate() // หมุนภาพให้ตรงตาม EXIF ของมือถือก่อนลบ metadata
          .resize({ width: 1600, withoutEnlargement: true })
          .webp({ quality: 82 })
          .toFile(outputPath);

        const fileUrl = `${req.protocol}://${req.get("host")}/uploads/${filename}`;

        return res.status(200).json({
          message: "Image uploaded successfully",
          url: fileUrl,
          filename,
        });
      } catch {
        return res
          .status(400)
          .json({ error: "Invalid or corrupted image file" });
      }
    });
  },
);

export default router;
