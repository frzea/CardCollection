import type { NextFunction, Request, Response } from "express";
import { HttpError } from "../lib/http-error.js";
import { verifyAccessToken } from "../lib/token.js";

export const ADMIN_ROLE = 1;

// Пропускает дальше только запросы с правильным токеном в "Authorization: Bearer <токен>"
export function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization ?? "";
  const token = header.startsWith("Bearer ") ? header.slice("Bearer ".length) : null;

  const user = token ? verifyAccessToken(token) : null;
  if (!user) throw new HttpError(401, "Autorization required");

  req.user = user;
  next();
}

// Ставится ПОСЛЕ requireAuth: пропускает только админа
export function requireAdmin(req: Request, _res: Response, next: NextFunction) {
  if (req.user?.role !== ADMIN_ROLE) throw new HttpError(403, "Admins only!");
  next();
}

// Достаёт пользователя в контроллере. Если забыли requireAuth на маршруте — сразу видно
export function currentUser(req: Request) {
  if (!req.user) throw new HttpError(401, "Autorization required");
  return req.user;
}
