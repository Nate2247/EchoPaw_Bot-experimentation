import prisma from '../core/db.js';
import { Prisma } from '@prisma/client';

class RepoError extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'RepoError';
    this.code = code;
  }
}

export { RepoError };

// Counts the number of server-specific clans for a guild
export async function countServerClans(guildId) {
  return prisma.serverClan.count({ where: { guildId } });
}

// Finds a global clan by its name
export async function findGlobalClanByName(name) {
  return prisma.globalClan.findFirst({ where: { name: { equals: name, mode: 'insensitive' } } });
}

// Finds a server-specific clan by its name
export async function findServerClanByName(guildId, name) {
  return prisma.serverClan.findFirst({ where: { guildId, customName: { equals: name, mode: 'insensitive' } } });
}

// Sets the visibility of global clans for a guild
export async function setGlobalClansVisibility(guildId, isVisible) {
  return prisma.guildSettings.upsert({
    where: { guildId },
    create: { guildId, useGlobalClans: isVisible },
    update: { useGlobalClans: isVisible }
  });
}

// Creates a new server-specific clan
export async function createServerClan({ guildId, name }) {
  // 1. enforce server limit
  const clanCount = await prisma.serverClan.count({ where: { guildId } });
  if (clanCount >= 6) {
    throw new RepoError('MAX_CLANS', 'max clans reached');
  }

  // 2. check against global clans for better UX (app-level check)
  const existingGlobal = await prisma.globalClan.findFirst({ where: { name: { equals: name, mode: 'insensitive' } } });
  if (existingGlobal) {
    throw new RepoError('GLOBAL_CONFLICT', existingGlobal.name);
  }

  // 3. try create and map unique-constraint errors
  try {
    const newClan = await prisma.serverClan.create({ data: { guildId, customName: name, isCustom: true } });
    return newClan;
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
      throw new RepoError('DUPLICATE_NAME', 'duplicate name');
    }
    throw err;
  }
}

// Retrieves guild settings
export async function getGuildSettings(guildId) {
  return prisma.guildSettings.findUnique({ where: { guildId } });
}

export async function listServerClans(guildId) {
  return prisma.serverClan.findMany({ where: { guildId, isCustom: true }, orderBy: { customName: 'asc' } });
}

export async function listGlobalClans() {
  return prisma.globalClan.findMany({ orderBy: { name: 'asc' } });
}

export async function findServerClanWithCats(guildId, name) {
  return prisma.serverClan.findFirst({
    where: { guildId, customName: { equals: name, mode: 'insensitive' } },
    include: { cats: true }
  });
}

export async function deleteServerClanById(id) {
  return prisma.serverClan.delete({ where: { id } });
}

export async function updateServerClanName({ guildId, oldName, newName }) {
  // 1. find existing custom server clan
  const serverClan = await prisma.serverClan.findFirst({
    where: { guildId, isCustom: true, customName: { equals: oldName, mode: 'insensitive' } }
  });

  if (!serverClan) {
    throw new RepoError('NOT_FOUND', 'server clan not found');
  }

  // 2. check duplicate server name
  const duplicateServer = await prisma.serverClan.findFirst({
    where: { guildId, isCustom: true, customName: { equals: newName, mode: 'insensitive' } }
  });
  if (duplicateServer) {
    throw new RepoError('DUPLICATE_NAME', 'duplicate name');
  }

  // 3. check against global clans
  const duplicateGlobal = await prisma.globalClan.findFirst({ where: { name: { equals: newName, mode: 'insensitive' } } });
  if (duplicateGlobal) {
    throw new RepoError('GLOBAL_CONFLICT', duplicateGlobal.name);
  }

  // 4. perform update
  try {
    const updated = await prisma.serverClan.update({ where: { id: serverClan.id }, data: { customName: newName } });
    return updated;
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
      throw new RepoError('DUPLICATE_NAME', 'duplicate name');
    }
    throw err;
  }
}
