import prisma from '../../../core/db.js';
import { SlashCommandBuilder } from 'discord.js';
import { messages } from '../../../core/messages.js';

export const data = new SlashCommandBuilder()
    .setName('remove-echopaws-den')
    .setDescription("Remove this channel from EchoPaw's dens.");

export async function execute(interaction) {
    const existing = await prisma.echoDens.findFirst({
        where: { guildId: interaction.guildId, channelId: interaction.channelId }
    });

    if (!existing) {
        return interaction.reply({
            content: messages.notADen,
            flags: MessageFlags.Ephemeral
        });
    }

    await prisma.echoDens.delete({
        where: { id: existing.id }
    });

    return interaction.reply({
        content: messages.removeDen(interaction.channelId),
        flags: MessageFlags.Ephemeral
    });
}
