import type { Request, Response } from "express";
import { idParamSchema } from "../schemas/common.js";
import { createManhwaSchema, listQuerySchema, updateManhwaSchema } from "../schemas/manhwa.js";
import * as manhwaService from "../services/manhwa.service.js";

export async function list(req: Request, res: Response) {
  const { search } = listQuerySchema.parse(req.query);
  res.json(await manhwaService.listManhwa(search));
}

export async function getOne(req: Request, res: Response) {
  const { id } = idParamSchema.parse(req.params);
  res.json(await manhwaService.getManhwa(id));
}

export async function create(req: Request, res: Response) {
  const data = createManhwaSchema.parse(req.body);
  res.status(201).json(await manhwaService.createManhwa(data));
}

export async function update(req: Request, res: Response) {
  const { id } = idParamSchema.parse(req.params);
  const data = updateManhwaSchema.parse(req.body);
  res.json(await manhwaService.updateManhwa(id, data));
}

export async function remove(req: Request, res: Response) {
  const { id } = idParamSchema.parse(req.params);
  await manhwaService.deleteManhwa(id);
  res.sendStatus(204);
}
