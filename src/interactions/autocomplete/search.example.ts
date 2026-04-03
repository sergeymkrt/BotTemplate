/**
 * PURPOSE: While the user types in the **autocomplete** string option of `/search-example`, Discord
 * repeatedly sends autocomplete interactions; this handler returns suggestion choices (no final command yet).
 *
 * WHEN IT RUNS: Only while the user is focused on the `item` option and typing — **not** on command submit.
 * Submit is handled by `commands/search.example.ts` `execute`.
 *
 * RESPONSE: `interaction.respond([{ name, value }, ...])` — up to 25 choices; Discord shows them in the client.
 * Empty array means “no suggestions”. This does **not** use `interaction.reply`.
 *
 * `commandName` must match the slash command name (`search-example`) exactly.
 */
import { ApplicationCommandOptionType } from 'discord.js';
import type { AutocompleteHandler } from '../../types/interactions.js';

const searchAutocomplete: AutocompleteHandler = {
  commandName: 'search-example',
  async execute(_ctx, interaction) {
    const focused = interaction.options.getFocused(true);
    if (focused.type !== ApplicationCommandOptionType.String) {
      await interaction.respond([]);
      return;
    }
    const q = focused.value.toLowerCase();
    const pool = ['apple', 'apricot', 'banana', 'blueberry', 'cherry'];
    const choices = pool
      .filter((x) => x.includes(q))
      .slice(0, 25)
      .map((name) => ({ name, value: name }));
    await interaction.respond(choices.length > 0 ? choices : [{ name: 'No matches', value: 'none' }]);
  },
};

export default searchAutocomplete;
