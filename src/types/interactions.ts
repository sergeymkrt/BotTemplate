import type {
  SlashCommandBuilder,
  SlashCommandOptionsOnlyBuilder,
} from '@discordjs/builders';
import type {
  AutocompleteInteraction,
  ChatInputCommandInteraction,
  ContextMenuCommandBuilder,
  Interaction,
  MessageContextMenuCommandInteraction,
  UserContextMenuCommandInteraction,
} from 'discord.js';
import type { BotContext } from './bot.js';

/** Slash commands registered via REST (`npm run deploy`). */
export interface ChatCommandHandler {
  data: SlashCommandBuilder | SlashCommandOptionsOnlyBuilder;
  execute: (ctx: BotContext, interaction: ChatInputCommandInteraction) => Promise<void>;
}

/** `interaction.isAutocomplete()` — one handler per command name. */
export interface AutocompleteHandler {
  commandName: string;
  execute: (ctx: BotContext, interaction: AutocompleteInteraction) => Promise<void>;
}

/** Right-click user commands. */
export interface UserContextMenuHandler {
  data: ContextMenuCommandBuilder;
  execute: (ctx: BotContext, interaction: UserContextMenuCommandInteraction) => Promise<void>;
}

/** Right-click message commands. */
export interface MessageContextMenuHandler {
  data: ContextMenuCommandBuilder;
  execute: (ctx: BotContext, interaction: MessageContextMenuCommandInteraction) => Promise<void>;
}

export type AnyApplicationCommandHandler =
  | ChatCommandHandler
  | UserContextMenuHandler
  | MessageContextMenuHandler;

/**
 * Buttons, modals, and all select menus — one folder (`interactions/components/`).
 * Use `match` to route by `customId`; narrow inside `execute` with `interaction.isButton()`, etc.
 */
export interface ComponentHandler {
  match: CustomIdMatch;
  execute: (ctx: BotContext, interaction: Interaction) => Promise<void>;
}

/**
 * Match `customId`. First matching handler wins — prefer `matchExact` per feature or one `matchPrefix` per file.
 */
export type CustomIdMatch = (customId: string) => boolean;

export function matchPrefix(prefix: string): CustomIdMatch {
  return (customId) => customId.startsWith(prefix);
}

export function matchExact(id: string): CustomIdMatch {
  return (customId) => customId === id;
}
