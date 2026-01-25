import { SlashCommandBuilder } from 'discord.js';
import { messages } from '../../../core/messages.js';

export const data = new SlashCommandBuilder()
    .setName('verscheck')
    .setDescription('Check version of experimental build.');

export async function execute(interaction) {
    if (interaction.replied || interaction.deferred) {
        await interaction.followUp({ content: messages.versCheck, ephemeral: true });
    } else {
        await interaction.reply({ content: messages.versCheck, ephemeral: true });
    }
}
