import { prisma } from "../src/db/index.js";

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

console.log("Роли созданы");
await prisma.$disconnect();
