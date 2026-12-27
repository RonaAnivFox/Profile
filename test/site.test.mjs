import assert from 'node:assert/strict';
import test from 'node:test';
import cfg from '../site.config.mjs';
import { parsePost } from '../lib/posts.mjs';
import { analytics, listPage, postPage, profilePage, renderMarkdown } from '../lib/render.mjs';

const post = (extra = '', body = 'Text') => `---\ntitle: A title: with a colon\ndescription: About it\ndate: 2027-01-05\n${extra}---\n${body}\n`;

test('reads a post', () => {
  const p = parsePost(post('lang: he\n'), 'my-post.md');
  assert.equal(p.title, 'A title: with a colon');
  assert.equal(p.dir, 'rtl');
  assert.match(postPage(p, cfg), /<html lang="he" dir="rtl">/);
  assert.match(listPage([p], cfg), /\/Profile\/blog\/my-post\//);
});
test('shows the cover above the title', () => {
  const html = postPage(parsePost(post('cover: media/a/c.png\ncoverAlt: A picture\ntags: one, two\n'), 'a.md'), cfg);
  assert.ok(html.indexOf('class="cover"') < html.indexOf('<h1>'));
  assert.match(html, /#one.*#two/);
  assert.throws(() => parsePost(post('cover: media/a/c.png\n'), 'a.md'), /coverAlt/);
});
test('refuses drafts, bad dates and bad names', () => {
  assert.throws(() => parsePost(post('draft: true\n'), 'a.md'), /drafts/);
  assert.throws(() => parsePost(post().replace('2027-01-05', '2027-02-31'), 'a.md'), /date/);
  assert.throws(() => parsePost(post(), 'My Post.md'), /lowercase/);
});
test('does not run HTML from a post', () => {
  assert.doesNotMatch(renderMarkdown('<script>x</script>', '/Profile/'), /<script>/);
});
test('profile page has no tracking and no blog link until they are turned on', () => {
  const html = '<head></head><footer><a class="in" href="#">LinkedIn</a></footer>';
  const off = profilePage(html, { ...cfg, analyticsId: '' }, false);
  assert.doesNotMatch(off, /googletagmanager|blog\//);
  const on = profilePage(html, { ...cfg, analyticsId: 'G-ABCDEF1234' }, true);
  assert.match(on, /googletagmanager/);
  assert.match(on, /count visits/);
  assert.match(on, /blog\//);
  assert.throws(() => analytics('nope'));
});
