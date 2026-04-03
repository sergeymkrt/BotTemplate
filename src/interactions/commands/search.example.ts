/**
 * PURPOSE: Slash command with a string option that has autocomplete enabled (`setAutocomplete(true)`).
 * The actual suggestion list is implemented in `autocomplete/search.example.ts`, not here.
 *
 * WHEN IT RUNS: After deploy, when the user runs `/search-example` and **submits** the command
 * (after choosing a value from autocomplete or typing a final value).
 *
 * RESPONSE: Ephemeral reply confirming the chosen `item` string.
 *
 * Pair with `src/interactions/autocomplete/search.example.ts` (same command name `search-example`).
 * Copy both files without `.example`, then deploy.
 */
import { SlashCommandBuilder } from 'discord.js';
import type { ChatCommandHandler } from '../../types/interactions.js';

const searchExample: ChatCommandHandler = {
  data: new SlashCommandBuilder()
    .setName('search-example')
    .setDescription('Example: autocomplete on a string option')
    .addStringOption((o) =>
      o
        .setName('item')
        .setDescription('Start typing — options filter as you type')
        .setRequired(true)
        .setAutocomplete(true),
    ),
  async execute(_ctx, interaction) {
    const item = interaction.options.getString('item', true);
    await interaction.reply({ content: `You picked: **${item}**`, ephemeral: true });
  },
};

export default searchExample;
