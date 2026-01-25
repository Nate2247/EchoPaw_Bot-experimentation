import path from 'path';
import { loadCommands } from '../../handlers/loadCommands.js';
import { deployCommands } from '../../handlers/deploy.js';
import { setBotPresence } from '../../core/presence.js';
import { seedGlobals } from '../../../prisma/seedGlobal.js';

// src/events/client/onReady.js
export default async (client) => {
    console.log(`Logged in as ${client.user.tag}`);
    await seedGlobals();
    const commandsDir = path.join(process.cwd(), 'src/commands');
    const commands = await loadCommands(commandsDir, client);
    await deployCommands(commands, process.env.DEBUG === 'true', process.env.CLIENT_ID, process.env.GUILD_ID);
    setBotPresence(client, {
        status: process.env.BOT_STATUS,
        activity: process.env.BOT_ACTIVITY_TEXT,
        type: process.env.BOT_ACTIVITY_TYPE
    });
};
