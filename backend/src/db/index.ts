import { PrismaPg } from "@prisma/adapter-pg";
import { config } from "../config.js";
import { PrismaClient } from "../generated/prisma/client.js";

// options: каждое соединение работает в UTC. Prisma с адаптером pg
// неправильно читает и пишет даты, если часовой пояс базы не UTC
const adapter = new PrismaPg({ connectionString: config.DATABASE_URL, options: "-c TimeZone=UTC" });
export const prisma = new PrismaClient({ adapter });
