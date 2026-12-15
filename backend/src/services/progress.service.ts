import { prisma } from "../db/index.js";

type ProgressRow = {
  id: number;
  title: string;
  total: number;
  collected: number;
};

// Прогресс пользователя по каждому тайтлу одним запросом
export async function getProgress(userId: number) {
  return prisma.$queryRaw<ProgressRow[]>`
    SELECT m.id,
           m.title_romaji     AS title,
           COUNT(c.id)::int   AS total,
           COUNT(uc.id)::int  AS collected
    FROM manhwa m
    JOIN collections col ON col.manhwa_id = m.id
    JOIN cards c         ON c.collection_id = col.id
    LEFT JOIN user_cards uc
           ON uc.card_id = c.id
          AND uc.user_id = ${userId}
    GROUP BY m.id, m.title_romaji
    ORDER BY m.title_romaji
  `;
}
