import { prisma } from "../db/index.js";
import { HttpError } from "../lib/http-error.js";
import { FOREIGN_KEY_VIOLATION, isPrismaError, RECORD_NOT_FOUND } from "../lib/prisma-error.js";

import type { Collection } from "../generated/prisma/client.js";
import { CreateCollectionInput, UpdateCollectionInput } from "../schemas/colection.js";

function toDto(row: Collection) {
  return {
    id: row.id,
    manhwaId: row.manhwaId,
    title: row.title,
    description: row.description,
    releaseDate: row.releaseDate.toISOString().slice(0, 10),
    cards: row.cardsTotal,
    image: row.image,
  };
}

function toColumns(data: UpdateCollectionInput) {
  return {
    title: data.title,
    description: data.description,
    releaseDate: data.releaseDate ? new Date(data.releaseDate) : undefined,
    cardsTotal: data.cards,
    image: data.image,
  };
}

export async function listCollections(manhwaId?: number) {
  const rows = await prisma.collection.findMany({ where: { manhwaId }, orderBy: [{ releaseDate: "asc" }, { id: "asc" }] });
  return rows.map(toDto);
}

export async function getCollections(id: number) {
  const row = await prisma.collection.findUnique({ where: { id } });
  if (!row) throw new HttpError(404, "Collection not found!");

  return toDto(row);
}

export async function createCollections(data: CreateCollectionInput) {
  try {
    const row = await prisma.collection.create({
      data: {
        ...toColumns(data),
        manhwaId: data.manhwaId,
        title: data.title,
        releaseDate: new Date(data.releaseDate),
        cardsTotal: data.cards,
      },
    });
    return toDto(row);
  } catch (err) {
    if (isPrismaError(err, FOREIGN_KEY_VIOLATION)) throw new HttpError(400, "Manhwa not found", "manhwaId");
    throw err;
  }
}

export async function updateCollections(id: number, data: UpdateCollectionInput) {
  // Нельзя сделать карточек «всего» меньше, чем уже добавлено
  if (data.cards !== undefined) {
    const added = await prisma.card.count({ where: { collectionId: id } });
    if (added > data.cards) {
      throw new HttpError(409, `Collection already has ${added} cards`, "cards");
    }
  }

  try {
    const row = await prisma.collection.update({ where: { id }, data: toColumns(data) });
    return toDto(row);
  } catch (err) {
    if (isPrismaError(err, RECORD_NOT_FOUND)) throw new HttpError(404, "Collection not found");
    throw err;
  }
}

export async function daleteCollections(id: number) {
  try {
    await prisma.collection.delete({ where: { id } });
  } catch (err) {
    if (isPrismaError(err, RECORD_NOT_FOUND)) throw new HttpError(404, "Collection not found");
    if (isPrismaError(err, FOREIGN_KEY_VIOLATION)) throw new HttpError(409, "Collection has cards");

    throw err;
  }
}
