import bcrypt from "bcryptjs";
import { prisma } from "../db/index.js";
import type { User } from "../generated/prisma/client.js";
import { HttpError } from "../lib/http-error.js";
import { isPrismaError, UNIQUE_VIOLATION } from "../lib/prisma-error.js";
import { signAccessToken } from "../lib/token.js";
import { LoginInput, RegisterInput } from "../schemas/auth.js";

// Наружу — только безопасные поля. passwordHash никогда не уходит клиенту
function toUserDto(row: User) {
  return { id: row.id, name: row.name, role: row.roleId };
}

function authResponse(row: User) {
  return { accessToken: signAccessToken(row), user: toUserDto(row) };
}

export async function register({ login, name, password }: RegisterInput) {
  const passwordHash = await bcrypt.hash(password, 10);

  try {
    // roleId не передаём: в базе default 2 (user). Админом через API не стать
    const row = await prisma.user.create({ data: { login, name, passwordHash } });
    return authResponse(row);
  } catch (err) {
    if (isPrismaError(err, UNIQUE_VIOLATION)) throw new HttpError(409, "Username is already taken", "login");
    throw err;
  }
}

export async function login({ login, password }: LoginInput) {
  const row = await prisma.user.findUnique({ where: { login } });
  // Одинаковый ответ, если нет логина или неверный пароль: не подсказываем, какие логины существуют
  if (!row || !(await bcrypt.compare(password, row.passwordHash))) {
    throw new HttpError(401, "Invalid login or password");
  }
  return authResponse(row);
}

export async function getMe(userId: number) {
  const row = await prisma.user.findUnique({ where: { id: userId } });

  if (!row) throw new HttpError(401, "User not found");
  return toUserDto(row);
}
