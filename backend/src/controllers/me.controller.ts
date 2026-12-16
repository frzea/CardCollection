import type { Request, Response } from "express";
import { currentUser } from "../middleware/auth.js";
import { cardIdParamSchema } from "../schemas/me.js";
import * as meService from "../services/me.service.js";

export async function listCards(req: Request, res: Response) {
  res.json(await meService.listMyManhwas(currentUser(req).id));
}

export async function addCard(req: Request, res: Response) {
  const { cardId } = cardIdParamSchema.parse(req.params);
  const row = await meService.addCard(currentUser(req).id, cardId);
  res.status(row.count === 1 ? 201 : 200).json(row); // первая копия — создана строка
}

export async function removeCard(req: Request, res: Response) {
  const { cardId } = cardIdParamSchema.parse(req.params);
  const row = await meService.removeCard(currentUser(req).id, cardId);
  if (row) res.json(row);
  else res.sendStatus(204); // удалили последнюю копию
}

export async function listManhwas(req: Request, res: Response) {
  res.json(await meService.listMyManhwas(currentUser(req).id));
}
