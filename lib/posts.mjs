import fs from 'node:fs';
import path from 'node:path';

const KEYS = ['title', 'description', 'date', 'lang', 'draft', 'tags', 'cover', 'coverAlt'];

export function parsePost(source, file) {
  const fail = (why) => {
    throw new Error(`${file}: ${why}`);
  };
  const slug = path.basename(file, '.md');
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) fail('name the file in lowercase English letters, digits and hyphens');
  const match = source.replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) fail('missing the settings block between --- lines');
  const data = {};
  for (const line of match[1].split('\n').filter((l) => l.trim())) {
    const at = line.indexOf(':');
    const key = line.slice(0, at).trim();
    if (at < 0 || !KEYS.includes(key)) fail(`unknown setting "${line}"`);
    data[key] = line.slice(at + 1).trim().replace(/^(["'])(.*)\1$/, '$2');
  }
  for (const key of ['title', 'description', 'date']) if (!data[key]) fail(`missing ${key}`);
  const day = new Date(`${data.date}T00:00:00Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data.date) || Number.isNaN(+day) || day.toISOString().slice(0, 10) !== data.date)
    fail('date must be a real date written as YYYY-MM-DD');
  data.lang ||= 'en';
  if (!['en', 'he'].includes(data.lang)) fail('lang must be en or he');
  // A draft in a public repository is already public, so it is an error, not a hidden page.
  if (data.draft && data.draft !== 'false') fail('drafts do not belong in a public repository');
  data.tags = (data.tags ?? '').split(',').map((t) => t.trim()).filter(Boolean);
  if (data.cover && !data.cover.startsWith(`media/${slug}/`)) fail(`put the cover in media/${slug}/`);
  if (data.cover && !data.coverAlt) fail('describe the cover in coverAlt');
  return { ...data, slug, dir: data.lang === 'he' ? 'rtl' : 'ltr', body: match[2].trim() };
}

export function readPosts(folder) {
  if (!fs.existsSync(folder)) return [];
  return fs
    .readdirSync(folder)
    .filter((f) => f.endsWith('.md'))
    .map((f) => parsePost(fs.readFileSync(path.join(folder, f), 'utf8'), f))
    .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
}
