/**
 * PURPOSE: Example **message** context menu command (right-click message → Apps).
 *
 * WHEN IT RUNS: After deploy, when a user opens the context menu on a message and chooses this command.
 *
 * RESPONSE: Ephemeral reply quoting an excerpt of `interaction.targetMessage` (first 500 chars of content).
 *
 * Copy to `quote.ts`, deploy, then right-click a message → Apps → command name.
 */
import { ApplicationCommandType, ContextMenuCommandBuilder } from 'discord.js';
import type { MessageContextMenuHandler } from '../../types/interactions.js';

const quote: MessageContextMenuHandler = {
  data: new ContextMenuCommandBuilder()
    .setName('Example quote message')
    .setType(ApplicationCommandType.Message),
  async execute(_ctx, interaction) {
    const msg = interaction.targetMessage;
    const excerpt = msg.content.slice(0, 500) || '(no text)';
    await interaction.reply({
      content: `Quoting **${msg.author.tag}**:\n>>> ${excerpt}`,
      ephemeral: true,
    });
  },
};

export default quote;
