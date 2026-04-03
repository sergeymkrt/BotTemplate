/**
 * PURPOSE: Extra slash command for a mentionable select only (Discord max 5 rows per message).
 *
 * WHEN IT RUNS: After deploy, when a user runs `/demo-mentionable-example`.
 *
 * RESPONSE: One row; selection is handled in `components/demo.example.ts` (`demo:mentionable-select`).
 *
 * Copy to `demo-mentionable.ts`, deploy, pair with `components/demo.example.ts`.
 */
import { ActionRowBuilder, MentionableSelectMenuBuilder, SlashCommandBuilder } from 'discord.js';
import type { ChatCommandHandler } from '../../types/interactions.js';

const demoMentionable: ChatCommandHandler = {
  data: new SlashCommandBuilder()
    .setName('demo-mentionable-example')
    .setDescription('Example: mentionable select menu'),
  async execute(_ctx, interaction) {
    const row = new ActionRowBuilder<MentionableSelectMenuBuilder>().addComponents(
      new MentionableSelectMenuBuilder()
        .setCustomId('demo:mentionable-select')
        .setPlaceholder('Pick a user or role'),
    );
    await interaction.reply({ content: 'Mentionable select:', components: [row] });
  },
};

export default demoMentionable;
