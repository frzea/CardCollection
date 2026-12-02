import { prisma } from "../src/db/index.js";
import { getProgress } from "../src/services/progress.servise.js";

const user = await prisma.user.findUnique({ where: { login: "test" } });
if (!user) {
  console.error("Нет пользователя test. Сначала запусти: npm run db:seed");
  process.exit(1);
}

console.table(await getProgress(user.id));
await prisma.$disconnect();
