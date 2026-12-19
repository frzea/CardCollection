import type { Request, Response } from "express";
import { HttpError } from "../lib/http-error.js";

// Файл уже сохранил multer. Отдаём путь, который приложение запишет в карточку
export async function uploadImage(req: Request, res: Response) {
  if (!req.file) throw new HttpError(400, "No file uploaded", "file");
  res.status(201).json({ path: `/images/uploads/${req.file.filename}` });
}
