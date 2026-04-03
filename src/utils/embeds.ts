import {
  EmbedBuilder,
  type APIEmbedAuthor,
  type APIEmbedField,
  type APIEmbedFooter,
  type ColorResolvable,
} from 'discord.js';

/** Default palette — tweak to match your bot’s branding. */
export const EmbedColors = {
  success: 0x57f287,
  danger: 0xed4245,
  warning: 0xfee75c,
  info: 0x5865f2,
  neutral: 0x2b2d31,
  secondary: 0x4f545c,
} as const satisfies Record<string, ColorResolvable>;

export interface SimpleEmbedOptions {
  title: string;
  description?: string;
  color?: ColorResolvable;
  fields?: APIEmbedField[];
  footer?: APIEmbedFooter;
  author?: APIEmbedAuthor;
  thumbnailURL?: string;
  imageURL?: string;
  /** When true (default), sets `setTimestamp()` to now. */
  timestamp?: boolean;
}

/**
 * General-purpose embed. Prefer the shortcuts (`successEmbed`, `errorEmbed`, …) when the color is fixed.
 */
export function simpleEmbed(options: SimpleEmbedOptions): EmbedBuilder {
  const b = new EmbedBuilder().setColor(options.color ?? EmbedColors.info).setTitle(options.title);
  if (options.description) b.setDescription(options.description);
  if (options.fields?.length) b.addFields(...options.fields);
  if (options.footer) b.setFooter(options.footer);
  if (options.author) b.setAuthor(options.author);
  if (options.thumbnailURL) b.setThumbnail(options.thumbnailURL);
  if (options.imageURL) b.setImage(options.imageURL);
  if (options.timestamp !== false) b.setTimestamp();
  return b;
}

export function successEmbed(title: string, description?: string): EmbedBuilder {
  return simpleEmbed({ title, description, color: EmbedColors.success });
}

export function errorEmbed(title: string, description?: string): EmbedBuilder {
  return simpleEmbed({ title, description, color: EmbedColors.danger });
}

export function warnEmbed(title: string, description?: string): EmbedBuilder {
  return simpleEmbed({ title, description, color: EmbedColors.warning });
}

export function infoEmbed(title: string, description?: string): EmbedBuilder {
  return simpleEmbed({ title, description, color: EmbedColors.info });
}

/**
 * Two-column layout helper. Discord allows up to 25 fields; each `name` up to 256 chars, `value` up to 1024.
 */
export function field(name: string, value: string, inline = true): APIEmbedField {
  return { name, value: truncate(value, 1024), inline };
}

const LIMITS = { title: 256, description: 4096, fieldName: 256, fieldValue: 1024, footer: 2048 } as const;

/** Truncates with ellipsis for safe embed text. */
export function truncate(text: string, max: number): string {
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1)}…`;
}

/** Enforces Discord limits for title/description before building (optional safety net). */
export function safeEmbedContent(title: string, description?: string): { title: string; description?: string } {
  return {
    title: truncate(title, LIMITS.title),
    description: description ? truncate(description, LIMITS.description) : undefined,
  };
}
