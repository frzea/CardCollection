import { Prisma } from "../generated/prisma/client.js";

// Это ошибка Prisma с таким кодом?
export function isPrismaError(err: unknown, code: string): boolean {
  return err instanceof Prisma.PrismaClientKnownRequestError && err.code === code;
}

export const UNIQUE_VIOLATION = "P2002";
export const FOREIGN_KEY_VIOLATION = "P2003";
export const RECORD_NOT_FOUND = "P2025";
