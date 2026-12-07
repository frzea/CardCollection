import type { Request, Response } from "express";
import { createCollectionSchema, listQuerySchema, updateCollectionSchema } from "../schemas/colection.js";
import { idParamSchema } from "../schemas/common.js";
import * as collectionService from "../services/collection.service.js";

export async function list(req: Request, res: Response) {
  const { manhwaId } = listQuerySchema.parse(req.query);
  res.json(await collectionService.listCollections(manhwaId));
}

export async function getOne(req: Request, res: Response) {
  const { id } = idParamSchema.parse(req.params);
  res.json(await collectionService.getCollections(id));
}

export async function create(req: Request, res: Response) {
  const data = createCollectionSchema.parse(req.body);
  res.status(201).json(await collectionService.createCollections(data));
}

export async function update(req: Request, res: Response) {
  const { id } = idParamSchema.parse(req.params);
  const data = updateCollectionSchema.parse(req.body);
  res.json(await collectionService.updateCollections(id, data));
}

export async function remove(req: Request, res: Response) {
  const { id } = idParamSchema.parse(req.params);
  await collectionService.daleteCollections(id);
  res.json(204);
}
