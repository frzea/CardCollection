import { config } from "../config.js";
import { prisma } from "../db/index.js";
import { buildRefreshToken, createRefreshSecret, hashSecret, signAccessToken } from "../lib/token.js";

const DAY_MS = 24 * 60 * 60 * 1000;

// Когда истечёт refresh-токен, выданный сейчас
function refreshExpiresAt() {
  return new Date(Date.now() + config.REFRESH_TOKEN_TTL_DAYS * DAY_MS);
}

// Вход или регистрация: новая сессия + пара токенов
export async function startSession(user: { id: number; roleId: number }, device?: string) {
  const secret = createRefreshSecret();

  const session = await prisma.session.create({
    data: {
      userId: user.id,
      tokenHash: hashSecret(secret),
      device,
      expiresAt: refreshExpiresAt(),
    },
  });

  return {
    accessToken: signAccessToken(user, session.id),
    refreshToken: buildRefreshToken(session.id, secret), // сам секрет — только клиенту
  };
}
