import { config } from "../config.js";
import { prisma } from "../db/index.js";
import { HttpError } from "../lib/http-error.js";
import { buildRefreshToken, createRefreshSecret, hashSecret, parseRefreshToken, signAccessToken } from "../lib/token.js";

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

// POST /auth/refresh: старый refresh-токен → новая пара токенов (старый больше не работает)
export async function refreshSession(refreshToken: string) {
  const parsed = parseRefreshToken(refreshToken);
  if (!parsed) throw new HttpError(401, "Invalid refresh token");
  const { sessionId, secret } = parsed;

  const now = new Date();
  const newSecret = createRefreshSecret();

  // 1. Ротация одной атомарной командой: меняем хэш, только если прислали
  //    ТЕКУЩИЙ токен живой сессии. Два одновременных запроса не пройдут оба
  const rotated = await prisma.session.updateMany({
    where: {
      id: sessionId,
      tokenHash: hashSecret(secret),
      revokedAt: null,
      expiresAt: { gt: now },
    },
    data: {
      tokenHash: hashSecret(newSecret),
      lastUsedAt: now,
      expiresAt: refreshExpiresAt(), // активный пользователь не вылетает через 30 дней
    },
  });

  if (rotated.count === 0) {
    // 2. Не получилось. Разбираемся почему
    const session = await prisma.session.findUnique({ where: { id: sessionId } });
    const alive = session && !session.revokedAt && session.expiresAt > now;

    if (alive) {
      // Сессия живая, но прислали НЕ текущий токен → этим токеном уже обновлялись.
      // Значит, им пользуются двое: настоящий пользователь и вор. Выкидываем всех
      await prisma.session.updateMany({
        where: { userId: session.userId, revokedAt: null },
        data: { revokedAt: now },
      });
      console.warn(`Refresh token reuse: user ${session.userId}, session ${sessionId}. All sessions revoked`);
    }
    throw new HttpError(401, "Invalid refresh token");
  }

  // 3. Новый access-токен. Роль берём свежую из базы
  const session = await prisma.session.findUniqueOrThrow({
    where: { id: sessionId },
    include: { user: { select: { id: true, roleId: true } } },
  });

  return {
    accessToken: signAccessToken(session.user, sessionId),
    refreshToken: buildRefreshToken(sessionId, newSecret),
  };
}
