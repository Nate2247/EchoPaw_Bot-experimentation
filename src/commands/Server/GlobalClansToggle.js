import { SlashCommandBuilder, PermissionsBitField } from 'discord.js';
import { messages } from '../../core/messages.js';
import { seedGlobalClans } from '../../../prisma/seedGlobal.js';
import { getGuildSettings, findServerClanWithCats, deleteServerClanById, setGlobalClansVisibility } from '../../repos/clanRepo.js';

export const data = new SlashCommandBuilder()
  .setName('defaultclansvisible')
  .setDescription('Enable or disable global clans for this server')
  .addStringOption(option => option
    .setName('toggle')
    .setDescription('On to enable, off to disable, leave blank to view current setting')
    .setRequired(false));

export async function execute(interaction) {  
  const commandName = interaction.options.getString('toggle')?.trim();
  const guildId = interaction.guild.id;
  const settings = await getGuildSettings(guildId);
  const currentSetting = settings?.useGlobalClans ?? false;

  if (commandName && commandName !== 'on' && commandName !== 'off') {
    return interaction.reply({ content: messages.invalidSubcommand });
  }

  if (!commandName) {
    return interaction.reply({ content: messages.displayGlobalClansSetting(currentSetting) });
  }

  // Check moderator permissions
   if (!interaction.member.permissions.has(PermissionsBitField.Flags.ManageGuild)) {
     return interaction.reply({ content: messages.invalidPerms });
   }

  // Toogle On/Off
  if (commandName === 'on') {
    if (currentSetting === true) {
      return interaction.reply({ content: messages.GlobalClansRedundant });
    }
    await setGlobalClansVisibility(guildId, true);
    await seedGlobalClans();
    return interaction.reply({ content: messages.GlobalClansOn });
  }

  if (commandName === 'off') {
    if (currentSetting === false) {
      return interaction.reply({ content: messages.GlobalClansRedundant });
    }
    await setGlobalClansVisibility(guildId, false);

    const globalClansList = [
      "ThunderClan","RiverClan","WindClan","ShadowClan","SkyClan",
      "Tribe of Rushing Water","Kittypet","Loner"
    ];
    for (const clanName of globalClansList) {
      const serverClan = await findServerClanWithCats(guildId, clanName);
      if (serverClan) {
        await deleteServerClanById(serverClan.id);
      }
    }

    return interaction.reply({ content: messages.GlobalClansOff });
  }
}