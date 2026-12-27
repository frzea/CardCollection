import jwt from "jsonwebtoken";
import crypto from "node:crypto";
import { z } from "zod";
import { config } from "../config.js";

const payloadSchema = z.object({
  sub: z.coerce.number().int().positive(),
  role: z.number().int(),
  sid: z.uuid(),
});

export type TokenUser = { id: number; role: number; sessionId: string };

export function signAccessToken(user: { id: number; roleId: number }, sessionId: string) {
  return jwt.sign(
    { sub: String(user.id), role: user.roleId, sid: sessionId }, // payload: кто и с какой ролью
    config.JWT_SECRET, // подпись секретом
    { expiresIn: config.ACCESS_TOKEN_TTL_SECONDS }, // jwt сам добавит exp
  );
}

// Возвращает пользователя из токена или null, если токен битый, чужой или просрочен
export function verifyAccessToken(token: string): TokenUser | null {
  try {
    const payload = payloadSchema.parse(jwt.verify(token, config.JWT_SECRET));
    return { id: payload.sub, role: payload.role, sessionId: payload.sid };
  } catch {
    return null;
  }
}

// ================= Refresh-токен (случайная строка, 30 дней) =================
// Формат: "<id сессии>.<секрет>". В базе храним только SHA-256 от секрета.

// 32 случайных байта → 43 символа. Подобрать невозможно
export function createRefreshSecret() {
  return crypto.randomBytes(32).toString("base64url");
}

// Быстрый хэш (не bcrypt): секрет и так случайный, а искать нужно точным сравнением
export function hashSecret(secter: string) {
  return crypto.createHash("sha256").update(secter).digest("hex");
}

export function buildRefreshToken(sessionId: string, secret: string) {
  return `${sessionId}.${secret}`;
}

// "<uuid>.<секрет>" → части, или null, если формат не тот
export function parceRefreshToken(token: string): { sessionId: string; secret: string } | null {
  const [sessionId, secret, ...rest] = token.split(".");
  if (rest.length > 0 || !secret || !z.ulid().safeParse(sessionId).success) return null;
  return { sessionId, secret };
}
