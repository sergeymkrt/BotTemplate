/**
 * PURPOSE: Single demo for **all** non-slash components that use the `demo:` customId prefix:
 * buttons, modal submit, string/user/role/channel/mentionable selects.
 *
 * WHEN IT RUNS: After renaming to `demo.ts`, any interaction whose `customId` matches `matchPrefix('demo:')`
 * — message components from `/demo-example` and `/demo-mentionable-example`, and modal submit `demo:feedback`.
 *
 * RESPONSE: Depends on branch (ephemeral replies, or `showModal` for open-modal).
 *
 * Narrow `interaction` with `isButton()`, `isModalSubmit()`, `isStringSelectMenu()`, etc.
 */
import {
  ActionRowBuilder,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
} from 'discord.js';
import type { ComponentHandler } from '../../types/interactions.js';
import { matchPrefix } from '../../types/interactions.js';

const demoComponents: ComponentHandler = {
  match: matchPrefix('demo:'),
  async execute(_ctx, interaction) {
    if (interaction.isModalSubmit()) {
      if (interaction.customId === 'demo:feedback') {
        const text = interaction.fields.getTextInputValue('demo:feedback-body');
        await interaction.reply({ content: `You wrote:\n${text}`, ephemeral: true });
      }
      return;
    }

    if (interaction.isButton()) {
      const [, action] = interaction.customId.split(':');
      if (!action) {
        await interaction.reply({ content: 'Invalid demo button id.', ephemeral: true });
        return;
      }
      if (action === 'noop') {
        await interaction.reply({ content: 'Button acknowledged.', ephemeral: true });
        return;
      }
      if (action === 'open-modal') {
        const modal = new ModalBuilder().setCustomId('demo:feedback').setTitle('Example feedback');
        const input = new TextInputBuilder()
          .setCustomId('demo:feedback-body')
          .setLabel('Say something')
          .setStyle(TextInputStyle.Paragraph)
          .setRequired(true)
          .setMaxLength(500);
        modal.addComponents(new ActionRowBuilder<TextInputBuilder>().addComponents(input));
        await interaction.showModal(modal);
        return;
      }
      await interaction.reply({ content: `Unhandled demo action: ${action}`, ephemeral: true });
      return;
    }

    if (interaction.isStringSelectMenu() && interaction.customId === 'demo:string-select') {
      const value = interaction.values[0];
      await interaction.reply({ content: `String select: **${value}**`, ephemeral: true });
      return;
    }

    if (interaction.isUserSelectMenu() && interaction.customId === 'demo:user-select') {
      const id = interaction.values[0];
      await interaction.reply({ content: `User id: \`${id}\` (mention: <@${id}>)`, ephemeral: true });
      return;
    }

    if (interaction.isRoleSelectMenu() && interaction.customId === 'demo:role-select') {
      const id = interaction.values[0];
      await interaction.reply({ content: `Role id: \`${id}\` — <@&${id}>`, ephemeral: true });
      return;
    }

    if (interaction.isChannelSelectMenu() && interaction.customId === 'demo:channel-select') {
      const id = interaction.values[0];
      await interaction.reply({ content: `Channel id: \`${id}\` — <#${id}>`, ephemeral: true });
      return;
    }

    if (interaction.isMentionableSelectMenu() && interaction.customId === 'demo:mentionable-select') {
      const id = interaction.values[0];
      await interaction.reply({
        content: `Selected id \`${id}\` (user or role: <@${id}> / <@&${id}> as applicable)`,
        ephemeral: true,
      });
    }
  },
};

export default demoComponents;
