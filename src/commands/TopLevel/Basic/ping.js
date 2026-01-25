import { SlashCommandBuilder } from 'discord.js';
import { messages } from '../../../core/messages.js';

export const data = new SlashCommandBuilder()
    .setName('ping') // slash command name (all lowercase)
    .setDescription(`Gets EchoPaw's latency to the Discord server.`);

export async function execute(interaction) {
    // Respond in italics for EchoPaw's style
    await interaction.reply(messages.echoPing(interaction));
}