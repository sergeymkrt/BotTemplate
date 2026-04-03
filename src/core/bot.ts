import {
  Client,
  Events,
  GatewayIntentBits,
  type ClientEvents,
} from 'discord.js';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Env } from '../config/env.js';
import type { BotContext } from '../types/bot.js';
import type { EventModule } from '../types/bot.js';
import { createLogger } from '../utils/logger.js';
import { buildInteractionRegistries, routeInteraction } from './interaction-router.js';
import { loadInteractionHandlers } from './load-interaction-handlers.js';
import { loadDefaultExports } from './load-modules.js';

const rootDir = dirname(fileURLToPath(import.meta.url));

function attachEvent<K extends keyof ClientEvents>(
  client: Client,
  ev: EventModule<K>,
  context: BotContext,
): void {
  const fn = (...args: ClientEvents[K]) => {
    void ev.execute(context, ...args);
  };
  if (ev.once) client.once(ev.name, fn);
  else client.on(ev.name, fn);
}

function warnDuplicates(
  logger: ReturnType<typeof createLogger>,
  label: string,
  names: string[],
): void {
  const dup = names.filter((n, i, a) => a.indexOf(n) !== i);
  if (dup.length > 0) {
    logger.warn(`[${label}] duplicate names:`, [...new Set(dup)]);
  }
}

export async function createBot(env: Env): Promise<Client> {
  const logger = createLogger(env.LOG_LEVEL);
  const context: BotContext = { logger };

  const interactionsRoot = join(rootDir, '..', 'interactions');
  const eventsDir = join(rootDir, '..', 'events');

  const loaded = await loadInteractionHandlers(interactionsRoot);
  const registries = buildInteractionRegistries(loaded);

  warnDuplicates(logger, 'application commands (commands/)', loaded.applicationCommandNames);
  warnDuplicates(logger, 'autocomplete', loaded.autocomplete.map((a) => a.commandName));

  const client = new Client({
    intents: [GatewayIntentBits.Guilds],
  });

  const eventModules = await loadDefaultExports<EventModule<keyof ClientEvents>>(eventsDir);

  for (const ev of eventModules) {
    attachEvent(client, ev, context);
  }

  client.on(Events.InteractionCreate, (interaction) => {
    void routeInteraction(context, registries, interaction);
  });

  client.on(Events.Error, (err) => {
    logger.error('Discord client error:', err);
  });

  return client;
}
