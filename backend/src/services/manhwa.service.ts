import { prisma } from "../db/index.js";
import type { Manhwa } from "../generated/prisma/client.js";
import { HttpError } from "../lib/http-error.js";
import { FOREIGN_KEY_VIOLATION, isPrismaError, RECORD_NOT_FOUND, UNIQUE_VIOLATION } from "../lib/prisma-error.js";
import { CreateManhwaInput, UpdateManhwaInput } from "../schemas/manhwa.js";

// строка из базы → объект для приложения
export function toDto(row: Manhwa) {
  return {
    id: row.id,
    title: { romaji: row.titleRomaji, english: row.titleEnglish },
    description: row.description,
    coverImage: { large: row.coverImage },
    genres: row.genres,
    averageScore: row.averageScore,
    episodes: row.episodes,
  };
}

// объект из запроса → колонки базы (только те поля, что пришли)
function toColumns(data: UpdateManhwaInput) {
  return {
    titleRomaji: data.title?.romaji,
    titleEnglish: data.title?.english,
    description: data.description,
    coverImage: data.coverImage?.large,
    genres: data.genres,
    averageScore: data.averageScore,
    episodes: data.episodes,
  };
}

export async function listManhwa(search?: string) {
  const rows = await prisma.manhwa.findMany({
    where: search
      ? {
          OR: [{ titleRomaji: { contains: search, mode: "insensitive" } }, { titleEnglish: { contains: search, mode: "insensitive" } }],
        }
      : undefined,
    orderBy: { titleRomaji: "asc" },
  });
  return rows.map(toDto);
}

export async function getManhwa(id: number) {
  const row = await prisma.manhwa.findUnique({ where: { id } });
  if (!row) throw new HttpError(404, "Not found manhwa!");

  return toDto(row);
}

export async function createManhwa(data: CreateManhwaInput) {
  try {
    const row = await prisma.manhwa.create({ data: { ...toColumns(data), titleRomaji: data.title.romaji } });
    return toDto(row);
  } catch (err) {
    if (isPrismaError(err, UNIQUE_VIOLATION)) throw new HttpError(409, "Manhwa already exists");
    throw err;
  }
}

export async function updateManhwa(id: number, data: UpdateManhwaInput) {
  try {
    const row = await prisma.manhwa.update({ where: { id }, data: toColumns(data) });
    return toDto(row);
  } catch (err) {
    if (isPrismaError(err, RECORD_NOT_FOUND)) throw new HttpError(404, "Manhwa not found");
    if (isPrismaError(err, UNIQUE_VIOLATION)) throw new HttpError(409, "Manhwa already exists");
    throw err;
  }
}

export async function deleteManhwa(id: number) {
  try {
    await prisma.manhwa.delete({ where: { id } });
  } catch (err) {
    if (isPrismaError(err, RECORD_NOT_FOUND)) throw new HttpError(404, "Manhwa not found");
    if (isPrismaError(err, FOREIGN_KEY_VIOLATION)) throw new HttpError(409, "Manhwa has collections");
    throw err;
  }
}
