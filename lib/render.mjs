import MarkdownIt from 'markdown-it';

const md = new MarkdownIt({ html: false, linkify: true, typographer: false });
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// In a post, an image is written as media/<slug>/photo.jpg.
export const renderMarkdown = (body, base) =>
  md.render(body).replace(/(<img src=")media\//g, `$1${base}blog/media/`);

export function analytics(id) {
  if (!id) return '';
  if (!/^G-[A-Z0-9]{6,12}$/.test(id)) throw new Error('site.config.mjs: analyticsId should look like G-XXXXXXXXXX');
  const eea = 'AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IS LI NO GB CH'.split(' ');
  return `<script async src="https://www.googletagmanager.com/gtag/js?id=${id}"></script>
<script>
window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}
gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',region:${JSON.stringify(eea)}});
gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'granted'});
gtag('js',new Date());gtag('config','${id}',{allow_google_signals:false});
</script>
`;
}

export const NOTE = 'This site uses Google Analytics to count visits.';

// The profile in each language. The Hebrew source is site/he.html and it is published at he/.
export const PROFILES = {
  en: { path: '', label: 'English', blog: null, title: null, name: null, note: NOTE },
  he: { path: 'he/', label: 'עברית', blog: 'לבלוג', title: 'הבלוג', name: 'רונה אניב פוקס', note: 'האתר משתמש ב-Google Analytics כדי לספור ביקורים.' },
};

export function profilePage(html, cfg, hasPosts, { lang = 'en', both = false } = {}) {
  const root = cfg.origin + cfg.base;
  const me = PROFILES[lang];
  const url = root + me.path;
  const name = html.match(/<title>([^<]*)<\/title>/)?.[1] ?? esc(cfg.author);
  const head = `<link rel="canonical" href="${url}">
${both ? Object.entries(PROFILES).map(([l, p]) => `<link rel="alternate" hreflang="${l}" href="${root}${p.path}">\n`).join('') : ''}<meta property="og:type" content="profile">
<meta property="og:title" content="${name}">
<meta property="og:description" content="${esc(html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '')}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${root}share.png">
${analytics(cfg.analyticsId)}`;
  let out = html.replace('</head>', () => `${head}</head>`);
  if (both) {
    const other = lang === 'en' ? 'he' : 'en';
    const style = '<style>.hero{position:relative}.lang{position:absolute;top:14px;inset-inline-end:var(--pad);padding:8px 0;color:#fff;font-size:16px;font-weight:500;text-underline-offset:4px}@media (min-width:960px){.lang{top:28px;inset-inline-end:max(6vw,calc(50vw - 640px))}}</style>\n';
    const link = `<a class="lang" lang="${other}" hreflang="${other}" href="${cfg.base}${PROFILES[other].path}">${PROFILES[other].label}</a>`;
    if (!out.includes('<header class="hero">')) throw new Error(`site: the top of the ${lang} profile was not found`);
    out = out.replace('</head>', () => `${style}</head>`).replace('<header class="hero">', (hero) => `${hero}\n  ${link}`);
  }
  const extra = [];
  if (hasPosts) {
    // A second button, right under the LinkedIn one.
    const button = `<a class="in" style="margin-top:12px" href="${cfg.base}${me.path}blog/">${esc(me.blog ?? cfg.blogTitle)}</a>`;
    if (!/<a class="in"[^>]*>[\s\S]*?<\/a>/.test(out)) throw new Error('site/index.html: the LinkedIn button was not found');
    out = out.replace(/<a class="in"[^>]*>[\s\S]*?<\/a>/, (linkedin) => `${linkedin}\n  ${button}`);
  }
  if (cfg.analyticsId) extra.push(`<p class="credit">${me.note}</p>`);
  if (extra.length) out = out.replace('</footer>', () => `${extra.join('\n')}\n</footer>`);
  return out;
}

export function page({ cfg, title, description, path, lang = 'en', dir = 'ltr', type = 'website', content, noindex, image, other }) {
  const me = PROFILES[lang];
  const url = cfg.origin + cfg.base + path;
  return `<!DOCTYPE html>
<html lang="${lang}" dir="${dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">`}
<meta property="og:type" content="${type}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
${image ? `<meta property="og:image" content="${cfg.origin}${cfg.base}blog/${image}">\n<meta name="twitter:card" content="summary_large_image">\n` : ''}<link rel="stylesheet" href="${cfg.base}blog.css">
${analytics(cfg.analyticsId)}</head>
<body>
<header class="top" dir="${dir}"><a class="name" href="${cfg.base}${me.path}">${esc(me.name ?? cfg.author)}</a>${noindex ? '' : other ? `<a class="all" lang="${other}" hreflang="${other}" href="${cfg.base}${PROFILES[other].path}blog/">${PROFILES[other].label}</a>` : `<a class="all" href="${cfg.base}${me.path}blog/">${esc(me.blog ?? cfg.blogTitle)}</a>`}</header>
<main>
${content}
</main>
<footer dir="ltr"><a href="${cfg.linkedin}" rel="noopener noreferrer">LinkedIn</a>${cfg.analyticsId ? `<p dir="${dir}">${me.note}</p>` : ''}</footer>
</body>
</html>
`;
}

export const showDate = (p) =>
  new Intl.DateTimeFormat(p.lang === 'he' ? 'he-IL' : 'en-GB', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(`${p.date}T00:00:00Z`));

export const postPage = (p, cfg) =>
  page({
    cfg, title: `${p.title} | ${PROFILES[p.lang].name ?? cfg.author}`, description: p.description, path: `blog/${p.slug}/`, lang: p.lang, dir: p.dir, type: 'article', image: p.cover,
    content: `<article>
<p class="date"><time datetime="${p.date}">${showDate(p)}</time></p>
${p.tags.length ? `<p class="tags">${p.tags.map((t) => `<span>#${esc(t)}</span>`).join(' ')}</p>\n` : ''}${p.cover ? `<a class="cover" href="${cfg.base}blog/${p.cover}"><img src="${cfg.base}blog/${p.cover}" alt="${esc(p.coverAlt)}"></a>\n` : ''}<h1>${esc(p.title)}</h1>
${renderMarkdown(p.body, cfg.base)}</article>`,
  });

// Each language has its own blog. The other one is linked at the top when it has posts too.
export const listPage = (posts, cfg, lang = 'en', other) =>
  page({
    cfg, lang, dir: lang === 'he' ? 'rtl' : 'ltr', other, path: `${PROFILES[lang].path}blog/`,
    title: `${PROFILES[lang].title ?? cfg.blogTitle} | ${PROFILES[lang].name ?? cfg.author}`,
    description: lang === 'he' ? `הפוסטים של ${PROFILES.he.name}` : `Posts by ${cfg.author}`,
    content: `<h1>${esc(PROFILES[lang].title ?? cfg.blogTitle)}</h1>\n<ul class="posts">${posts
      .map((p) => `<li lang="${p.lang}" dir="${p.dir}"><a href="${cfg.base}blog/${p.slug}/">${esc(p.title)}</a><p>${esc(p.description)}</p><time datetime="${p.date}">${showDate(p)}</time></li>`)
      .join('\n')}</ul>`,
  });

export const sitemap = (posts, cfg, hebrew = false) => {
  const paths = ['', ...(hebrew ? ['he/'] : []), ...(posts.some((p) => p.lang === 'en') ? ['blog/'] : []), ...(posts.some((p) => p.lang === 'he') ? ['he/blog/'] : []), ...posts.map((p) => `blog/${p.slug}/`)];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${paths.map((p) => `<url><loc>${cfg.origin}${cfg.base}${p}</loc></url>`).join('')}</urlset>\n`;
};

export const rss = (posts, cfg) => {
  const root = `${cfg.origin}${cfg.base}blog/`;
  return `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>${esc(cfg.author)}</title><link>${root}</link><description>Posts by ${esc(cfg.author)}</description>${posts
    .map((p) => `<item><title>${esc(p.title)}</title><link>${root}${p.slug}/</link><guid>${root}${p.slug}/</guid><pubDate>${new Date(`${p.date}T00:00:00Z`).toUTCString()}</pubDate><description>${esc(p.description)}</description></item>`)
    .join('')}</channel></rss>\n`;
};
