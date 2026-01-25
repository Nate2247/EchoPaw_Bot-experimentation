import 'dotenv/config';
import client from './core/client.js';
import interactionCreate from './events/interactionCreate.js';
import prisma from './core/db.js';
import path from 'path';
import { fileURLToPath } from 'url';
import onReady from './events/client/onReady.js';

// __dirname equivalent in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize commands collection
client.commands = new Map();

// Ready event
client.once('clientReady', () => onReady(client));

// Interaction handler
client.on('interactionCreate', async (interaction) => {
    try {
        await interactionCreate(interaction, client);
    } catch (err) {
        console.error('Error in interactionCreate:', err);
    }
});

// Login
client.login(process.env.BOT_TOKEN);

// Graceful Prisma disconnect
process.on('SIGINT', async () => {
    console.log('Disconnecting Prisma...');
    await prisma.$disconnect();
    process.exit(0);
});
process.on('SIGTERM', async () => {
    console.log('Disconnecting Prisma...');
    await prisma.$disconnect();
    process.exit(0);
});
