import 'dotenv/config';
import { loadEnv } from './config/env.js';
import { createBot } from './core/bot.js';

const env = loadEnv();
const client = await createBot(env);

await client.login(env.DISCORD_TOKEN);
