import { Events } from 'discord.js';
import type { EventModule } from '../types/bot.js';

const clientReady: EventModule<'clientReady'> = {
  name: Events.ClientReady,
  once: true,
  execute(ctx, client) {
    ctx.logger.info(`Ready as ${client.user.tag}`);
  },
};

export default clientReady;
