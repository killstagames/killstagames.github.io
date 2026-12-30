// Lets the game be installed as an app (works offline afterwards). Nothing is sent anywhere.
// When the page is opened with #installa (the site's "Installa" button) a small box explains how.
(function () {
  'use strict';
  if (location.protocol.startsWith('http') && 'serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
  if (location.hash !== '#installa') return;
  if (matchMedia('(display-mode: standalone)').matches || navigator.standalone) return; // already an app

  const box = document.createElement('div');
  box.style.cssText = 'position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:30;'
    + 'background:#0a0e2d;color:#fff;border:2px solid #ffd54f;border-radius:14px;padding:14px 34px 14px 18px;'
    + 'font:16px/1.4 "Segoe UI",Arial,sans-serif;max-width:90vw;text-align:center;box-shadow:0 6px 20px #000a';
  const text = document.createElement('div');
  const close = document.createElement('button');
  close.textContent = '✕';
  close.setAttribute('aria-label', 'Chiudi');
  close.style.cssText = 'position:absolute;top:4px;right:6px;background:none;border:0;color:#fff;font-size:18px;padding:4px 8px';
  close.onclick = () => box.remove();
  const go = document.createElement('button');
  go.textContent = '↓ Installa';
  go.hidden = true;
  go.style.cssText = 'margin-top:10px';
  box.append(close, text, go);
  document.body.appendChild(box);

  const say = (message) => { text.textContent = message; };
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (ios) { say('Per installare il gioco tocca il tasto Condividi e poi «Aggiungi alla schermata Home».'); return; }

  say('Preparo l’installazione…');
  let offer = null;
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    offer = e;
    say('Tocca «Installa»: poi trovi il gioco tra le tue app e funziona anche senza internet.');
    go.hidden = false;
  });
  go.onclick = () => { if (offer) { offer.prompt(); offer = null; go.hidden = true; } };
  window.addEventListener('appinstalled', () => { go.hidden = true; say('Installato! Lo trovi tra le tue app. Buon divertimento!'); });
  setTimeout(() => {
    if (!offer) say('Per installare il gioco apri il menu del browser (⋮ o ⋯) e scegli «Installa app» oppure «Aggiungi a schermata Home».');
  }, 4000);
})();
