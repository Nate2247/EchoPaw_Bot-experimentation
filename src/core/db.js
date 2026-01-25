// db.js
import { PrismaClient } from '@prisma/client';

// Initialize the Prisma client
const prisma = new PrismaClient();

// Export it so you can use it in your bot
export default prisma;
