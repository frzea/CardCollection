import { Router } from "express";
import * as uploadController from "../controllers/upload.controller.js";
import { upload } from "../lib/upload.js";
import { requireAdmin } from "../middleware/auth.js";

export const uploadRouter = Router();

// "file" — имя поля формы, так его отправляет приложение (fieldName: "file")
uploadRouter.post("/", requireAdmin, upload.single("file"), uploadController.uploadImage);
