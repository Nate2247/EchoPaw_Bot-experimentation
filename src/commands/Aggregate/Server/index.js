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

// Build the /server command with subcommands only
export const data = new SlashCommandBuilder()
  .setName('server')
  .setDescription('Manage server settings (subcommands only)');

// Dynamically add each subcommand and its options
for (const cmd of subcommands) {
  const cmdDef = cmd.data && typeof cmd.data.toJSON === 'function' ? cmd.data.toJSON() : cmd.data;

  data.addSubcommand(sub => {
    sub.setName(cmdDef.name)
       .setDescription(cmdDef.description || '');

    if (cmdDef.options) {
      for (const opt of cmdDef.options) {
        const t = opt.type;
        if (t === 3 || t === 'STRING') {
          sub.addStringOption(o =>
            o.setName(opt.name)
             .setDescription(opt.description || '')
             .setRequired(opt.required ?? false)
          );
        } else if (t === 6 || t === 'USER') {
          sub.addUserOption(o =>
            o.setName(opt.name)
             .setDescription(opt.description || '')
             .setRequired(opt.required ?? false)
          );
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
        const cmd = subcommands.find(c => {
            const d = c.data && typeof c.data.toJSON === 'function' ? c.data.toJSON() : c.data;
            return d && d.name === subcommandName;
        });

        if (!cmd) {
            return interaction.reply({
                content: messages.whatAreYouEvenDoing,
                ephemeral: true
            });
        }

        // Restrict certain subcommands to moderators
        const moderatorOnly = [];
        if (moderatorOnly.includes(subcommandName) &&
            !interaction.member.permissions.has(PermissionsBitField.Flags.ManageGuild)) {
            return interaction.reply({
                content: messages.invalidPerms,
                ephemeral: true
            });
        }

        // Execute subcommand (it should defer/reply itself)
        await cmd.execute(interaction);

    } catch (err) {
        console.error('Error in /server execute:', err);
        if (!interaction.deferred && !interaction.replied) {
            return interaction.reply({
                content: 'An error occurred while executing the command.',
                ephemeral: true
            });
        } else {
            return interaction.editReply({
                content: 'An error occurred while executing the command.'
            });
        }
    }
}
