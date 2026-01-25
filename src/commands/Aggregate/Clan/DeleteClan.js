import { PermissionsBitField, MessageFlags } from 'discord.js';
import { messages } from '../../../core/messages.js';
import { findServerClanWithCats, deleteServerClanById } from '../../../repos/clanRepo.js';

export const data = {
    name: 'delete',
    description: 'Delete a clan from this server',
    options: [
        {
            name: 'clanname',
            type: 'STRING',
            description: 'The name of the clan to delete',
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

    const clanName = interaction.options.getString('clanname')?.trim();
    const guildId = interaction.guild.id;

    if (!clanName) {
        return interaction.reply({
            content: messages.deleteClanNoName,
            flags: MessageFlags.Ephemeral
        });
    }

    // defer reply while we perform DB work
    await interaction.deferReply();

    // 2️ Find the server-specific clan (case-insensitive) including cats
    const serverClan = await findServerClanWithCats(guildId, clanName);

    if (!serverClan) {
        return interaction.editReply({ content: messages.deleteClanNotFound(clanName) });
    }

    // 3️ Check if any cats are assigned to this clan
    if (serverClan.cats && serverClan.cats.length > 0) {
        return interaction.editReply({ content: messages.rejectClanDeleteStillCats(serverClan.customName) });
    }

    // 4️ Delete the server-specific clan
    await deleteServerClanById(serverClan.id);

    return interaction.editReply({ content: messages.clanDeleted(serverClan.customName) });
}
