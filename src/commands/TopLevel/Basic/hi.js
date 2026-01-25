import { SlashCommandBuilder } from 'discord.js';
import { messages } from '../../../core/messages.js';

export const data = new SlashCommandBuilder()
    .setName('hi') // slash command name (all lowercase)
    .setDescription('EchoPaw says hello!');

export async function execute(interaction) {
    // Respond in italics for EchoPaw's style
    await interaction.reply(messages.echoHi(interaction.user.username));
}
