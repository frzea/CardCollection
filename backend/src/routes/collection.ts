import { Router } from "express";
import * as colectionController from "../controllers/collection.controller.js";
import { requireAdmin } from "../middleware/auth.js";

export const collectionRouter = Router();

collectionRouter.get("/", colectionController.list);
collectionRouter.get("/:id", colectionController.getOne);
collectionRouter.post("/", requireAdmin, colectionController.create);
collectionRouter.patch("/:id", requireAdmin, colectionController.update);
collectionRouter.delete("/:id", requireAdmin, colectionController.remove);
