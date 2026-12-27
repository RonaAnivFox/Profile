import assert from 'node:assert/strict';
import test from 'node:test';
import { hasImageMetadata, isAllowedPath, isIsraeliId, scanText } from '../lib/private.mjs';

const kinds = (text) => scanText(text).map((f) => f.kind);

test('stops private details', () => {
  assert.deepEqual(kinds('write to someone@mail.test'), ['email address']);
  for (const n of ['050-0000000', '0500000000', '+972-50-000-0000', '03-0000000', '+1 555 000 0000']) assert.ok(kinds(n).includes('phone number'), n);
  assert.deepEqual(kinds('ID 000000018'), ['possible ID number']);
  assert.deepEqual(kinds(`ghp_${'a'.repeat(36)}`), ['access key']);
  assert.deepEqual(kinds('https://docs.google.com/document/d/x'), ['private document link']);
});
test('lets ordinary text through', () => {
  assert.deepEqual(kinds('Feb 2022 – Aug 2026, ~350 people, 30K+, viewBox="0 0 24 24", 1+x@users.noreply.github.com'), []);
  assert.equal(isIsraeliId('123456789'), false);
});
test('allows only known files', () => {
  for (const f of ['site/index.html', 'posts/first-post.md', 'posts/media/first-post/a.jpg']) assert.ok(isAllowedPath(f), f);
  for (const f of ['cv.pdf', 'site/cv.pdf', 'posts/notes.docx', '.env', 'drafts/idea.md', 'jobs.csv']) assert.ok(!isAllowedPath(f), f);
});
test('finds camera details in a JPEG', () => {
  assert.equal(hasImageMetadata(Buffer.from([0xff, 0xd8, 0xff, 0xe1, 0, 2, 0xff, 0xda])), true);
  assert.equal(hasImageMetadata(Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 2, 0xff, 0xda])), false);
});
