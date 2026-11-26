// @vitest-environment node
import {
  mkdtemp,
  mkdir,
  readFile,
  readdir,
  rm,
  writeFile,
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { externalizeInlineCode } from './externalize-inline';

let root: string;

beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'externalize-inline-'));
  await mkdir(join(root, '_astro'));
});

afterEach(async () => {
  await rm(root, { recursive: true, force: true });
});

const page = (body: string): string => `<html><head>${body}</head></html>`;

async function writePage(body: string): Promise<string> {
  const file = join(root, 'index.html');
  await writeFile(file, page(body), 'utf8');
  return file;
}

describe('externalizeInlineCode', () => {
  it('externalizes attribute-less script and style and keeps their order', async () => {
    const file = await writePage(
      '<style>a{}</style><script>one()</script><script>two()</script>',
    );
    const written = await externalizeInlineCode(root);
    const html = await readFile(file, 'utf8');
    const refs = [...html.matchAll(/\/_astro\/(inline\.[\w-]+\.(?:js|css))/g)];

    expect(written).toHaveLength(3);
    expect(html).not.toMatch(/<script>|<style>/);
    expect(refs.map((m) => m[1].split('.').pop())).toEqual(['css', 'js', 'js']);
    expect(await readFile(join(root, '_astro', refs[1][1]), 'utf8')).toBe(
      'one()',
    );
    expect(await readFile(join(root, '_astro', refs[2][1]), 'utf8')).toBe(
      'two()',
    );
  });

  it('deduplicates identical content', async () => {
    await writePage('<script>same()</script><script>same()</script>');
    const written = await externalizeInlineCode(root);

    expect(written).toHaveLength(1);
    expect(await readdir(join(root, '_astro'))).toHaveLength(1);
  });

  it('preserves UTF-8 content', async () => {
    await writePage('<script>const s = "Größe – 量子";</script>');
    const [name] = await externalizeInlineCode(root);

    expect(await readFile(join(root, '_astro', name), 'utf8')).toBe(
      'const s = "Größe – 量子";',
    );
  });

  it('leaves scripts with src untouched', async () => {
    const file = await writePage('<script src="/a.js"></script>');
    const written = await externalizeInlineCode(root);

    expect(written).toEqual([]);
    expect(await readFile(file, 'utf8')).toBe(
      page('<script src="/a.js"></script>'),
    );
  });

  it('fails with the file name for a script with attributes and no src', async () => {
    const file = await writePage('<script type="application/json">{}</script>');

    await expect(externalizeInlineCode(root)).rejects.toThrow(file);
  });

  it.each([
    ['single-quoted style attribute', "<p style='color:red'>x</p>"],
    ['unquoted style attribute', '<p style=color:red>x</p>'],
    ['event handler', '<button onclick="x()">x</button>'],
    ['javascript: URL', '<a href="javascript:x()">x</a>'],
  ])('fails on %s', async (_label, body) => {
    await writePage(body);

    await expect(externalizeInlineCode(root)).rejects.toThrow(
      /Inline code remains/,
    );
  });

  it('does not flag text or data attributes that merely resemble handlers', async () => {
    await writePage(
      '<p data-onload="x" data-style="y">Persönlichkeit one = 1 style = 2</p>',
    );

    await expect(externalizeInlineCode(root)).resolves.toEqual([]);
  });
});
