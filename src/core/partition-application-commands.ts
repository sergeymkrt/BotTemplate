import { ApplicationCommandType } from 'discord.js';
import type {
  ChatCommandHandler,
  MessageContextMenuHandler,
  UserContextMenuHandler,
} from '../types/interactions.js';

function isApplicationCommandHandler(
  h: unknown,
): h is { data: { toJSON: () => { type: number; name: string } }; execute: unknown } {
  return (
    typeof h === 'object' &&
    h !== null &&
    'data' in h &&
    'execute' in h &&
    typeof (h as { data: { toJSON?: () => unknown } }).data?.toJSON === 'function'
  );
}

export function partitionApplicationCommands(handlers: unknown[]): {
  chat: Map<string, ChatCommandHandler>;
  userContextMenus: Map<string, UserContextMenuHandler>;
  messageContextMenus: Map<string, MessageContextMenuHandler>;
} {
  const chat = new Map<string, ChatCommandHandler>();
  const userContextMenus = new Map<string, UserContextMenuHandler>();
  const messageContextMenus = new Map<string, MessageContextMenuHandler>();

  for (const h of handlers) {
    if (!isApplicationCommandHandler(h)) continue;
    const json = h.data.toJSON();
    if (json.type === ApplicationCommandType.ChatInput) {
      chat.set(json.name, h as ChatCommandHandler);
    } else if (json.type === ApplicationCommandType.User) {
      userContextMenus.set(json.name, h as UserContextMenuHandler);
    } else if (json.type === ApplicationCommandType.Message) {
      messageContextMenus.set(json.name, h as MessageContextMenuHandler);
    }
  }

  return { chat, userContextMenus, messageContextMenus };
}

export function commandNamesFromHandlers(handlers: unknown[]): string[] {
  const names: string[] = [];
  for (const h of handlers) {
    if (!isApplicationCommandHandler(h)) continue;
    names.push(h.data.toJSON().name);
  }
  return names;
}
