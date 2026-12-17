import { rateLimit } from "express-rate-limit";

/**
 * คู่มือ Option ของ express-rate-limit
 * - windowMs              : ช่วงเวลาที่นับโควตา (หน่วยมิลลิวินาที เช่น 15 * 60 * 1000 = 15 นาที) ครบเวลาแล้วนับ 0 ใหม่
 * - limit                 : จำนวน Request สูงสุดที่อนุญาตต่อ 1 IP ภายในช่วงเวลา windowMs
 * - standardHeaders       : true = ส่ง Header มาตรฐาน (RateLimit-Limit, RateLimit-Remaining, RateLimit-Reset) กลับให้ Client
 * - legacyHeaders         : false = ปิด Header รุ่นเก่า (X-RateLimit-*) ที่ไม่ใช้แล้ว
 * - skip                  : ฟังก์ชัน (req) => boolean ถ้าคืน true จะข้ามไม่นับโควตา (เช่น ข้าม /health)
 * - skipSuccessfulRequests: true = ไม่นับคำขอที่ตอบสำเร็จ (< 400) นับเฉพาะครั้งที่ผิดพลาด (เหมาะกับ Login กัน Brute-Force)
 * - message               : ข้อมูล JSON ที่ส่งกลับเมื่อยิงเกินโควตา (HTTP 429 Too Many Requests)
 */

export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 200,
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => req.path === "/health",
  message: {
    success: false,
    message: "Too many requests, please try again later.",
  },
});

// Auth > Register,Auth
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests, please try again later.",
  },
});

// Upload Image
export const uploadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests, please try again later.",
  },
});
