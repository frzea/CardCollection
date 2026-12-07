import { Router } from "express";
import * as cardController from "../controllers/card.controller.js";

export const cardRouter = Router();

cardRouter.get("/", cardController.list);

cardRouter.get("/:id", cardController.getOne);

cardRouter.post("/", cardController.create);

cardRouter.delete("/:id", cardController.remove);
