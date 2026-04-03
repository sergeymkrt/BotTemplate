import { existsSync } from 'node:fs';
import { readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const ext = new Set(['.ts', '.js', '.mjs', '.cjs']);

/**
 * Loads `default` exports from each matching file in a directory.
 * Use one module per file; omit `index.ts` (reserved for barrels if you add them).
 * Files named `*.example.ts` are skipped (copy/rename to use them).
 */
export async function loadDefaultExports<T>(directory: string): Promise<T[]> {
  const names = await readdir(directory);
  const out: T[] = [];

  for (const name of names) {
    if (name.startsWith('_') || name === 'index.ts' || name === 'index.js') continue;
    const lower = name.toLowerCase();
    if (lower.endsWith('.example.ts') || lower.endsWith('.example.js')) continue;
    const ok = [...ext].some((e) => lower.endsWith(e));
    if (!ok) continue;

    const filePath = join(directory, name);
    const href = pathToFileURL(filePath).href;
    const mod: { default?: unknown } = await import(href);
    if (mod.default !== undefined) out.push(mod.default as T);
  }

  return out;
}

/** Same as {@link loadDefaultExports}, but returns an empty array if the directory does not exist. */
export async function loadDefaultExportsIfExists<T>(directory: string): Promise<T[]> {
  if (!existsSync(directory)) return [];
  return loadDefaultExports<T>(directory);
}
