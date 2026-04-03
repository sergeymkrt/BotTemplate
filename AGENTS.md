# Agent guide — Discord bot template

Concise context for AI assistants and humans working in this repository.

## What this is

A **Node 20+**, **ESM**, **TypeScript** Discord bot using **discord.js v14**. Handlers are loaded from folders under `src/interactions/`; no central command registry beyond the loader.

## Commands to run

| Task | Command |
|------|---------|
| Dev (watch) | `npm run dev` |
| Typecheck | `npm run typecheck` |
| Build | `npm run build` |
| Run built app | `npm start` (after `build`) |
| Register slash + context menus with Discord | `npm run deploy` |

After changing **slash command definitions** or **context menu definitions**, run **`npm run deploy`** (with valid `.env`). Autocomplete and component handlers do not need deploy.

## Layout (where to edit)

| Area | Path | Notes |
|------|------|--------|
| Entry | `src/index.ts` | Loads env, creates bot, `client.login` |
| Env schema | `src/config/env.ts` | Zod; add new env vars here |
| Client wiring | `src/core/bot.ts` | `BotContext`, interaction + event wiring |
| Routing | `src/core/interaction-router.ts` | Do not duplicate `InteractionCreate` elsewhere |
| Loader | `src/core/load-interaction-handlers.ts` | Three roots: `commands/`, `autocomplete/`, `components/` |
| Command split | `src/core/partition-application-commands.ts` | Slash vs user vs message context menus from one `commands/` folder |
| Types | `src/types/interactions.ts`, `src/types/bot.ts` | Handler contracts |
| **Application commands** | `src/interactions/commands/` | Default export per file: slash (`ChatCommandHandler`) or context menu (`UserContextMenuHandler` / `MessageContextMenuHandler`) |
| **Autocomplete** | `src/interactions/autocomplete/` | `commandName` must match the slash command name |
| **Components** | `src/interactions/components/` | `ComponentHandler`: `match(customId)` + `execute`; narrow `interaction` inside (`isButton()`, `isModalSubmit()`, etc.) |
| Events | `src/events/` | Default export: `name`, optional `once`, `execute` |
| Embeds / helpers | `src/utils/embeds.ts` | Prefer for consistent embeds |
| Logging | `src/utils/logger.ts` | Exposed on `BotContext` as `logger` |
| REST deploy script | `scripts/deploy-commands.ts` | Merges command JSON from `commands/` maps |

## Loader rules

- Each handler file **default-exports** one handler object.
- Skipped: `index.ts`, files starting with `_`, `*.example.ts` / `*.example.js`.
- Imports use **`.js` extensions** in source (NodeNext ESM).

## Conventions

- Extend **`BotContext`** (`src/types/bot.ts`) when adding shared services (DB, cache); wire them in `createBot` (`src/core/bot.ts`).
- **Component handlers**: first matching `match(customId)` wins — use `matchExact` for stable ids or one `matchPrefix` per feature file.
- **Embeds**: import from `src/utils/embeds.ts` (`simpleEmbed`, `successEmbed`, `EmbedColors`, `field`, …).
- **Discord limits**: 5 action rows per message; embed field/value limits — see `safeEmbedContent` / `field` in `embeds.ts`.

## Documentation

- **`README.md`** (Russian): setup, interaction types, deploy behavior, utilities — keep it in sync when changing user-facing workflow.

## Do / Don’t

**Do**

- Match existing patterns (default export, file placement, types in `types/`).
- Run `npm run typecheck` after non-trivial edits.
- Keep changes scoped to the feature; avoid drive-by refactors.

**Don’t**

- Add a second `InteractionCreate` listener outside `src/core/bot.ts` / router.
- Register duplicate application command names in the same deploy batch.
- Add unsolicited markdown files unless the user asks.

## User-facing copy

The human author may prefer **Russian** for README and bot strings; follow the user’s instructions for locale when adding visible text.
