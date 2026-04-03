/**
 * PURPOSE: Demonstrates slash command options (string, integer, boolean) and reading them in `execute`.
 *
 * WHEN IT RUNS: After `npm run deploy`, when a user invokes `/profile-example` and submits the command
 * (fills options and sends). Not while typing — only the final submit.
 *
 * RESPONSE: Ephemeral reply echoing `name`, optional `age`, optional `cool`.
 *
 * Copy to `options.ts` (drop `.example`), rename the command if you want, then `npm run deploy`.
 */
import { SlashCommandBuilder } from 'discord.js';
import type { ChatCommandHandler } from '../../types/interactions.js';

const optionsDemo: ChatCommandHandler = {
  data: new SlashCommandBuilder()
    .setName('profile-example')
    .setDescription('Example: slash options (rename command when copying)')
    .addStringOption((o) => o.setName('name').setDescription('Display name').setRequired(true))
    .addIntegerOption((o) =>
      o.setName('age').setDescription('Age').setMinValue(0).setMaxValue(150),
    )
    .addBooleanOption((o) => o.setName('cool').setDescription('Is cool?')),
  async execute(_ctx, interaction) {
    const name = interaction.options.getString('name', true);
    const age = interaction.options.getInteger('age');
    const cool = interaction.options.getBoolean('cool');
    await interaction.reply({
      content: `**${name}**${age != null ? `, age ${age}` : ''}${cool != null ? `, cool=${cool}` : ''}`,
      ephemeral: true,
    });
  },
};

export default optionsDemo;
