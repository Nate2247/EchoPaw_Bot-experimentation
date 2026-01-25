import prisma from '../../../core/db.js';
import { SlashCommandBuilder } from 'discord.js';
import { messages } from '../../../core/messages.js';

export const data = new SlashCommandBuilder()
    .setName('list-dens')
    .setDescription("List all of EchoPaw's dens in this server.");

export async function execute(interaction) {
    const dens = await prisma.echoDens.findMany({
        where: { guildId: interaction.guildId }
    });

    if (dens.length === 0) {
        return interaction.reply({
            content: messages.noDens,
            flags: MessageFlags.Ephemeral
        });
    }

    const denList = dens.map(d => `<#${d.channelId}>`).join('\n');
    const header = dens.length === 1
        ? messages.listOneDen
        : messages.listManyDens;

    return interaction.reply({
        content: `${header}\n${denList}`,
        flags: MessageFlags.Ephemeral
    });
}
