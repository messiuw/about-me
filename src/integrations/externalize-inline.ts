import { createHash } from 'node:crypto';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { AstroIntegration } from 'astro';

const INLINE_SCRIPT = /<script>([\s\S]*?)<\/script>/g;
const INLINE_STYLE = /<style>([\s\S]*?)<\/style>/g;
const TAG = /<[a-zA-Z][^>]*>/g;
const FORBIDDEN_TAG_CONTENT = [
  /<script(?![^>]*\ssrc\s*=)/i,
  /<style[\s>]/i,
  /\sstyle\s*=/i,
  /\son[a-z]+\s*=/i,
  /\s(?:href|src|action|formaction)\s*=\s*["']?\s*javascript:/i,
];

async function listHtmlFiles(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map(async (entry) => {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) return listHtmlFiles(path);
      return entry.name.endsWith('.html') ? [path] : [];
    }),
  );
  return nested.flat();
}

function findRemainingInlineCode(html: string): RegExp | undefined {
  const tags = html.match(TAG) ?? [];
  return FORBIDDEN_TAG_CONTENT.find((pattern) =>
    tags.some((tag) => pattern.test(tag)),
  );
}

/**
 * Moves every attribute-less inline `<script>` and `<style>` of the HTML files
 * in `root` into `_astro/inline.<hash>.js|css` and returns the written file
 * names. Throws if any other inline code remains.
 */
export async function externalizeInlineCode(root: string): Promise<string[]> {
  const written = new Set<string>();
  await mkdir(join(root, '_astro'), { recursive: true });

  const externalize = async (
    content: string,
    extension: 'js' | 'css',
  ): Promise<string> => {
    const hash = createHash('sha256')
      .update(content)
      .digest('base64url')
      .slice(0, 8);
    const name = `inline.${hash}.${extension}`;
    if (!written.has(name)) {
      written.add(name);
      await writeFile(join(root, '_astro', name), content, 'utf8');
    }
    return `/_astro/${name}`;
  };

  const replaceAsync = async (
    html: string,
    pattern: RegExp,
    build: (content: string) => Promise<string>,
  ): Promise<string> => {
    const matches = [...html.matchAll(pattern)];
    const replacements = await Promise.all(
      matches.map((match) => build(match[1])),
    );
    let index = 0;
    return html.replace(pattern, () => replacements[index++]);
  };

  for (const file of await listHtmlFiles(root)) {
    let html = await readFile(file, 'utf8');
    html = await replaceAsync(
      html,
      INLINE_SCRIPT,
      async (content) =>
        `<script src="${await externalize(content, 'js')}"></script>`,
    );
    html = await replaceAsync(
      html,
      INLINE_STYLE,
      async (content) =>
        `<link rel="stylesheet" href="${await externalize(content, 'css')}">`,
    );
    const violation = findRemainingInlineCode(html);
    if (violation) {
      throw new Error(`Inline code remains in ${file}: ${violation}`);
    }
    await writeFile(file, html, 'utf8');
  }
  return [...written];
}

/**
 * Astro emits the island hydration scripts and the `astro-island` style inline.
 * The Caddy CSP allows only `'self'`, so they are moved into hashed files in
 * `_astro/` after the build (design D13).
 */
export function externalizeInline(): AstroIntegration {
  return {
    name: 'externalize-inline',
    hooks: {
      'astro:build:done': async ({ dir }) => {
        await externalizeInlineCode(fileURLToPath(dir));
      },
    },
  };
}
