import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // --- Users ---
  const users = await prisma.user.createMany({
    data: [
      { name: "Organizer1", email: "org1@example.com", password: "pass123", role: "organizer" },
      { name: "Organizer2", email: "org2@example.com", password: "pass123", role: "organizer" },
      { name: "User1", email: "user1@example.com", password: "pass123", role: "participant" },
      { name: "User2", email: "user2@example.com", password: "pass123", role: "participant" },
      { name: "User3", email: "user3@example.com", password: "pass123", role: "participant" },
      { name: "User4", email: "user4@example.com", password: "pass123", role: "participant" },
      { name: "User5", email: "user5@example.com", password: "pass123", role: "participant" },
    ],
  });

  // --- Competitions ---
  const competitions = await prisma.competition.createMany({
    data: [
      { title: "Competition 1", description: "Desc 1", capacity: 10, regDeadline: new Date("2025-12-31") },
      { title: "Competition 2", description: "Desc 2", capacity: 15, regDeadline: new Date("2025-12-31") },
      { title: "Competition 3", description: "Desc 3", capacity: 20, regDeadline: new Date("2025-12-31") },
      { title: "Competition 4", description: "Desc 4", capacity: 25, regDeadline: new Date("2025-12-31") },
      { title: "Competition 5", description: "Desc 5", capacity: 30, regDeadline: new Date("2025-12-31") },
    ],
  });

  console.log("Seed data inserted!");
}

main()
  .catch((e) => console.error(e))
  .finally(async () => await prisma.$disconnect());
