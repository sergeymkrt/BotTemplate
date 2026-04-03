import type { ClientEvents } from 'discord.js';
import type { Logger } from '../utils/logger.js';

/** Extend this as you add services (database, cache, etc.). */
export interface BotContext {
  logger: Logger;
}

export interface EventModule<K extends keyof ClientEvents = keyof ClientEvents> {
  name: K;
  once?: boolean;
  execute: (context: BotContext, ...args: ClientEvents[K]) => void | Promise<void>;
}
