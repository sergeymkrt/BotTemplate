import { SlashCommandBuilder } from 'discord.js';
import type { ChatCommandHandler } from '../../types/interactions.js';

const ping: ChatCommandHandler = {
  data: new SlashCommandBuilder().setName('ping').setDescription('Replies with pong and gateway latency.'),
  async execute(_ctx, interaction) {
    await interaction.reply(`Pong! Gateway ping: ${interaction.client.ws.ping}ms`);
  },
};

export default ping;
