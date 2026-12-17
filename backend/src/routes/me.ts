import { Router } from "express";
import * as meController from "../controllers/me.controller.js";

export const meRouter = Router();

meRouter.get("/card/", meController.listCards);
meRouter.post("/cards/:cardId", meController.addCard);
meRouter.delete("/cards/:cardId", meController.removeCard);
meRouter.get("/manhwas", meController.listManhwas);

export const userCardsRouter = Router();
userCardsRouter.get("/", meController.listCards);
