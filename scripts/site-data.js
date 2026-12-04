// Shared by the build scripts: loads the site's own data files (catalogue, texts, settings) the same way
// the browser does. Local only: it reads files, nothing is sent anywhere.
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const SITE = 'https://killstagames.github.io/';

const window = {};
['js/config.js', 'js/strings.js', 'js/games.js'].forEach((file) =>
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, file), 'utf8'), { window }));

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// The static page of a game with "details"; the old game.html?id=... link keeps working.
const gamePage = (game) => 'gioco-' + game.id + '.html';

module.exports = {
  ROOT,
  SITE,
  esc,
  gamePage,
  games: window.KILLSTA_GAMES,
  strings: window.KILLSTA_STRINGS,
  config: window.KILLSTA_CONFIG || {},
};
