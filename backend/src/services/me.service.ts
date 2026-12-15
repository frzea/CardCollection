import { prisma } from "../db/index.js";
import type { Prisma } from "../generated/prisma/client.js";
import { HttpError } from "../lib/http-error.js";
import { FOREIGN_KEY_VIOLATION, isPrismaError } from "../lib/prisma-error.js";

// Что подтянуть вместе со строкой user_cards: коллекцию и манхву карточки (одним запросом)
const withCardInfo = {
  card: { select: { collectionId: true, collection: { select: { manhwaId: true } } } },
} satisfies Prisma.UserCardInclude;

type UserCardRow = Prisma.UserCardGetPayload<{ include: typeof withCardInfo }>;

// Как тип UserCard во фронте: collectionId и manhwaId берём через связи, в таблице их нет
function toDto(row: UserCardRow) {
  return {
    id: row.id,
    userId: row.userId,
    cardId: row.cardId,
    collectionId: row.card.collectionId,
    manhwaId: row.card.collection.manhwaId,
    count: row.count,
  };
}

export async function addCard(userId: number, cardId: number) {
  try {
    await prisma.userCard.upsert({
      where: { userId_cardId: { userId, cardId } },
      create: { userId, cardId },
      update: { count: { increment: 1 } },
    });
  } catch (err) {
    if (isPrismaError(err, FOREIGN_KEY_VIOLATION)) throw new HttpError(404, "Card not find");
    throw err;
  }

  const row = await prisma.userCard.findUniqueOrThrow({
    where: { userId_cardId: { userId, cardId } },
    include: withCardInfo,
  });

  return toDto(row);
}

export async function removeCard(userId: number, cardId: number) {
  const decremented = await prisma.userCard.updateMany({
    where: { userId, cardId, count: { gt: 1 } },
    data: { count: { decrement: 1 } },
  });

  if (decremented.count === 1) {
    const row = await prisma.userCard.findUnique({
      where: { userId_cardId: { userId, cardId } },
      include: withCardInfo,
    });
    return row ? toDto(row) : null;
  }

  const deleted = await prisma.userCard.deleteMany({
    where: { userId, cardId, count: 1 },
  });
  if (deleted.count === 0) throw new HttpError(404, "You don't have this cerd");
  return null;
}
