import type { NextFunction, Request, Response } from "express";
import multer from "multer";
import { z } from "zod";
import { HttpError } from "../lib/http-error.js";

// Обработчик ошибок — последним
export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction) {
  if (err instanceof HttpError) {
    res.status(err.status).json({ error: err.message, field: err.field });
    return;
  }

  if (err instanceof z.ZodError) {
    const issue = err.issues[0];
    res.status(400).json({ error: issue.message, field: issue.path[0] });
    return;
  }

  // Ошибки загрузки файла: слишком большой, не то поле формы и т.п.
  if (err instanceof multer.MulterError) {
    const message = err.code === "LIMIT_FILE_SIZE" ? "File is too large (max 5 MB)" : err.message;
    res.status(400).json({ error: message, field: "file" });
    return;
  }

  console.error(err); // неожиданная ошибка — в лог, клиенту без подробностей
  res.status(500).json({ error: "Internal server error" });
}
