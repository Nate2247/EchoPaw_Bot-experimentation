import { SlashCommandBuilder, PermissionsBitField } from 'discord.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { messages } from '../../../core/messages.js';
import { MessageFlags } from 'discord.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load all subcommand modules
const subcommandFiles = fs.readdirSync(__dirname)
  .filter(f => f !== 'index.js' && f.endsWith('.js'));

const subcommands = [];
for (const file of subcommandFiles) {
  const mod = await import(pathToFileURL(path.join(__dirname, file)).href);
  subcommands.push(mod);
}

// Build the /clan command with subcommands only
export const data = new SlashCommandBuilder()
  .setName('clan')
  .setDescription('Manage clans (subcommands only)');

// Dynamically add each subcommand and its options
for (const cmd of subcommands) {
  data.addSubcommand(sub => {
    sub.setName(cmd.data.name)
       .setDescription(cmd.data.description);

    if (cmd.data.options) {
      for (const opt of cmd.data.options) {
        switch (opt.type) {
          case 'STRING':
            sub.addStringOption(o =>
              o.setName(opt.name)
               .setDescription(opt.description)
               .setRequired(opt.required ?? false)
            );
            break;
          case 'USER':
            sub.addUserOption(o =>
              o.setName(opt.name)
               .setDescription(opt.description)
               .setRequired(opt.required ?? false)
            );
            break;
        }
      }
    }

    return sub;
  });
}

// Execute the chosen subcommand
export async function execute(interaction) {
    try {
        const subcommandName = interaction.options.getSubcommand();
        const cmd = subcommands.find(c => c.data.name === subcommandName);

        if (!cmd) {
            return interaction.reply({
                content: messages.whatAreYouEvenDoing,
                flags: MessageFlags.Ephemeral
            });
        }

        // Restrict certain subcommands to moderators
        const moderatorOnly = ['create', 'update', 'delete'];
        if (moderatorOnly.includes(subcommandName) &&
            !interaction.member.permissions.has(PermissionsBitField.Flags.ManageGuild)) {
            return interaction.reply({
                content: messages.invalidPerms,
                flags: MessageFlags.Ephemeral
            });
        }

        // Execute subcommand (it should defer/reply itself)
        await cmd.execute(interaction);

    } catch (err) {
        console.error('Error in /clan execute:', err);
        if (!interaction.deferred && !interaction.replied) {
            return interaction.reply({
                content: 'An error occurred while executing the command.',
                flags: MessageFlags.Ephemeral
            });
        } else {
            return interaction.editReply({
                content: 'An error occurred while executing the command.'
            });
        }
    }
}
