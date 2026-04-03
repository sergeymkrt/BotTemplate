# Шаблон Discord-бота

Шаблон на TypeScript для бота на [discord.js](https://discord.js.org/) v14 с **ESM**, **строгим TypeScript** и **загрузчиком взаимодействий по папкам**: команды, кнопки, модальные окна и меню добавляются файлами в `src/interactions/`.

## Требования

- **Node.js 20+**
- Приложение Discord с бот-пользователем ([портал разработчика](https://discord.com/developers/applications))

## Быстрый старт

1. Установите зависимости:

   ```bash
   npm install
   ```

2. Скопируйте `.env.example` в `.env` и задайте переменные:

   - `DISCORD_TOKEN` — токен бота (раздел Bot в приложении).
   - `DISCORD_CLIENT_ID` — ID приложения (на той же странице, «Application ID»).
   - По желанию: `DISCORD_GUILD_ID` — ID сервера для **регистрации команд только для гильдии** (мгновенное обновление при разработке).
   - По желанию: `LOG_LEVEL` — одно из `debug`, `info`, `warn`, `error` (по умолчанию: `info`).

3. Зарегистрируйте слэш-команды и контекстные меню в Discord:

   ```bash
   npm run deploy
   ```

4. Запустите бота:

   ```bash
   npm run dev
   ```

   Для продакшена после `npm run build`:

   ```bash
   npm start
   ```

Пригласите бота с областью **applications.commands** и правами, которые нужны функциям (часто **Send Messages**, **Use Slash Commands**, **Embed Links** и т.д.).

## Скрипты

| Скрипт | Назначение |
|--------|------------|
| `npm run dev` | Запуск `src/index.ts` через `tsx` с отслеживанием изменений. |
| `npm run build` | Сборка в `dist/` через `tsc`. |
| `npm start` | Запуск `dist/index.js` (после `build`). |
| `npm run deploy` | Отправка application commands (слэш + контекстные меню) в Discord через REST. |
| `npm run typecheck` | Проверка типов без генерации файлов. |

## Структура проекта

| Путь | Роль |
|------|------|
| `src/index.ts` | Точка входа: env, клиент, вход по токену. |
| `src/config/env.ts` | Проверка переменных окружения через Zod. |
| `src/core/bot.ts` | Создание клиента Discord, загрузка взаимодействий и событий, обработка `InteractionCreate`. |
| `src/core/interaction-router.ts` | Маршрутизация взаимодействий к обработчикам. |
| `src/core/load-interaction-handlers.ts` | Загрузка `commands/`, `autocomplete/`, `components/`. |
| `src/core/partition-application-commands.ts` | Делит файлы из `commands/` на слэш и контекстные меню по `data.toJSON().type`. |
| `src/core/load-modules.ts` | Динамический `import()` для `default`-экспортов из каталога. |
| `src/types/bot.ts` | `BotContext`, модули событий. |
| `src/types/interactions.ts` | Интерфейсы обработчиков и `matchPrefix` / `matchExact`. |
| `src/interactions/` | **Все обработчики взаимодействий** (см. ниже). |
| `src/events/` | События Discord не из взаимодействий (`clientReady` и др.). |
| `src/utils/embeds.ts` | Готовые цвета и фабрики эмбедов (см. раздел «Утилиты»). |
| `src/utils/logger.ts` | Простой логгер с уровнями (`LOG_LEVEL` в `.env`). |
| `scripts/deploy-commands.ts` | Регистрация команд в Discord. |

## Утилиты

### Логирование (`src/utils/logger.ts`)

Создаётся в `createBot` и передаётся в `BotContext` как `logger`. Уровень задаётся переменной **`LOG_LEVEL`** (`debug`, `info`, `warn`, `error`).

### Эмбеды (`src/utils/embeds.ts`)

Общая палитра **`EmbedColors`** (success, danger, warning, info, neutral, secondary) — можно поменять под стиль бота.

| Функция | Назначение |
|---------|------------|
| `simpleEmbed({ ... })` | Полный контроль: заголовок, описание, цвет, поля, footer, author, thumbnail, image, время. |
| `successEmbed`, `errorEmbed`, `warnEmbed`, `infoEmbed` | Короткие вызовы с фиксированным цветом (заголовок + необязательное описание). |
| `field(name, value, inline?)` | Одно поле эмбеда; длинное значение обрезается до лимита Discord. |
| `truncate(text, max)` | Обрезка произвольной строки с многоточием. |
| `safeEmbedContent(title, description?)` | Подгонка заголовка/описания под лимиты Discord (256 / 4096 символов). |

Чтобы ответить эмбедом из команды, передайте массив в `embeds`:

```ts
import { infoEmbed, field, simpleEmbed, EmbedColors } from '../../utils/embeds.js';

await interaction.reply({
  embeds: [infoEmbed('Заголовок', 'Текст под описанием.')],
  ephemeral: true,
});

await interaction.reply({
  embeds: [
    simpleEmbed({
      title: 'Опрос',
      color: EmbedColors.neutral,
      fields: [field('Вариант A', '12', true), field('Вариант B', '8', true)],
    }),
  ],
});
```

Для ответов бота в канале нужно право **Embed Links** (и при необходимости **Send Messages**).

## Как устроены взаимодействия

1. В каждом файле обработчика **экспортируется один объект `default`**, соответствующий одному из интерфейсов в `src/types/interactions.ts`.
2. При старте `load-modules.ts` обходит настроенные папки, подгружает каждый файл `.ts` / `.js` (кроме `index.ts`, файлов с префиксом `_` и `*.example.ts`) и собирает эти `default`.
3. `interaction-router.ts` направляет `InteractionCreate` по `interaction.type` (слэш, автодополнение, контекстное меню, компоненты сообщения, отправка модального окна).
4. Для кнопок, модалок и всех видов select меню — одна папка **`components/`**, один интерфейс **`ComponentHandler`**: `match(customId)` и `execute(ctx, interaction)` с типом `Interaction` — внутри `execute` сужайте тип (`interaction.isButton()`, `isModalSubmit()`, `isStringSelectMenu()` и т.д.). Выполняется **первый** обработчик, у которого `match` вернул true.

### Расширение `BotContext`

`BotContext` (в `src/types/bot.ts`) сейчас содержит `logger`. Добавьте сюда поля (клиенты БД, кэш, конфиг) и пробросьте их из `createBot` в `src/core/bot.ts`, чтобы все обработчики получали один контекст.

## Обработчики по типам

### Команды приложения (`src/interactions/commands/`)

Слэш-команды и контекстные меню (пользователь / сообщение) лежат **в одной папке**. По `data.toJSON().type` они попадают в нужный реестр при старте.

- **REST:** всё попадает в `npm run deploy`.
- Слэш: `SlashCommandBuilder` + `execute` (`ChatCommandHandler`).
- Контекстные меню: `ContextMenuCommandBuilder` + `execute` (`UserContextMenuHandler` / `MessageContextMenuHandler`).

```ts
import { SlashCommandBuilder } from 'discord.js';
import type { ChatCommandHandler } from '../../types/interactions.js';

const myCommand: ChatCommandHandler = {
  data: new SlashCommandBuilder()
    .setName('hello')
    .setDescription('Says hello'),
  async execute(ctx, interaction) {
    await interaction.reply({ content: 'Hello!', ephemeral: true });
  },
};

export default myCommand;
```

### Автодополнение (`src/interactions/autocomplete/`)

- Через **REST не регистрируется**; сочетается со слэш-командой, у опции которой вызван `.setAutocomplete(true)`.
- `commandName` должен **точно совпадать** с именем этой слэш-команды.
- Ответ: `interaction.respond([{ name, value }, ...])`.

### Компоненты (`src/interactions/components/`)

Кнопки, модальные окна и **все** виды select menus — **одна папка**. Через **REST не регистрируются**; в сообщениях задаёте `customId` на компонентах.

- Интерфейс: **`ComponentHandler`** — `match` + `execute(ctx, interaction)`; внутри `execute` проверяйте тип взаимодействия.

```ts
import { matchExact, matchPrefix } from '../../types/interactions.js';

matchExact('my-modal:submit'); // customId === эта строка
matchPrefix('poll:');          // customId.startsWith('poll:')
```

Для модалки вызывайте `interaction.showModal()` из обработчика кнопки; обработчик submit сопоставляется с **`customId`** у `ModalBuilder`.

### События (`src/events/`)

- Тот же паттерн с `default`: `{ name, once?, execute }` через `Events.*` из discord.js.
- Пример: `src/events/client-ready.ts`.

## Поведение deploy

- `scripts/deploy-commands.ts` отправляет **слэш-команды** и **контекстные меню пользователя и сообщения** одним JSON-телом.
- Если задан `DISCORD_GUILD_ID`, команды **гильдийные** (обновляются быстро).
- Если переменная не задана, команды **глобальные** (распространение может занять до ~часа).

Автодополнение в deploy не участвует: оно обрабатывается только в рантайме, когда пользователь вводит текст в опцию с включённым автодополнением.

## Примеры-справка

В `commands/`, `autocomplete/`, `components/` лежат файлы **`*.example.ts`**. Загрузчик их **не подключает**, пока вы не уберёте `.example` из имени. В `components/demo.example.ts` — один пример на **все** демо-компоненты с префиксом `demo:`. После копирования снова выполняйте `npm run deploy`, если менялись определения команд.

## Частые проблемы

- **Повторяющиеся имена команд** в одном deploy могут давать предупреждения или странное поведение; держите имена уникальными в наборе application commands.
- Изменения **слэш-команд** требуют повторного `npm run deploy`.
- **Компонентные взаимодействия** (`customId`) должны совпадать с `match` обработчика; проверьте опечатки и что файл обработчика действительно загружается (не оставлен как `*.example.ts` без переименования).
- В одном сообщении Discord допускает **не больше пяти рядов компонентов**; планируйте разметку сообщений с учётом этого.

## Лицензия

MIT — текст в файле [`LICENSE`](LICENSE); поле `license` в `package.json` совпадает.
