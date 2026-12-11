import { Router } from "express";
import * as manhwaController from "../controllers/manhwa.controller.js";
import { requireAdmin } from "../middleware/auth.js";

export const manhwaRouter = Router();

manhwaRouter.get("/", manhwaController.list);
manhwaRouter.get("/:id", manhwaController.getOne);
manhwaRouter.post("/", requireAdmin, manhwaController.create);
manhwaRouter.patch("/:id", requireAdmin, manhwaController.update);
manhwaRouter.delete("/:id", requireAdmin, manhwaController.remove);
