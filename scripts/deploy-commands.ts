import 'dotenv/config';
import { REST, Routes } from 'discord.js';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadEnv } from '../src/config/env.js';
import { loadInteractionHandlers } from '../src/core/load-interaction-handlers.js';

const root = dirname(fileURLToPath(import.meta.url));
const interactionsRoot = join(root, '..', 'src', 'interactions');

const env = loadEnv();
const loaded = await loadInteractionHandlers(interactionsRoot);

const body = [
  ...[...loaded.chat.values()].map((c) => c.data.toJSON()),
  ...[...loaded.userContextMenus.values()].map((c) => c.data.toJSON()),
  ...[...loaded.messageContextMenus.values()].map((c) => c.data.toJSON()),
];

const rest = new REST({ version: '10' }).setToken(env.DISCORD_TOKEN);

if (env.DISCORD_GUILD_ID) {
  await rest.put(Routes.applicationGuildCommands(env.DISCORD_CLIENT_ID, env.DISCORD_GUILD_ID), {
    body,
  });
  console.log(`Registered ${body.length} guild application command(s) for guild ${env.DISCORD_GUILD_ID}.`);
} else {
  await rest.put(Routes.applicationCommands(env.DISCORD_CLIENT_ID), { body });
  console.log(`Registered ${body.length} global application command(s).`);
}
