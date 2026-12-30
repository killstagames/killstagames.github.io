(function () {
  'use strict';

  const config = window.KILLSTA_CONFIG || {};
  const games = window.KILLSTA_GAMES || [];
  const prefs = window.KILLSTA_PREFS;
  const strings = window.KILLSTA_STRINGS[prefs.lang];

  const byId = (id) => document.getElementById(id);

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function link(href, text, className) {
    const node = el('a', className, text);
    node.href = href;
    return node;
  }

  function button(text, className) {
    const node = el('button', className, text);
    node.type = 'button';
    return node;
  }

  // A row of buttons where one is chosen: languages and themes in the menu.
  function switchGroup(label, values, current, onPick, paint) {
    const group = el('div', 'switch');
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', label);
    values.forEach((value) => {
      const choice = button('', 'switch__item');
      paint(choice, value);
      choice.setAttribute('aria-pressed', String(value === current));
      choice.addEventListener('click', () => {
        [...group.children].forEach((item) => item.setAttribute('aria-pressed', String(item === choice)));
        onPick(value);
      });
      group.appendChild(choice);
    });
    return group;
  }

  // ---- Christmas greeting: a click stops the wheel of names, another one starts it again ----

  const wheel = document.querySelector('.xmas__wheel');
  if (wheel) {
    wheel.addEventListener('click', () => {
      wheel.setAttribute('aria-pressed', String(wheel.getAttribute('aria-pressed') !== 'true'));
    });
  }

  // ---- Shared menu and footer ----------------------------------------------

  function renderNav() {
    const nav = byId('nav');
    if (!nav) return;
    nav.setAttribute('aria-label', strings.navLabel);

    // Keyboard and screen-reader users jump over the menu straight to the page content.
    const main = document.querySelector('main');
    if (main) {
      if (!main.id) main.id = 'contenuto';
      main.tabIndex = -1;
      document.body.prepend(link('#' + main.id, strings.skip, 'skip-link'));
    }

    const brand = link('./', '', 'brand');
    const logo = el('img');
    logo.src = 'assets/favicon.svg';
    logo.alt = '';
    logo.width = 36;
    logo.height = 36;
    const name = el('span', '', 'KillSta ');
    name.appendChild(el('b', '', 'Games'));
    brand.append(logo, name);

    const links = el('div', 'nav__links');
    links.append(link('./#giochi', strings.navGames));

    const langs = switchGroup(strings.langGroup, prefs.langs, prefs.lang, (code) => {
      if (code !== prefs.lang) prefs.setLang(code);
    }, (choice, code) => {
      choice.textContent = code.toUpperCase();
      choice.lang = code;
      choice.setAttribute('aria-label', strings.langNames[code]);
    });

    const themeIcons = { snow: '❄️', dark: '🌙', light: '☀️' };
    const theme = switchGroup(strings.themeGroup, prefs.themes, prefs.theme, (value) => {
      prefs.setTheme(value);
      track('theme-' + value);
    }, (choice, value) => {
      choice.textContent = themeIcons[value];
      choice.title = strings.themeNames[value];
      choice.setAttribute('aria-label', strings.themeNames[value]);
    });

    links.append(langs, theme);
    nav.append(brand, links);
  }

  function renderFooter() {
    const footer = byId('footer');
    if (!footer) return;

    const left = el('p', '', `© ${new Date().getFullYear()} KillSta Games · ${strings.footerFree}`);
    const right = el('p');
    right.append(link('feed.xml', strings.feed), link('accessibilita.html', strings.accessibility), link('privacy.html', strings.privacy));
    footer.append(left, right);
  }

  // ---- Visit counting (GoatCounter: no cookies, no consent needed) ----------
  // Switched off until config.goatcounterCode is set. count.js is a copy kept in this site,
  // so the only thing leaving the visitor's browser is the small count message to goatcounter.com.

  function startCounting() {
    if (!config.goatcounterCode) return;
    const script = document.createElement('script');
    script.async = true;
    script.src = 'js/count.js';
    script.dataset.goatcounter = 'https://' + encodeURIComponent(config.goatcounterCode) + '.goatcounter.com/count';
    document.head.appendChild(script);
  }

  // "Share" button: opens the phone's share menu, or copies the page link on computers. Nothing is sent anywhere by the site.
  function shareButton(game, title) {
    const node = button(strings.share, 'button');
    node.setAttribute('aria-live', 'polite');
    node.addEventListener('click', async () => {
      track('share-' + game.id);
      const data = { title: title + ' — KillSta Games', url: location.href };
      try {
        if (navigator.share) { await navigator.share(data); return; }
        await navigator.clipboard.writeText(data.url);
        node.textContent = strings.shareCopied;
        setTimeout(() => { node.textContent = strings.share; }, 2500);
      } catch (error) { /* share window closed by the visitor: nothing to do */ }
    });
    return node;
  }

  // Counts a click as a named event (e.g. "play-giallo-di-san-giorgio"); a no-op when counting is off.
  function track(eventName) {
    if (config.goatcounterCode && window.goatcounter && typeof window.goatcounter.count === 'function') {
      window.goatcounter.count({ event: true, path: eventName, title: eventName });
    }
  }

  // ---- Game catalogue ------------------------------------------------------

  // A catalogue text is either a plain string or one text per language.
  const localized = (value) => (value && typeof value === 'object' && !Array.isArray(value) ? value[prefs.lang] : value);

  // Static page made by scripts/make-pages.js; the old game.html?id=... link keeps working too.
  const gamePageUrl = (game) => 'gioco-' + encodeURIComponent(game.id) + '.html';

  function trackPlay(node, game) {
    node.addEventListener('click', () => track('play-' + game.id));
  }

  // A card opens the game's own page when it has one, otherwise the game itself.
  function gameCard(game) {
    const playable = Boolean(game.url);
    const details = game.details;
    const title = localized(game.title);
    const clickable = playable || Boolean(details);
    const card = el(
      clickable ? 'a' : 'div',
      'card' + (playable ? '' : ' card--soon') + (game.featured ? ' card--featured' : '')
    );
    if (details) card.href = gamePageUrl(game);
    else if (playable) {
      card.href = game.url;
      trackPlay(card, game);
    }

    const cover = el('div', 'card__cover');
    const [from, to] = game.colors || ['#475569', '#1e293b'];
    cover.style.background = `linear-gradient(135deg, ${from}, ${to})`;
    if (details && details.cover) {
      const picture = el('img', 'card__image');
      picture.src = details.cover;
      picture.alt = '';
      picture.loading = 'lazy';
      cover.appendChild(picture);
    } else {
      const emoji = el('span', 'card__emoji', game.emoji);
      emoji.setAttribute('aria-hidden', 'true'); // decoration: the title says what the game is
      cover.appendChild(emoji);
    }
    cover.appendChild(el('span', 'card__badge', playable ? strings.free : strings.soon));
    card.appendChild(cover);

    const body = el('div', 'card__body');
    if (game.featured) body.appendChild(el('span', 'card__featured', strings.featured));
    body.appendChild(el('h3', 'card__title', title));
    body.appendChild(el('p', 'card__text', localized(game.description)));
    const tags = el('ul', 'card__tags');
    (localized(game.tags) || []).forEach((tag) => tags.appendChild(el('li', '', tag)));
    body.appendChild(tags);
    body.appendChild(el('span', 'card__cta', details ? strings.discover : playable ? strings.play : strings.soonCta));
    card.appendChild(body);
    return card;
  }

  // ---- A game's own page (game.html?id=...) --------------------------------

  // "{email}" in a game text becomes the contact address from config.js.
  const fillEmail = (text) => text.replace('{email}', config.contactEmail || strings.noContact);

  function textSection(heading, tag, items) {
    if (!items || !items.length) return null;
    const section = el('section', 'game__section');
    section.appendChild(el('h2', '', heading));
    if (tag === 'p') items.forEach((text) => section.appendChild(el('p', '', fillEmail(text))));
    else {
      const list = el(tag, 'game__list');
      items.forEach((text) => list.appendChild(el('li', '', fillEmail(text))));
      section.appendChild(list);
    }
    return section;
  }

  function renderGamePage() {
    const page = byId('game-page');
    if (!page) return;

    // The static page already holds the Italian text for readers without JavaScript; it is redrawn in the chosen language.
    const id = new URLSearchParams(window.location.search).get('id') || page.dataset.id;
    const game = games.find((candidate) => candidate.id === id && candidate.details);
    page.textContent = '';
    page.appendChild(link('./#giochi', strings.backToGames, 'game__back'));
    if (!game) {
      page.appendChild(el('h1', '', strings.gameNotFound));
      return;
    }

    const details = game.details;
    const title = localized(game.title);
    document.title = `${title} — KillSta Games`;

    page.appendChild(el('h1', '', title));
    page.appendChild(el('p', 'lead', localized(details.tagline) || localized(game.description)));

    const actions = el('div', 'game__actions');
    if (game.url) {
      const play = link(game.url, strings.playNow, 'button button--primary');
      trackPlay(play, game);
      actions.appendChild(play);
      // Games with a phone section are installable: #installa makes the game show its install box.
      if (details.phone) actions.appendChild(link(game.url + '#installa', strings.install, 'button'));
    }
    actions.appendChild(shareButton(game, title));
    page.appendChild(actions);

    if (details.cover) {
      const cover = el('img', 'game__cover');
      cover.src = details.cover;
      cover.alt = title;
      page.appendChild(cover);
    }

    const facts = localized(details.facts);
    if (facts && facts.length) {
      const list = el('dl', 'facts');
      facts.forEach(([label, value]) => {
        const item = el('div');
        item.append(el('dt', '', label), el('dd', '', value));
        list.appendChild(item);
      });
      page.appendChild(list);
    }

    const sections = [textSection(strings.story, 'p', localized(details.story))];

    if (details.screenshots && details.screenshots.length) {
      const gallery = el('section', 'game__section');
      gallery.appendChild(el('h2', '', strings.gallery));
      const grid = el('div', 'gallery');
      details.screenshots.forEach((shot) => {
        const frame = link(shot.src, '', 'gallery__item');
        frame.target = '_blank';
        frame.rel = 'noopener';
        const picture = el('img');
        picture.src = shot.src;
        picture.alt = localized(shot.alt) || strings.picture;
        // The link's name says what the picture shows and that it opens elsewhere.
        frame.setAttribute('aria-label', `${picture.alt} (${strings.opensNewTab})`);
        picture.loading = 'lazy';
        frame.appendChild(picture);
        grid.appendChild(frame);
      });
      gallery.appendChild(grid);
      sections.push(gallery);
    }

    sections.push(
      textSection(strings.chapters, 'ol', localized(details.chapters)),
      textSection(strings.howToPlay, 'ul', localized(details.howToPlay)),
      textSection(strings.phone, 'ul', localized(details.phone)),
      textSection(strings.notes, 'ul', localized(details.notes))
    );
    sections.filter(Boolean).forEach((section) => page.appendChild(section));
  }

  function renderGames() {
    const grid = byId('games');
    if (!grid) return;
    grid.textContent = ''; // drops the plain list written for readers without JavaScript
    // Featured games first; the sort keeps the catalogue order otherwise.
    [...games]
      .sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)))
      .forEach((game) => grid.appendChild(gameCard(game)));
    document.querySelectorAll('[data-game-count]').forEach((node) => {
      node.textContent = String(games.length);
    });
  }

  // ---- Contact -------------------------------------------------

  function setupContact() {
    document.querySelectorAll('[data-contact-email]').forEach((node) => {
      node.textContent = config.contactEmail || strings.noContact;
    });
    document.querySelectorAll('[data-contact-link]').forEach((node) => {
      node.textContent = config.contactEmail || strings.noContact;
      if (config.contactEmail) node.href = 'mailto:' + config.contactEmail;
    });
    // "Collaborate with us" button: opens the visitor's own mail program with the subject filled in.
    document.querySelectorAll('[data-contact-mail]').forEach((node) => {
      if (!config.contactEmail) return;
      node.href = 'mailto:' + config.contactEmail + '?subject=' + encodeURIComponent(strings.collaborateSubject);
      node.addEventListener('click', () => track('collaborate'));
      node.hidden = false;
    });
  }

  function setupTitle() {
    // The <title> tag is Italian; the English one sits in <html data-title-en>.
    const english = document.documentElement.dataset.titleEn;
    if (prefs.lang === 'en' && english) document.title = english;
  }

  setupTitle();
  renderNav();
  renderFooter();
  renderGames();
  renderGamePage();
  setupContact();
  startCounting();
})();
