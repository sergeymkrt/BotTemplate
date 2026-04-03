/**
 * PURPOSE: Sends a message with demo buttons and select menus. Handlers live in `components/demo.example.ts`
 * (one file, `matchPrefix('demo:')`, narrow inside `execute`).
 *
 * WHEN IT RUNS: After deploy, when someone uses `/demo-example` in a channel where the bot can post.
 *
 * RESPONSE: A channel message with up to 5 component rows: two buttons, then string / user / role / channel selects.
 *
 * Mentionable demo: `demo-mentionable.example.ts` + same component file handles `demo:mentionable-select`.
 * Copy to `demo.ts`, deploy, then run `/demo-example`.
 */
import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ChannelSelectMenuBuilder,
  ChannelType,
  RoleSelectMenuBuilder,
  SlashCommandBuilder,
  StringSelectMenuBuilder,
  UserSelectMenuBuilder,
} from 'discord.js';
import type { ChatCommandHandler } from '../../types/interactions.js';

const demo: ChatCommandHandler = {
  data: new SlashCommandBuilder()
    .setName('demo-example')
    .setDescription('Example: sends components wired to demo handlers'),
  async execute(_ctx, interaction) {
    const row1 = new ActionRowBuilder<ButtonBuilder>().addComponents(
      new ButtonBuilder().setCustomId('demo:noop').setLabel('Ack').setStyle(ButtonStyle.Secondary),
      new ButtonBuilder().setCustomId('demo:open-modal').setLabel('Open modal').setStyle(ButtonStyle.Primary),
    );

    const row2 = new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(
      new StringSelectMenuBuilder()
        .setCustomId('demo:string-select')
        .setPlaceholder('Pick a fruit')
        .addOptions(
          { label: 'Apple', value: 'apple' },
          { label: 'Banana', value: 'banana' },
        ),
    );

    const row3 = new ActionRowBuilder<UserSelectMenuBuilder>().addComponents(
      new UserSelectMenuBuilder().setCustomId('demo:user-select').setPlaceholder('Pick a user'),
    );

    const row4 = new ActionRowBuilder<RoleSelectMenuBuilder>().addComponents(
      new RoleSelectMenuBuilder().setCustomId('demo:role-select').setPlaceholder('Pick a role'),
    );

    const row5 = new ActionRowBuilder<ChannelSelectMenuBuilder>().addComponents(
      new ChannelSelectMenuBuilder()
        .setCustomId('demo:channel-select')
        .setPlaceholder('Pick a text channel')
        .addChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement),
    );

    await interaction.reply({
      content: 'Example components — handled in `components/demo.example.ts`:',
      components: [row1, row2, row3, row4, row5],
    });
  },
};

export default demo;
