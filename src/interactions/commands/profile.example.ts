/**
 * PURPOSE: Example **user** context menu command (right-click user → Apps).
 *
 * WHEN IT RUNS: After deploy, when a user opens the context menu on a user and chooses this command.
 * Not a slash command — no `/` prefix.
 *
 * RESPONSE: Ephemeral reply with the target user’s tag and id (`interaction.targetUser`).
 *
 * Lives in `commands/` with slash commands; deploy registers it automatically.
 * Copy to `profile.ts`, deploy, then right-click a user → Apps → command name.
 */
import { ApplicationCommandType, ContextMenuCommandBuilder } from 'discord.js';
import type { UserContextMenuHandler } from '../../types/interactions.js';

const profile: UserContextMenuHandler = {
  data: new ContextMenuCommandBuilder()
    .setName('Example user profile')
    .setType(ApplicationCommandType.User),
  async execute(_ctx, interaction) {
    const user = interaction.targetUser;
    await interaction.reply({
      content: `**${user.tag}** — id \`${user.id}\``,
      ephemeral: true,
    });
  },
};

export default profile;
