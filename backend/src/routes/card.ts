import { Router } from "express";
import * as cardController from "../controllers/card.controller.js";
import { requireAdmin } from "../middleware/auth.js";

export const cardRouter = Router();

cardRouter.get("/", cardController.list);
cardRouter.get("/:id", cardController.getOne);
cardRouter.post("/", requireAdmin, cardController.create);
cardRouter.delete("/:id", requireAdmin, cardController.remove);
