import { readdir, readFile } from 'node:fs/promises';
import { join, relative } from 'node:path';

export interface PlaceholderFinding {
  file: string;
  line: number;
  placeholder: string;
  context: string;
}

const PLACEHOLDER = /\[[A-ZÄÖÜa-zäöüß -]+\]/g;
const TEXT_FILE = /\.(html|txt|xml|json|webmanifest)$/;
const CODE_BLOCK = /<(script|style)\b([^>]*)>[\s\S]*?<\/\1\s*>/gi;
const SCRIPT_TYPE = /\btype\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i;
const EXECUTABLE_SCRIPT_TYPES = new Set([
  '',
  'module',
  'text/javascript',
  'application/javascript',
]);
const CONTEXT_RADIUS = 30;

function isExecutable(tag: string, attributes: string): boolean {
  if (tag.toLowerCase() === 'style') return true;
  const match = SCRIPT_TYPE.exec(attributes);
  const type = (match?.[1] ?? match?.[2] ?? match?.[3] ?? '').trim();
  return EXECUTABLE_SCRIPT_TYPES.has(type.toLowerCase());
}

// Bundled code and inline scripts legitimately contain bracketed words such
// as `[hydrate]`; they are blanked out (keeping line breaks and length) so
// only rendered text, attribute values such as hrefs and data blocks such as
// JSON-LD are checked.
function stripCode(content: string): string {
  return content.replace(
    CODE_BLOCK,
    (block, tag: string, attributes: string) =>
      isExecutable(tag, attributes) ? block.replace(/[^\n]/g, ' ') : block,
  );
}

function excerpt(content: string, start: number, end: number): string {
  const from = Math.max(0, start - CONTEXT_RADIUS);
  const to = Math.min(content.length, end + CONTEXT_RADIUS);
  const text = content.slice(from, to).replace(/\s+/g, ' ').trim();
  return `${from > 0 ? '…' : ''}${text}${to < content.length ? '…' : ''}`;
}

async function listTextFiles(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map(async (entry) => {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) return listTextFiles(path);
      return TEXT_FILE.test(entry.name) ? [path] : [];
    }),
  );
  return nested.flat().sort();
}

/**
 * Scans the text files (HTML, TXT, XML, JSON) below `dir` for placeholders
 * like `[MAIL-ADRESSE]`. JS, CSS and fonts are ignored, as are executable
 * `<script>` and `<style>` blocks inside HTML.
 * @throws if `dir` does not exist or is not readable.
 */
export async function findPlaceholders(
  dir: string,
): Promise<PlaceholderFinding[]> {
  const findings: PlaceholderFinding[] = [];
  for (const path of await listTextFiles(dir)) {
    const original = await readFile(path, 'utf8');
    const content = stripCode(original);
    for (const match of content.matchAll(PLACEHOLDER)) {
      const line = content.slice(0, match.index).split('\n').length;
      findings.push({
        file: relative(dir, path),
        line,
        placeholder: match[0],
        context: excerpt(original, match.index, match.index + match[0].length),
      });
    }
  }
  return findings;
}
