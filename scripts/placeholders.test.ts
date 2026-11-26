// @vitest-environment node
import { execFile } from 'node:child_process';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { findPlaceholders } from './placeholders.ts';

const run = promisify(execFile);
const CLI = 'scripts/check-placeholders.ts';

let dir: string;

async function write(file: string, content: string): Promise<void> {
  const path = join(dir, file);
  await mkdir(join(path, '..'), { recursive: true });
  await writeFile(path, content);
}

beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), 'placeholders-'));
});

afterEach(async () => {
  await rm(dir, { recursive: true, force: true });
});

describe('findPlaceholders', () => {
  it('finds placeholders in text and attribute values with file and line', async () => {
    await write(
      'index.html',
      '<p>Thema: [Titel der Dissertation]</p>\n<a href="mailto:[MAIL-ADRESSE]">Mail</a>',
    );
    await write('sub/404.html', '<a href="[GITHUB-URL]">GitHub</a>');

    expect(await findPlaceholders(dir)).toEqual([
      {
        file: 'index.html',
        line: 1,
        placeholder: '[Titel der Dissertation]',
        context:
          '<p>Thema: [Titel der Dissertation]</p> <a href="mailto:[MAIL-ADR…',
      },
      {
        file: 'index.html',
        line: 2,
        placeholder: '[MAIL-ADRESSE]',
        context: '…ertation]</p> <a href="mailto:[MAIL-ADRESSE]">Mail</a>',
      },
      {
        file: join('sub', '404.html'),
        line: 1,
        placeholder: '[GITHUB-URL]',
        context: '<a href="[GITHUB-URL]">GitHub</a>',
      },
    ]);
  });

  it('returns nothing when no placeholders exist', async () => {
    await write('index.html', '<a href="https://example.org">x[0] [1]</a>');

    expect(await findPlaceholders(dir)).toEqual([]);
  });

  it('ignores JS, CSS and inline script/style blocks', async () => {
    await write('_astro/app.js', 'console.error(`[hydrate] failed`);');
    await write('_astro/app.css', 'a[data-astro-cid-x]{color:red}\n[hidden]{}');
    await write(
      'index.html',
      '<script>console.error(`[hydrate] x`)</script><style>[hidden]{}</style><p>ok</p>',
    );

    expect(await findPlaceholders(dir)).toEqual([]);
  });

  it('counts a placeholder after an inline script on the right line', async () => {
    await write(
      'index.html',
      '<script>\nlet a = [b];\n</script>\n<p>[GITHUB-URL]</p>',
    );

    expect(await findPlaceholders(dir)).toEqual([
      {
        file: 'index.html',
        line: 4,
        placeholder: '[GITHUB-URL]',
        context: '…pt> let a = [b]; </script> <p>[GITHUB-URL]</p>',
      },
    ]);
  });

  it('still scans non-executable script blocks such as JSON-LD', async () => {
    await write(
      'index.html',
      '<script type="application/ld+json">{"url":"[GITHUB-URL]"}</script><script type="module">let a=[b]</script>',
    );

    const findings = await findPlaceholders(dir);
    expect(findings.map((f) => f.placeholder)).toEqual(['[GITHUB-URL]']);
  });

  it('distinguishes findings in minified HTML by context', async () => {
    const filler = 'x'.repeat(60);
    await write(
      'index.html',
      `<a href="[GITHUB-URL]">GitHub</a>${filler}<a href="[GITHUB-URL]">Repo</a>`,
    );

    const contexts = (await findPlaceholders(dir)).map((f) => f.context);
    expect(contexts).toEqual([
      '<a href="[GITHUB-URL]">GitHub</a>xxxxxxxxxxxxxxxxxx…',
      '…xxxxxxxxxxxxxxxxxxxxx<a href="[GITHUB-URL]">Repo</a>',
    ]);
  });

  it('matches placeholders containing umlauts', async () => {
    await write('index.html', '<p>[Größe Übersicht]</p>');

    const findings = await findPlaceholders(dir);
    expect(findings.map((f) => f.placeholder)).toEqual(['[Größe Übersicht]']);
  });

  it('rejects when the directory does not exist', async () => {
    await expect(findPlaceholders(join(dir, 'missing'))).rejects.toThrow();
  });
});

describe('check-placeholders CLI', () => {
  async function runCli(
    target: string,
  ): Promise<{ code: number; stdout: string; stderr: string }> {
    try {
      const { stdout, stderr } = await run(process.execPath, [CLI, target], {
        cwd: process.cwd(),
      });
      return { code: 0, stdout, stderr };
    } catch (error) {
      const failure = error as {
        code: number;
        stdout: string;
        stderr: string;
      };
      return {
        code: failure.code,
        stdout: failure.stdout,
        stderr: failure.stderr,
      };
    }
  }

  it('exits 1 and reports file, placeholder and context', async () => {
    await write('index.html', '<a href="[GITHUB-URL]">GitHub</a>');

    const result = await runCli(dir);

    expect(result.code).toBe(1);
    expect(result.stderr).toContain(
      'index.html:1  [GITHUB-URL]  <a href="[GITHUB-URL]">GitHub</a>',
    );
  });

  it('exits 0 when no placeholders exist', async () => {
    await write('index.html', '<p>done</p>');

    const result = await runCli(dir);

    expect(result.code).toBe(0);
    expect(result.stdout).toContain('No placeholders found');
  });

  it('exits 2 when the directory is missing', async () => {
    const result = await runCli(join(dir, 'missing'));

    expect(result.code).toBe(2);
    expect(result.stderr).toContain('Placeholder check failed');
  });
});
