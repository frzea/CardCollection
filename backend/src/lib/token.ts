import jwt from "jsonwebtoken";
import { z } from "zod";
import { config } from "../config.js";

const ACCESS_TOKEN_TTL = "7d";

const payloadSchema = z.object({
  sub: z.coerce.number().int().positive(),
  role: z.number().int(),
});

export type TokenUser = { id: number; role: number };

export function signAccessToken(user: { id: number; roleId: number }) {
  return jwt.sign(
    { sub: String(user.id), role: user.roleId }, // payload: кто и с какой ролью
    config.JWT_SECRET, // подпись секретом
    { expiresIn: ACCESS_TOKEN_TTL }, // jwt сам добавит exp
  );
}

// Возвращает пользователя из токена или null, если токен битый, чужой или просрочен
export function verifyAccessToken(token: string): TokenUser | null {
  try {
    const payload = payloadSchema.parse(jwt.verify(token, config.JWT_SECRET));
    return { id: payload.sub, role: payload.role };
  } catch {
    return null;
  }
}
