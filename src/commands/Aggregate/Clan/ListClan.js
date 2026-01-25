import { messages } from '../../../core/messages.js';
import { getGuildSettings, listServerClans, listGlobalClans } from '../../../repos/clanRepo.js';

export const data = {
    name: 'list',
    description: 'List all clans in this server',
    options: []
};

export async function execute(interaction) {
    // 1 Immediately defer reply to avoid timeout
    await interaction.deferReply();

    const guildId = interaction.guild.id;

    try {
        // 2 Fetch guild settings & clans in parallel via repo
        const [guildSettings, serverClans, globalClans] = await Promise.all([
            getGuildSettings(guildId),
            listServerClans(guildId),
            listGlobalClans()
        ]);

        const showGlobalClans = guildSettings?.useGlobalClans ?? true;

        const customClans = serverClans.map(c => c.customName);
        const globalClansList = showGlobalClans ? globalClans.map(c => c.name) : [];

        const finalList = [...customClans, ...globalClansList];

        if (finalList.length === 0) {
            return interaction.editReply({ content: messages.noClans });
        }

        const listMessage = finalList.map((name, i) => `${i + 1}. **${name}**`).join('\n');

        return interaction.editReply({
            content: messages.clanListHeader + '\n' + listMessage
        });
    } catch (err) {
        console.error('Error in ListClan:', err);
        return interaction.editReply({ content: messages.errorGeneric });
    }
}
