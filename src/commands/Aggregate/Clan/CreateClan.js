import { PermissionsBitField, MessageFlags } from 'discord.js';
import { messages } from '../../../core/messages.js';
import { createServerClan, RepoError } from '../../../repos/clanRepo.js';

export const data = {
    name: 'create',
    description: 'Create a new clan',
    options: [
        {
            name: 'clanname',
            type: 'STRING',
            description: 'The name of the clan to create',
            required: true
        }
    ]
};

export async function execute(interaction) {
    // 1️ Check moderator permissions
    if (!interaction.member.permissions.has(PermissionsBitField.Flags.ManageGuild)) {
        return interaction.reply({
            content: messages.invalidPerms,
            flags: MessageFlags.Ephemeral
        });
    }

    // 2️ Get the clan name from the option
    const clanName = interaction.options.getString('clanname')?.trim();
    const guildId = interaction.guild.id;

    // 3️ Validate name
    if (!clanName) {
        return interaction.reply({
            content: messages.createClanNoName,
            flags: MessageFlags.Ephemeral
        });
    }
    if (clanName.length > 100) {
        return interaction.reply({
            content: messages.textInputTooLong(100),
            flags: MessageFlags.Ephemeral
        });
    }

    // 4 defer reply while we perform DB work
    await interaction.deferReply();

    // 5️ Try create the clan
    try {
        const newClan = await createServerClan({ guildId, name: clanName });
        return interaction.editReply({ content: messages.clanFounded(newClan.customName) });
    } catch (err) {
        if (err instanceof RepoError) {
            if (err.code === 'MAX_CLANS') {
                return interaction.editReply({ content: messages.maxClansReached });
            }
            if (err.code === 'GLOBAL_CONFLICT' || err.code === 'DUPLICATE_NAME') {
                return interaction.editReply({ content: messages.clanNameAlreadyExists(clanName) });
            }
            if (err.code === 'DUPLICATE_NAME') {
                return interaction.editReply({ content: messages.clanNameAlreadyExists(clanName) });
            }
        }
        throw err;
    }
}
