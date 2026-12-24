// Loaded in <head> so language and theme are applied before the page is drawn.
(function () {
  'use strict';

  const root = document.documentElement;
  const LANGS = ['it', 'en'];
  const THEMES = ['snow', 'dark', 'light']; // the first one is the default

  function read(key) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function write(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch {
      // Storage blocked: the choice lasts for this page view only.
    }
  }

  let lang = read('killsta-lang');
  if (!LANGS.includes(lang)) {
    lang = (navigator.language || 'it').toLowerCase().startsWith('it') ? 'it' : 'en';
  }

  let theme = read('killsta-theme');
  if (!THEMES.includes(theme)) {
    theme = THEMES[0];
  }

  root.lang = lang;
  root.dataset.theme = theme;

  window.KILLSTA_PREFS = {
    lang,
    langs: LANGS,
    theme,
    themes: THEMES,
    read,
    write,
    setLang(value) {
      write('killsta-lang', value);
      window.location.reload();
    },
    setTheme(value) {
      root.dataset.theme = value;
      write('killsta-theme', value);
    },
  };
})();
