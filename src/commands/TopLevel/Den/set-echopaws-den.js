import prisma from '../../../core/db.js';
import { SlashCommandBuilder } from 'discord.js';
import { messages } from '../../../core/messages.js';

export const data = new SlashCommandBuilder()
    .setName('set-echopaws-den')
    .setDescription("Set this channel as EchoPaw's den.");

export async function execute(interaction) {
    const existing = await prisma.echoDens.findFirst({
        where: { guildId: interaction.guildId, channelId: interaction.channelId }
    });

    if (existing) {
        return interaction.reply({
            content: messages.denExists,
            flags: MessageFlags.Ephemeral
        });
    }

    await prisma.echoDens.create({
        data: {
            guildId: interaction.guildId,
            channelId: interaction.channelId
        }
    });

    return interaction.reply({
        content: messages.setnewDen(interaction.channelId),
    });
}
