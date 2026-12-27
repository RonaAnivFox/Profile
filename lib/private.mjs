// Generic patterns only. Never add a real phone number, address or name here: this file is public too.
const ALLOWED = [
  /^(README|AGENTS|PUBLISHING)\.md$/,
  /^(\.gitignore|\.nvmrc|package\.json|package-lock\.json|site\.config\.mjs)$/,
  /^\.github\/workflows\/[\w-]+\.yml$/,
  /^\.githooks\/pre-commit$/,
  /^(lib|scripts|test)\/[\w.-]+\.m?js$/,
  /^site\/[\w-]+\.(html|css|jpe?g|png|webp)$/,
  /^posts\/[a-z0-9-]+\.md$/,
  /^posts\/media\/[a-z0-9-]+\/[\w-]+\.(jpe?g|png|webp)$/,
];

const PATTERNS = [
  ['email address', /[\w.+-]+@(?!(?:users\.noreply\.github\.com|example\.com)\b)[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,}/gi],
  ['phone number', /(?<![\d.])(?:\+?972[- ]?\(?0?\)?|0)(?:5\d|7\d|[23489])[- ]?\d{3}[- ]?\d{4}(?!\d)/g],
  ['phone number', /(?<![\w+])\+\d{1,3}[- ]\(?\d{1,4}\)?(?:[- ]\d{2,4}){2,4}(?!\d)/g],
  ['phone link', /\b(?:(?:tel:|wa\.me\/)[+\d]|api\.whatsapp\.com\/send)\S*/gi],
  ['access key', /\b(?:gh[pousr]_\w{20,}|github_pat_\w{20,}|sk-[\w-]{20,}|AKIA[0-9A-Z]{16}|AIza[\w-]{30,}|xox[abprs]-[\w-]{10,})/g],
  ['private key', /-----BEGIN [A-Z ]*PRIVATE KEY-----/g],
  ['private document link', /\b(?:docs|drive)\.google\.com\/\S+|\bclaude\.ai\/(?:chat|artifact|project|share)\/\S*/gi],
];

export const isAllowedPath = (file) => ALLOWED.some((rule) => rule.test(file));

export function isIsraeliId(digits) {
  const sum = [...digits].reduce((total, d, i) => {
    const n = Number(d) * ((i % 2) + 1);
    return total + (n > 9 ? n - 9 : n);
  }, 0);
  return digits.length === 9 && sum > 0 && sum % 10 === 0;
}

// Reports the kind and line only: CI logs of a public repository are public.
export function scanText(text) {
  const clean = text.replace(/base64,[A-Za-z0-9+/=]+/g, 'base64,');
  const found = [];
  const line = (at) => clean.slice(0, at).split('\n').length;
  for (const [kind, rule] of PATTERNS) for (const m of clean.matchAll(rule)) found.push({ kind, line: line(m.index) });
  for (const m of clean.matchAll(/(?<![\w.#-])\d{9}(?![\w.-])/g))
    if (isIsraeliId(m[0])) found.push({ kind: 'possible ID number', line: line(m.index) });
  return found;
}

// Camera files can carry the place and time a photo was taken.
export function hasImageMetadata(buf) {
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    let at = 2;
    while (at + 4 <= buf.length && buf[at] === 0xff && buf[at + 1] !== 0xda) {
      if ([0xe1, 0xed, 0xfe].includes(buf[at + 1])) return true;
      at += 2 + buf.readUInt16BE(at + 2);
    }
    return false;
  }
  if (buf.toString('latin1', 1, 4) === 'PNG') {
    let at = 8;
    while (at + 8 <= buf.length) {
      if (['eXIf', 'tEXt', 'zTXt', 'iTXt'].includes(buf.toString('latin1', at + 4, at + 8))) return true;
      at += 12 + buf.readUInt32BE(at);
    }
    return false;
  }
  if (buf.toString('latin1', 0, 4) === 'RIFF') {
    let at = 12;
    while (at + 8 <= buf.length) {
      if (['EXIF', 'XMP '].includes(buf.toString('latin1', at, at + 4))) return true;
      const size = buf.readUInt32LE(at + 4);
      at += 8 + size + (size % 2);
    }
    return false;
  }
  return true;
}
