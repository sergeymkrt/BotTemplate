import { join } from 'node:path';
import type {
  AutocompleteHandler,
  ChatCommandHandler,
  ComponentHandler,
  MessageContextMenuHandler,
  UserContextMenuHandler,
} from '../types/interactions.js';
import { loadDefaultExportsIfExists } from './load-modules.js';
import {
  commandNamesFromHandlers,
  partitionApplicationCommands,
} from './partition-application-commands.js';

/**
 * Layout under `src/interactions/`:
 * - `commands/` — slash commands + user/message context menus (one folder; split at runtime by `data.toJSON().type`)
 * - `autocomplete/` — `commandName` + execute (pairs with a slash option that has `.setAutocomplete(true)`)
 * - `components/` — buttons, modals, string/user/role/channel/mentionable selects (`match` + `execute`; narrow `interaction` inside)
 *
 * Files named `*.example.ts` are skipped until renamed.
 */
export interface LoadedInteractionHandlers {
  chat: Map<string, ChatCommandHandler>;
  userContextMenus: Map<string, UserContextMenuHandler>;
  messageContextMenus: Map<string, MessageContextMenuHandler>;
  autocomplete: AutocompleteHandler[];
  components: ComponentHandler[];
  /** All application command names from `commands/` (for duplicate warnings). */
  applicationCommandNames: string[];
}

export async function loadInteractionHandlers(baseDir: string): Promise<LoadedInteractionHandlers> {
  const j = (...parts: string[]) => join(baseDir, ...parts);

  const rawCommands = await loadDefaultExportsIfExists<unknown>(j('commands'));
  const applicationCommandNames = commandNamesFromHandlers(rawCommands);
  const { chat, userContextMenus, messageContextMenus } = partitionApplicationCommands(rawCommands);

  const [autocomplete, components] = await Promise.all([
    loadDefaultExportsIfExists<AutocompleteHandler>(j('autocomplete')),
    loadDefaultExportsIfExists<ComponentHandler>(j('components')),
  ]);

  return {
    chat,
    userContextMenus,
    messageContextMenus,
    autocomplete,
    components,
    applicationCommandNames,
  };
}
