import type { Request, Response } from "express";
import { currentUser } from "../middleware/auth.js";
import { loginSchema, registerSchema } from "../schemas/auth.js";
import * as authService from "../services/auth.service.js";

export async function register(req: Request, res: Response) {
  const data = registerSchema.parse(req.body);
  res.sendStatus(201).json(await authService.register(data));
}

export async function login(req: Request, res: Response) {
  const data = loginSchema.parse(req.body);
  res.json(await authService.login(data));
}

export async function me(req: Request, res: Response) {
  res.json(await authService.getMe(currentUser(req).id));
}

// Сервер пока ничего не хранит о входах — просто подтверждаем. Сессии будут на шаге 7
export async function logout(_req: Request, res: Response) {
  res.sendStatus(204);
}
