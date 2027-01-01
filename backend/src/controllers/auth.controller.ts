import type { Request, Response } from "express";
import { currentUser } from "../middleware/auth.js";
import { loginSchema, refreshSchema, registerSchema } from "../schemas/auth.js";
import * as authService from "../services/auth.service.js";
import * as sessionService from "../services/session.service.js";

export async function register(req: Request, res: Response) {
  const data = registerSchema.parse(req.body);
  res.status(201).json(await authService.register(data));
}

export async function login(req: Request, res: Response) {
  const data = loginSchema.parse(req.body);
  res.json(await authService.login(data));
}

// Без access-токена: он мог уже истечь. Доказательство — сам refresh-токен
export async function refresh(req: Request, res: Response) {
  const { refreshToken } = refreshSchema.parse(req.body);
  res.json(await sessionService.refreshSession(refreshToken));
}

export async function me(req: Request, res: Response) {
  res.json(await authService.getMe(currentUser(req).id));
}

// Сервер пока ничего не хранит о входах — просто подтверждаем. Сессии будут на шаге 7
export async function logout(_req: Request, res: Response) {
  res.sendStatus(204);
}
