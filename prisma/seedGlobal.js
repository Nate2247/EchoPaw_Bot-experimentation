// prisma/seedGlobals.js
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function seedGlobals(interaction) {
  await seedGlobalClans();
  await seedGlobalCatRoles();
}

export async function seedGlobalClans() {
  // -------------------------------
  // Canon Global Clans (including Loner)
  // -------------------------------
  const globalClans = [
    "ThunderClan",
    "RiverClan",
    "WindClan",
    "ShadowClan",
    "SkyClan",
    "Tribe of Rushing Water",
    "Kittypet",
    "Loner" // default placeholder for clanless cats
  ];

  for (const name of globalClans) {
    const existing = await prisma.globalClan.findUnique({
      where: { name }
    });

    if (!existing) {
      await prisma.globalClan.create({ data: { name } });
      console.log(`🟢 Global clan created: ${name}`);
    } else {
      console.log(`✅ Global clan already exists: ${name}`);
    }
  }
}
export async function seedGlobalCatRoles() {
  // -------------------------------
  // Global Cat Roles (Clan + Distinct Tribe)
  // -------------------------------
  // Clan roles
  const clanRoles = [
    "Leader",
    "Deputy",
    "Medicine Cat",
    "Medicine Cat Apprentice",
    "Warrior",
    "Apprentice",
    "Elder",
    "Queen",
    "Kit",
    "Rogue",
    "Loner"
  ];

  // Distinct Tribe of Rushing Water roles (excluding duplicates)
  const tribeRoles = [
    "Healer",
    "Prey-Hunter",
    "Cave-Guard",
    "To-Be",
    "Kit-Mother"
  ];

  const allRoles = [...clanRoles, ...tribeRoles];

  for (const name of allRoles) {
    const existing = await prisma.globalCatRole.findUnique({ where: { name } });

    if (!existing) {
      await prisma.globalCatRole.create({ data: { name } });
      console.log(`🟢 Global role created: ${name}`);
    } else {
      console.log(`✅ Global role already exists: ${name}`);
    }
  }

  console.log("✅ Global clans and roles (including distinct Tribe roles) are up-to-date!");
}

// Run immediately if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  seedGlobals()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
}
