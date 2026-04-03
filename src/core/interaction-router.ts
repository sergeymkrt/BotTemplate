import { InteractionType } from 'discord.js';
import type { Interaction } from 'discord.js';
import type { BotContext } from '../types/bot.js';
import type {
  AutocompleteHandler,
  ChatCommandHandler,
  ComponentHandler,
  MessageContextMenuHandler,
  UserContextMenuHandler,
} from '../types/interactions.js';
import type { LoadedInteractionHandlers } from './load-interaction-handlers.js';

export interface InteractionRegistries {
  chat: Map<string, ChatCommandHandler>;
  autocomplete: Map<string, AutocompleteHandler>;
  userContextMenus: Map<string, UserContextMenuHandler>;
  messageContextMenus: Map<string, MessageContextMenuHandler>;
  components: ComponentHandler[];
}

export function buildInteractionRegistries(loaded: LoadedInteractionHandlers): InteractionRegistries {
  return {
    chat: loaded.chat,
    userContextMenus: loaded.userContextMenus,
    messageContextMenus: loaded.messageContextMenus,
    autocomplete: new Map(loaded.autocomplete.map((h) => [h.commandName, h])),
    components: loaded.components,
  };
}

function findByCustomId(handlers: ComponentHandler[], customId: string): ComponentHandler | undefined {
  return handlers.find((h) => h.match(customId));
}

async function safeErrorReply(context: BotContext, interaction: Interaction, err: unknown): Promise<void> {
  context.logger.error('Interaction handler failed:', err);
  if (!interaction.isRepliable()) return;
  const payload = { content: 'Something went wrong.', ephemeral: true as const };
  try {
    if (interaction.replied || interaction.deferred) {
      await interaction.followUp(payload);
    } else {
      await interaction.reply(payload);
    }
  } catch (e) {
    context.logger.error('Could not send error to user:', e);
  }
}

export async function routeInteraction(
  context: BotContext,
  registries: InteractionRegistries,
  interaction: Interaction,
): Promise<void> {
  try {
    switch (interaction.type) {
      case InteractionType.ApplicationCommandAutocomplete: {
        if (interaction.isAutocomplete()) {
          const h = registries.autocomplete.get(interaction.commandName);
          if (h) await h.execute(context, interaction);
        }
        return;
      }

      case InteractionType.ApplicationCommand: {
        if (interaction.isChatInputCommand()) {
          const h = registries.chat.get(interaction.commandName);
          if (h) await h.execute(context, interaction);
          return;
        }
        if (interaction.isUserContextMenuCommand()) {
          const h = registries.userContextMenus.get(interaction.commandName);
          if (h) await h.execute(context, interaction);
          return;
        }
        if (interaction.isMessageContextMenuCommand()) {
          const h = registries.messageContextMenus.get(interaction.commandName);
          if (h) await h.execute(context, interaction);
          return;
        }
        return;
      }

      case InteractionType.MessageComponent: {
        const h = findByCustomId(registries.components, interaction.customId);
        if (h) await h.execute(context, interaction);
        return;
      }

      case InteractionType.ModalSubmit: {
        const h = findByCustomId(registries.components, interaction.customId);
        if (h) await h.execute(context, interaction);
        return;
      }

      default:
        return;
    }
  } catch (err) {
    await safeErrorReply(context, interaction, err);
  }
}
