import multer from "multer";
import fs from "node:fs";
import path from "node:path";
import { HttpError } from "./http-error.js";

// Папка public/ раздаётся наружу по адресу /images/... (см. app.ts)
export const PUBLIC_DIR = path.resolve("public");
const UPLOADS_DIR = path.join(PUBLIC_DIR, "images", "uploads");
fs.mkdirSync(UPLOADS_DIR, { recursive: true }); // создать папку, если её нет

const storage = multer.diskStorage({
  destination: UPLOADS_DIR,
  filename: (_req, file, cb) => {
    // Своё уникальное имя: имя от клиента может совпасть или содержать что угодно
    const ext = path.extname(file.originalname).toLowerCase() || ".jpg";
    cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`);
  },
});

export const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // максимум 5 МБ
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith("image/")) cb(null, true);
    else cb(new HttpError(400, "Only images can be uploaded", "file"));
  },
});
