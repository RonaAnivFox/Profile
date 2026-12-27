import fs from 'node:fs';
import path from 'node:path';
import cfg from '../site.config.mjs';

// Every local link and image must lead to a file that was built.
const errors = [];
const pages = fs.readdirSync('dist', { recursive: true }).filter((f) => f.endsWith('.html'));
if (!pages.includes('index.html')) errors.push('the profile page is missing');
for (const file of pages) {
  const html = fs.readFileSync(path.join('dist', file), 'utf8');
  for (const [, link] of html.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
    if (/^(https?:|data:|#)/.test(link)) continue;
    const clean = decodeURI(link.split(/[?#]/)[0]);
    let target = clean.startsWith(cfg.base)
      ? path.join('dist', clean.slice(cfg.base.length))
      : clean.startsWith('/')
        ? null
        : path.join('dist', path.dirname(file), clean);
    if (target && (clean.endsWith('/') || target === 'dist')) target = path.join(target, 'index.html');
    if (!target || !fs.existsSync(target)) errors.push(`${file}: broken link ${link}`);
  }
}
if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`Checked ${pages.length} built page(s).`);
