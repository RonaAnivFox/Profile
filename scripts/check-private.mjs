import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { hasImageMetadata, isAllowedPath, scanText } from '../lib/private.mjs';

const staged = process.argv.includes('--staged');
const git = (...args) => execFileSync('git', args, { maxBuffer: 1 << 28 });
const list = staged
  ? git('diff', '--cached', '--name-only', '--diff-filter=ACMR', '-z')
  : git('ls-files', '--cached', '--others', '--exclude-standard', '-z');
const files = [...new Set(list.toString().split('\0').filter(Boolean))].filter((f) => staged || fs.existsSync(f));

const problems = [];
for (const file of files) {
  if (!isAllowedPath(file)) {
    problems.push(`${file}: this kind of file, or this place, is not on the public list`);
    continue;
  }
  const buf = staged ? git('show', `:${file}`) : fs.readFileSync(file);
  if (/\.(jpe?g|png|webp)$/.test(file)) {
    if (hasImageMetadata(buf)) problems.push(`${file}: the image carries hidden details, remove them first`);
  } else if (file !== 'test/private.test.mjs') {
    for (const { kind, line } of scanText(buf.toString('utf8'))) problems.push(`${file}:${line}: ${kind}`);
  }
}
if (problems.length) {
  console.error(`Stopped. Possible private information:\n- ${problems.join('\n- ')}`);
  process.exit(1);
}
console.log(`Privacy check passed (${files.length} files).`);
