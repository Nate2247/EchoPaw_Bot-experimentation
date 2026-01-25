import { REST, Routes } from 'discord.js';

export async function deployCommands(commands, debug, clientId, testGuildId) {
    const rest = new REST({ version: '10' }).setToken(process.env.BOT_TOKEN);

    try {
        if (debug) {
            console.log("DEBUG MODE: Clearing commands in test guild...");
            await rest.put(Routes.applicationGuildCommands(clientId, testGuildId), { body: [] });

            console.log("DEBUG MODE: Clearing global commands...");
            await rest.put(Routes.applicationCommands(clientId), { body: [] });

            console.log("DEBUG MODE: Deploying commands to test guild...");
            await rest.put(Routes.applicationGuildCommands(clientId, testGuildId), { body: commands });

            console.log("DEBUG MODE: Commands deployed successfully. Skipping global deploy to avoid duplicates.");
            return; // Stop here to prevent double deployment
        } else {
            console.log(`Deploying ${commands.length} global commands...`);
            await rest.put(Routes.applicationCommands(clientId), { body: commands });
            console.log("Global commands deployed successfully.");
        }

    } catch (err) {
        console.error("Error deploying commands:", err);
    }
}
