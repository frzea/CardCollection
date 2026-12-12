import bcrypt from "bcryptjs";
import { prisma } from "../src/db/index.js";

// ---------- 1. Роли: нужны всегда ----------
const roles = [
  { id: 1, name: "admin" },
  { id: 2, name: "user" },
];

for (const role of roles) {
  await prisma.role.upsert({
    where: { id: role.id },
    update: { name: role.name },
    create: role,
  });
}
console.log("Роли готовы");

// ---------- 2. Тестовые данные для разработки ----------

// Тестовые пользователи. Пароли только для разработки!
// update тоже меняет хэш: так seed починит старую заглушку "not-a-real-hash"
const testPassword = await bcrypt.hash("test123", 10);
const user = await prisma.user.upsert({
  where: { login: "test" },
  update: { passwordHash: testPassword },
  create: { login: "test", name: "Test User", passwordHash: testPassword },
});

const adminPassword = await bcrypt.hash("admin123", 10);
await prisma.user.upsert({
  where: { login: "admin" },
  update: { passwordHash: adminPassword, roleId: 1 },
  create: { login: "admin", name: "Admin", passwordHash: adminPassword, roleId: 1 },
});
// Создаёт манхву + одну коллекцию + карточки. Если что-то уже есть, не дублирует.
async function seedManhwa(title: string, collectionTitle: string, cardsTotal: number) {
  let manhwa = await prisma.manhwa.findFirst({
    where: { titleRomaji: { equals: title, mode: "insensitive" } },
  });
  if (!manhwa) manhwa = await prisma.manhwa.create({ data: { titleRomaji: title } });
  const manhwaId = manhwa.id;

  let collection = await prisma.collection.findFirst({
    where: { manhwaId, title: collectionTitle },
  });
  if (!collection) {
    collection = await prisma.collection.create({
      data: { manhwaId, title: collectionTitle, releaseDate: new Date("2024-01-01"), cardsTotal },
    });
  }
  const collectionId = collection.id;

  // Карточки №1..cardsTotal. skipDuplicates = ON CONFLICT DO NOTHING
  await prisma.card.createMany({
    data: Array.from({ length: cardsTotal }, (_, i) => ({
      collectionId,
      number: i + 1,
      image: `https://example.com/${manhwaId}-${i + 1}.png`,
    })),
    skipDuplicates: true,
  });

  return collectionId;
}

const soloLevelingId = await seedManhwa("Solo Leveling", "Season 1", 5);
await seedManhwa("Tower of God", "Season 1", 3);

// У пользователя test есть Solo Leveling №1 (1 шт.) и №2 (3 шт.)
const owned = await prisma.card.findMany({
  where: { collectionId: soloLevelingId, number: { in: [1, 2] } },
});
await prisma.userCard.createMany({
  data: owned.map((card) => ({
    userId: user.id,
    cardId: card.id,
    count: card.number === 2 ? 3 : 1,
  })),
  skipDuplicates: true,
});

console.log("Тестовые данные готовы");
await prisma.$disconnect();
