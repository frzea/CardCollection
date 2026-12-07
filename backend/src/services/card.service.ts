import { prisma } from "../db/index.js";
import { Card } from "../generated/prisma/client.js";
import { HttpError } from "../lib/http-error.js";
import { FOREIGN_KEY_VIOLATION, isPrismaError, RECORD_NOT_FOUND, UNIQUE_VIOLATION } from "../lib/prisma-error.js";
import { CreateCardInput } from "../schemas/card.js";

function toDto(row: Card) {
  return {
    id: row.id,
    collectionId: row.collectionId,
    number: row.number,
    image: row.image,
  };
}

export async function listCard(collectionId?: number) {
  const row = await prisma.card.findMany({ where: { collectionId }, orderBy: [{ collectionId: "asc" }, { number: "asc" }] });
  return row.map(toDto);
}

export async function getCard(id: number) {
  const row = await prisma.card.findFirst({ where: { id } });
  if (!row) throw new HttpError(404, "Card not found!");
  return toDto(row);
}

export async function createCard({ collectionId, image }: CreateCardInput) {
  try {
    const row = await prisma.$transaction(async (tx) => {
      // 1. Блокируем строку коллекции до конца транзакции (как WITH (UPDLOCK) в MS SQL).
      //    Второй запрос на добавление в эту же коллекцию будет ждать здесь
      const locked = await tx.$queryRaw<{ cards_total: number }[]>`SELECT cards_total FROM collections WHERE id = ${collectionId} FOR UPDATE`;

      if (locked.length === 0) throw new HttpError(400, "Collection not found", "collectionId");

      // 2. Коллекция уже заполнена?
      const added = await tx.card.count({ where: { collectionId } });
      if (added >= locked[0].cards_total) throw new HttpError(409, "Collection is full");

      // 3. Следующий номер = максимальный + 1
      const last = await tx.card.aggregate({ where: { collectionId }, _max: { number: true } });
      const number = (last._max.number ?? 0) + 1;
      return tx.card.create({ data: { collectionId, number, image } });
    });
    return toDto(row);
  } catch (err) {
    if (isPrismaError(err, UNIQUE_VIOLATION)) throw new HttpError(409, "Card number is taken, try again");
    throw err;
  }
}

export async function deleteCard(id: number) {
  try {
    await prisma.card.delete({ where: { id } });
  } catch (err) {
    if (isPrismaError(err, RECORD_NOT_FOUND)) throw new HttpError(404, "Card not found");
    if (isPrismaError(err, FOREIGN_KEY_VIOLATION)) throw new HttpError(409, "Card is in users' collections");
    throw err;
  }
}
