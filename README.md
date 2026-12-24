# KillSta Games

> [!summary]
> **What:** the home page of KillSta Games: a showcase with one card per game and a cookie-free visit counter (GoatCounter). No advertising, no donation button (both dropped for now).
> **Impact:** online at https://killstagames.github.io/; "Dem e il giallo di San Giorgio" is playable. No cookies, so no consent banner. Counting is on (GoatCounter code `killsta`).
> **Open points:** confirm the e-mail link sent by GoatCounter; first publish to the `killstagames` organization still to do.
> **Next step:** publish, then check that a click appears on killsta.goatcounter.com.

## Preview on this computer

```powershell
node scripts/serve.js
```

Then open http://localhost:4780.

## Everyday changes

| I want to... | File | What to do |
|---|---|---|
| Add a game | `js/games.js` | Copy one block, change title, text (Italian and English), emoji, colours |
| Change a menu or button word | `js/strings.js` | Edit the word in both languages |
| Change the colours | `css/style.css` | Dark theme at the top, light theme right below |
| Make a game playable | `js/games.js` | Put its public address in `url` |
| Switch on visit counting | `js/config.js` | Paste the GoatCounter code (the part before `.goatcounter.com`) in `goatcounterCode` |
| Announce a new game in the news feed | `js/games.js`, then `node scripts/make-feed.js` | Add `added: 'YYYY-MM-DD'` to the game and run the script: it rewrites `feed.xml` |
| Keep pages readable by search engines and AI assistants | `node scripts/make-pages.js` | Run after any change to `js/games.js`: rewrites the game pages, the home list, `sitemap.xml` and `llms.txt` |
| Keep the site usable by people with disabilities | `accessibilita.html` | After adding a game or changing its controls, update the table there (Italian and English): keyboard, pause, what a screen reader reads. Every control must work from the keyboard and show its focus |
| Show a contact on the privacy page | `js/config.js` | Fill `contactEmail` |

## A page for a single game

A game gets its own page (`gioco-<id>.html`, written by `node scripts/make-pages.js`; the old `game.html?id=<id>` link still works) when its block in `js/games.js` has a `details` part: cover picture, tagline, facts, story, chapters, how to play, notes, screenshots. Every part is optional and comes in Italian and English. Pictures go in `assets/games/<id>/`. The card on the home page then opens that page instead of the game. Example: `giallo-di-san-giorgio`.

## Visit counting (GoatCounter)

- Free account at goatcounter.com; the site code is the first part of your counter address.
- `js/count.js` is a copy of GoatCounter's script (ISC licence) kept in this site: the only thing sent out is a small message to `<code>.goatcounter.com/count` (page, referrer, screen width, browser type, button clicks). No cookies, no IP stored. "Individual pageviews" is ON in the GoatCounter settings, so each visit is kept as its own anonymous row (random session code, no IP); the Privacy page says so.
- Counted: visits, pages, referrers, countries, clicks on game buttons (`play-<game id>`) and theme changes (`theme-light` / `theme-dark`). Reports are on your GoatCounter page.
- To exclude your own browser: open any page of the site with `#toggle-goatcounter` at the end.
- Local previews (localhost) are never counted.

## Games left out on purpose

- **smks** (kart game): it uses names and characters of a well-known commercial game. Publishing it next to donations and advertising is a legal risk; rename and redraw first.
- **Tank** and **the platformer**: both are close to classic commercial games; check names and looks before listing them.

## Languages and themes

- Two languages, Italian and English, chosen with the IT / EN switch in the menu. First visit: Italian for Italian browsers, English for everyone else.
- Two themes, dark and light, chosen with the sun / moon button. First visit: the theme of the visitor's device.
- Both choices are remembered in the visitor's browser only.

## Q&A

- **Why no cookie banner?** GoatCounter sets no cookies and builds no profile of the visitor, so no consent is needed. If advertising or another tracker is added later, a consent banner must come back first.
- **Why not Google AdSense?** It requires a domain of its own (not a path on github.io) and a certified consent banner in Europe; dropped for now.
- **What is a site code?** The short name of your GoatCounter counter, e.g. `killsta` for `killsta.goatcounter.com`.
