import { Router } from "express";
import * as colectionController from "../controllers/collection.controller.js";

export const collectionRouter = Router();

collectionRouter.get("/", colectionController.list);

collectionRouter.get("/:id", colectionController.getOne);

collectionRouter.post("/", colectionController.create);

collectionRouter.patch("/:id", colectionController.update);

collectionRouter.delete("/:id", colectionController.revove);
