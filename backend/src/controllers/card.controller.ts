import type { Request, Response } from "express";
import { createCardSchema, listQuerySchema } from "../schemas/card.js";
import { idParamSchema } from "../schemas/common.js";
import * as cardService from "../services/card.service.js";

export async function list(req: Request, res: Response) {
  const { collectionId } = listQuerySchema.parse(req.query);
  res.json(await cardService.listCard(collectionId));
}

export async function getOne(req: Request, res: Response) {
  const { id } = idParamSchema.parse(req.params);
  res.json(await cardService.getCard(id));
}

export async function create(req: Request, res: Response) {
  const data = createCardSchema.parse(req.body);
  res.status(201).json(await cardService.createCard(data));
}

export async function remove(req: Request, res: Response) {
  const { id } = idParamSchema.parse(req.params);
  await cardService.deleteCard(id);
  res.json(204);
}
