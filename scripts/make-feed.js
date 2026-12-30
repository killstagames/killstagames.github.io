// Builds feed.xml (Atom news feed) from js/games.js: one entry per game that is online and has an "added" date.
// Run with: node scripts/make-feed.js   -- local only, nothing is sent anywhere.
const fs = require('fs');
const path = require('path');
const { ROOT, SITE, esc, gamePage, games: catalogue } = require('./site-data');

const games = catalogue.filter((g) => g.url && g.added).sort((a, b) => b.added.localeCompare(a.added));
const updated = (games[0] ? games[0].added : '2026-01-01') + 'T00:00:00Z';

const entries = games.map((g) => `  <entry>
    <title>${esc(g.title.it)} / ${esc(g.title.en)}</title>
    <link href="${SITE}${esc(g.details ? gamePage(g) : g.url)}"/>
    <id>${SITE}game/${esc(g.id)}</id>
    <updated>${g.added}T00:00:00Z</updated>
    <summary>${esc(g.description.it)} — ${esc(g.description.en)}</summary>
  </entry>`).join('\n');

fs.writeFileSync(path.join(ROOT, 'feed.xml'), `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>KillSta Games</title>
  <subtitle>Nuovi giochi / New games</subtitle>
  <link href="${SITE}feed.xml" rel="self"/>
  <link href="${SITE}"/>
  <id>${SITE}</id>
  <updated>${updated}</updated>
${entries}
</feed>
`);
console.log(`feed.xml ready: ${games.length} entr${games.length === 1 ? 'y' : 'ies'}`);
