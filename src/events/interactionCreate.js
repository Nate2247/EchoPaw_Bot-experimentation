import prisma from '../core/db.js';
import { MessageFlags } from 'discord.js';
import { messages } from '../core/messages.js';

export default async function interactionCreate(interaction, client) {
    if (!interaction.isChatInputCommand()) return;
    if (!client) {
        console.error("interactionCreate called without client.");
        return;
    }

    const command = client.commands.get(interaction.commandName);
    if (!command) return;

    try {
        // --- DENS CHECK ---
        const dens = await prisma.echoDens.findMany({
            where: { guildId: interaction.guildId }
        });

        // No dens yet: only /set-echopaws-den allowed
        if (!dens.length && interaction.commandName !== 'set-echopaws-den') {
            return interaction.reply({
                content: messages.denNotSet,
                flags: MessageFlags.Ephemeral
            });
        }

        // Dens exist: only respond in a den
        if (dens.length && !dens.some(d => d.channelId === interaction.channelId)) {
            return interaction.reply({
                content: messages.denRestricted,
                flags: MessageFlags.Ephemeral
            });
        }

        // Execute the command
        await command.execute(interaction);

    } catch (err) {
        console.error(`Error executing ${interaction.commandName}:`, err);
        const content = messages.errorGeneric;
        if (interaction.replied || interaction.deferred) {
            await interaction.followUp({ content, flags: MessageFlags.Ephemeral });
        } else {
            await interaction.reply({ content, flags: MessageFlags.Ephemeral });
        }
    }
}
