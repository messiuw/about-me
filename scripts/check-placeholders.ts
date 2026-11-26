import { findPlaceholders } from './placeholders.ts';

const dir = process.argv[2] ?? 'dist';

try {
  const findings = await findPlaceholders(dir);
  for (const { file, line, placeholder, context } of findings) {
    console.error(`${file}:${line}  ${placeholder}  ${context}`);
  }
  if (findings.length > 0) {
    console.error(`\n${findings.length} placeholder(s) found in ${dir}/`);
    process.exit(1);
  }
  console.log(`No placeholders found in ${dir}/`);
} catch (error) {
  console.error(
    `Placeholder check failed for ${dir}/ (was the site built?):`,
    error instanceof Error ? error.message : error,
  );
  process.exit(2);
}
