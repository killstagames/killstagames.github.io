// Makes the site easy to read for search engines and AI assistants, from the same data the browser uses
// (js/games.js, js/strings.js, js/config.js). Run after changing a game: node scripts/make-pages.js
// Local only: it writes files in this folder, nothing is sent anywhere. It writes:
//   - gioco-<id>.html  one static page per game with "details" (text already in the HTML, Italian)
//   - index.html, privacy.html, accessibilita.html: the block between <!-- seo:start --> and <!-- seo:end -->
//     (description, canonical link, preview card, structured data) and, on the home, the game list
//   - sitemap.xml, llms.txt
// Structured data repeats only facts shown on the pages: no ratings, reviews or invented numbers.
const fs = require('fs');
const path = require('path');
const { ROOT, SITE, esc, gamePage, games, strings, config } = require('./site-data');

const it = strings.it;
const L = (value) => (value && typeof value === 'object' && !Array.isArray(value) ? value.it : value);
const abs = (rel) => SITE + rel;
const fillEmail = (text) => text.replace('{email}', config.contactEmail || it.noContact);
const jsonLd = (data) => `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;
const write = (name, text) => fs.writeFileSync(path.join(ROOT, name), text);

const ORG = { '@type': 'Organization', '@id': SITE + '#org', name: 'KillSta Games', url: SITE, logo: abs('assets/favicon.svg') };
const withPage = games.filter((g) => g.details);
const online = games.filter((g) => g.url);
const linkOf = (g) => (g.details ? gamePage(g) : g.url);
const homeImage = (withPage.find((g) => g.featured && g.details.cover) || withPage.find((g) => g.details.cover) || {}).details;

function headTags({ title, description, url, image, data }) {
  return [
    `<meta name="description" content="${esc(description)}">`,
    `<link rel="canonical" href="${esc(url)}">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="KillSta Games">`,
    `<meta property="og:title" content="${esc(title)}">`,
    `<meta property="og:description" content="${esc(description)}">`,
    `<meta property="og:url" content="${esc(url)}">`,
    image ? `<meta property="og:image" content="${esc(image)}">` : '',
    `<meta name="twitter:card" content="${image ? 'summary_large_image' : 'summary'}">`,
    data ? jsonLd(data) : '',
  ].filter(Boolean).join('\n  ');
}

function replaceBlock(file, name, content) {
  const full = path.join(ROOT, file);
  const html = fs.readFileSync(full, 'utf8');
  const re = new RegExp(`<!-- ${name}:start -->[\\s\\S]*?<!-- ${name}:end -->`);
  if (!re.test(html)) throw new Error(`${file}: markers <!-- ${name}:start/end --> not found`);
  fs.writeFileSync(full, html.replace(re, `<!-- ${name}:start -->\n  ${content}\n  <!-- ${name}:end -->`));
}

// ---- One static page per game ---------------------------------------------------------

function gameData(g, url) {
  const facts = L(g.details.facts) || [];
  const genre = (facts.find(([label]) => /^genere$/i.test(label)) || [])[1];
  return {
    '@context': 'https://schema.org',
    '@graph': [ORG, {
      '@type': 'VideoGame',
      '@id': url + '#game',
      name: g.title.it,
      alternateName: g.title.en !== g.title.it ? g.title.en : undefined,
      description: g.description.it,
      url,
      image: g.details.cover ? abs(g.details.cover) : undefined,
      genre: genre || undefined,
      keywords: (L(g.tags) || []).join(', ') || undefined,
      gamePlatform: 'Web browser',
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: 0, priceCurrency: 'EUR' },
      publisher: { '@id': ORG['@id'] },
      datePublished: g.added || undefined,
    }],
  };
}

const list = (tag, items) => `<${tag} class="game__list">${items.map((t) => `<li>${esc(fillEmail(t))}</li>`).join('')}</${tag}>`;
const section = (heading, body) => `<section class="game__section"><h2>${esc(heading)}</h2>${body}</section>`;

function gameBody(g) {
  const d = g.details;
  const title = g.title.it;
  const parts = [`<a class="game__back" href="./#giochi">${esc(it.backToGames)}</a>`, `<h1>${esc(title)}</h1>`,
    `<p class="lead">${esc(L(d.tagline) || L(g.description))}</p>`];
  const actions = [];
  if (g.url) {
    actions.push(`<a class="button button--primary" href="${esc(g.url)}">${esc(it.playNow)}</a>`);
    if (d.phone) actions.push(`<a class="button" href="${esc(g.url)}#installa">${esc(it.install)}</a>`);
  }
  if (actions.length) parts.push(`<div class="game__actions">${actions.join('')}</div>`);
  if (d.cover) parts.push(`<img class="game__cover" src="${esc(d.cover)}" alt="${esc(title)}">`);
  const facts = L(d.facts) || [];
  if (facts.length) parts.push(`<dl class="facts">${facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`);
  const story = L(d.story) || [];
  if (story.length) parts.push(section(it.story, story.map((t) => `<p>${esc(fillEmail(t))}</p>`).join('')));
  if (d.screenshots && d.screenshots.length) {
    parts.push(section(it.gallery, `<div class="gallery">${d.screenshots.map((s) =>
      `<a class="gallery__item" href="${esc(s.src)}" target="_blank" rel="noopener" aria-label="${esc((L(s.alt) || it.picture) + ' (' + it.opensNewTab + ')')}"><img src="${esc(s.src)}" alt="${esc(L(s.alt) || it.picture)}" loading="lazy"></a>`).join('')}</div>`));
  }
  [[it.chapters, 'ol', d.chapters], [it.howToPlay, 'ul', d.howToPlay], [it.phone, 'ul', d.phone], [it.notes, 'ul', d.notes]]
    .forEach(([heading, tag, value]) => { const items = L(value) || []; if (items.length) parts.push(section(heading, list(tag, items))); });
  return parts.join('\n    ');
}

const template = fs.readFileSync(path.join(ROOT, 'game.html'), 'utf8');
withPage.forEach((g) => {
  const url = abs(gamePage(g));
  const title = `${g.title.it} — KillSta Games`;
  const html = template
    .replace(/\s*<meta name="robots" content="noindex">/, '') // only the old dynamic game.html stays out of indexes
    .replace(/\s*<!-- One page for every game[^>]*-->/, `\n  <!-- Made by scripts/make-pages.js from js/games.js: edit the game there, then run the script again. -->`)
    .replace('<title>KillSta Games</title>', `<title>${esc(title)}</title>\n  ${headTags({
      title, description: L(g.details.tagline) || g.description.it, url,
      image: g.details.cover ? abs(g.details.cover) : '', data: gameData(g, url) })}`)
    .replace('<main id="game-page" class="section game"></main>',
      `<main id="game-page" class="section game" data-id="${esc(g.id)}">\n    ${gameBody(g)}\n  </main>`);
  write(gamePage(g), html);
});

// ---- Home and privacy -----------------------------------------------------------------

replaceBlock('index.html', 'seo', headTags({
  title: 'KillSta Games — giochi gratis nel browser',
  description: 'KillSta Games: giochi artigianali e gratuiti da giocare subito nel browser. Free handcrafted games to play right in your browser.',
  url: SITE,
  image: homeImage && homeImage.cover ? abs(homeImage.cover) : '',
  data: {
    '@context': 'https://schema.org',
    '@graph': [ORG,
      { '@type': 'WebSite', '@id': SITE + '#site', name: 'KillSta Games', url: SITE, inLanguage: ['it', 'en'], publisher: { '@id': ORG['@id'] } },
      { '@type': 'ItemList', '@id': SITE + '#games', name: 'I giochi', itemListElement: online.map((g, i) =>
        ({ '@type': 'ListItem', position: i + 1, url: abs(linkOf(g)), name: g.title.it })) }],
  },
}));

// Plain list of the games inside the grid: readers without JavaScript see it; the browser replaces it with the cards.
replaceBlock('index.html', 'games', games.map((g) =>
  `<a class="card" href="${esc(linkOf(g) || './#giochi')}"><div class="card__body"><h3 class="card__title">${esc(g.title.it)}</h3><p class="card__text">${esc(g.description.it)}</p></div></a>`)
  .join('\n  '));

replaceBlock('accessibilita.html', 'seo', headTags({
  title: 'Accessibilità — KillSta Games',
  description: 'Come usare KillSta Games con tastiera, lettore di schermo, zoom e meno movimento, gioco per gioco. How to use KillSta Games with a keyboard, a screen reader, zoom and less motion.',
  url: abs('accessibilita.html'),
}));

replaceBlock('privacy.html', 'seo', headTags({
  title: 'Privacy — KillSta Games',
  description: 'Informativa privacy di KillSta Games: quali dati vengono trattati e perché. Privacy notice of KillSta Games.',
  url: abs('privacy.html'),
}));

// ---- sitemap.xml and llms.txt -----------------------------------------------------------

const pages = ['', 'privacy.html', 'accessibilita.html', ...withPage.map(gamePage), ...online.map((g) => g.url)];
write('sitemap.xml', `<?xml version="1.0" encoding="utf-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...new Set(pages)].map((p) => `  <url><loc>${esc(abs(p))}</loc></url>`).join('\n')}
</urlset>
`);

write('llms.txt', `# KillSta Games

> Giochi artigianali e gratuiti da giocare subito nel browser, in italiano e inglese: niente da pagare, niente registrazione. Free handcrafted games to play right in the browser.

## Giochi / Games

${online.map((g) => `- [${g.title.it}](${abs(linkOf(g))}): ${g.description.it} / ${g.description.en}`).join('\n')}

## Altro / More

- [Privacy](${abs('privacy.html')}): come vengono trattati i dati / how data is handled
- [Accessibilità](${abs('accessibilita.html')}): come si usa ogni gioco con tastiera, lettore di schermo e zoom / how each game works with a keyboard, a screen reader and zoom
- [Novità (RSS)](${abs('feed.xml')}): nuovi giochi / new games
`);

console.log(`pages ready: ${withPage.length} game page(s), home, privacy, sitemap.xml (${new Set(pages).size} URLs), llms.txt`);
