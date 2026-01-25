import { PermissionsBitField, MessageFlags } from 'discord.js';
import { messages } from '../../../core/messages.js';
import { updateServerClanName, RepoError } from '../../../repos/clanRepo.js';

export const data = {
    name: 'update',
    description: "Update a server's custom clan name",
    options: [
        {
            name: 'old_name',
            type: 'STRING',
            description: 'The current name of the clan',
            required: true
        },
        {
            name: 'new_name',
            type: 'STRING',
            description: 'The new name for the clan',
            required: true
        }
    ]
};

export async function execute(interaction) {
    // 1️ Restrict to moderators
    if (!interaction.member.permissions.has(PermissionsBitField.Flags.ManageGuild)) {
        return interaction.reply({
            content: messages.invalidPerms,
            flags: MessageFlags.Ephemeral
        });
    }

    const guildId = interaction.guild.id;
    const oldName = interaction.options.getString('old_name')?.trim();
    const newName = interaction.options.getString('new_name')?.trim();

    // 2️ Validate input
    if (!oldName || !newName) {
        return interaction.reply({
            content: messages.updateClanMissingValues,
            flags: MessageFlags.Ephemeral
        });
    }

    if (newName.length > 100) {
        return interaction.reply({
            content: messages.textInputTooLong,
            flags: MessageFlags.Ephemeral
        });
    }
    // defer reply while performing DB work
    await interaction.deferReply();

    try {
        const updated = await updateServerClanName({ guildId, oldName, newName });
        return interaction.editReply({ content: messages.updateClanSuccess(oldName, updated.customName) });
    } catch (err) {
        if (err instanceof RepoError) {
            if (err.code === 'NOT_FOUND') {
                return interaction.editReply({ content: messages.updateClanNotFound(oldName) });
            }
            if (err.code === 'DUPLICATE_NAME') {
                return interaction.editReply({ content: messages.clanNameAlreadyExists(newName) });
            }
            if (err.code === 'GLOBAL_CONFLICT') {
                return interaction.editReply({ content: messages.updateClanGlobalNotAllowed(err.message) });
            }
        }
        throw err;
    }
}
