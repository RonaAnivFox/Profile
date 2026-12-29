import fs from 'node:fs';
import path from 'node:path';
import cfg from '../site.config.mjs';
import { readPosts } from '../lib/posts.mjs';
import { listPage, page, postPage, profilePage, rss, sitemap } from '../lib/render.mjs';

const out = (file, text) => {
  const to = path.join('dist', file);
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.writeFileSync(to, text);
};
const posts = readPosts('posts');
const english = posts.filter((p) => p.lang === 'en');
const hebrew = posts.filter((p) => p.lang === 'he');
fs.rmSync('dist', { recursive: true, force: true });
fs.cpSync('site', 'dist', { recursive: true });

const profile = fs.readFileSync('site/index.html', 'utf8');
const both = fs.existsSync('site/he.html');
out('index.html', profilePage(profile, cfg, english.length > 0, { both }));
if (both) {
  fs.rmSync('dist/he.html');
  out('he/index.html', profilePage(fs.readFileSync('site/he.html', 'utf8'), cfg, hebrew.length > 0, { lang: 'he', both }));
}
// The posts share the font that is embedded in the profile page.
const font = profile.match(/@font-face\{[^}]*\}/)?.[0] ?? '';
out('blog.css', `${font}\n${fs.readFileSync('site/blog.css', 'utf8')}`);
out('404.html', page({ cfg, title: 'Page not found', description: 'Page not found', path: '404.html', noindex: true, content: `<h1>Page not found</h1><p class="date"><a href="${cfg.base}">Back to the profile</a></p>` }));
out('sitemap.xml', sitemap(posts, cfg, both));
if (posts.length) {
  if (english.length) out('blog/index.html', listPage(english, cfg, 'en', hebrew.length ? 'he' : undefined));
  if (hebrew.length) out('he/blog/index.html', listPage(hebrew, cfg, 'he', english.length ? 'en' : undefined));
  out('blog/rss.xml', rss(posts, cfg));
  for (const p of posts) out(`blog/${p.slug}/index.html`, postPage(p, cfg));
  if (fs.existsSync('posts/media')) fs.cpSync('posts/media', 'dist/blog/media', { recursive: true });
}
console.log(`Built the profile and ${posts.length} post(s) into dist/.`);
