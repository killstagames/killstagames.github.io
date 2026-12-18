// Italian and English texts of the game. The language is the one chosen on the KillSta site
// (same browser key 'killsta-lang'), otherwise the phone's language. Nothing is sent anywhere.
const TEXT = {
  it: {
    'page.description': 'Merate Christmas Race: una corsa in macchina per le vie del centro di Merate, ricostruite a cartone dalle foto.',
    'start.text': 'Corri lungo la via fino al traguardo a scacchi.',
    'start.keys': 'Tastiera: frecce o WASD, Spazio = freno a mano per il drift, N = cambia modalità, R = ricomincia.',
    'btn.go': 'Via!',
    'start.choose': 'Quando vuoi correre?',
    'btn.again': 'Ancora',
    'btn.rematch': 'Rivincita',
    'btn.duel': '👥 Sfida un amico',
    'btn.records': '🏆 Record',
    'btn.help': '❓ Come si gioca',
    'btn.shareGame': '📤 Condividi il gioco',
    'btn.shareRecords': '📤 Condividi i record',
    'btn.close': 'Chiudi',
    'btn.tiltOn': '📱 Sterza col telefono',
    'btn.tiltOff': '🎮 Usa i pulsanti',
    'btn.lang': 'EN',
    'label.lang': 'Switch to English',
    'label.sound': 'Suono acceso / spento',
    'label.mode': 'Cambia modalità',
    'label.duel': 'Sfida un amico',
    'label.left': 'Sinistra',
    'label.right': 'Destra',
    'label.handbrake': 'Freno a mano, drift',
    'label.brake': 'Freno e retromarcia',
    'label.gas': 'Acceleratore',
    'mode.day': 'Giorno',
    'mode.evening': 'Sera',
    'mode.snow': 'Neve',
    'mode.pick': 'Modalità',
    'records.title': '🏆 I tuoi record',
    'records.none': 'nessun tempo',
    'records.note': 'I tempi restano solo su questo telefono o computer. Tocca una modalità per giocarla.',
    'records.share': '🏁 Merate Christmas Race, i miei record: {list}. Riesci a battermi?',
    'share.game': '🏁 Merate Christmas Race: una corsa natalizia per le vie di Merate. Gioca gratis nel browser!',
    'share.copied': '✅ Link copiato',
    'help.title': '❓ Come si gioca',
    'help.goal': 'Arriva al traguardo a scacchi nel minor tempo possibile, senza sbattere contro i muri (frenano di brutto) e schivando le buche.',
    'help.phone': '📱 Telefono: tienilo in orizzontale e giralo come un volante per sterzare. Pulsante a destra = acceleri, a sinistra = freni (tenuto premuto da fermo fa retromarcia). ⤳ = freno a mano per il drift.',
    'help.keys': '⌨️ Computer: frecce o WASD per guidare, Spazio = freno a mano per il drift, N = cambia modalità, R = ricomincia.',
    'help.modes': '☀️ Giorno, 🌙 Sera con le luci di Natale, ❄️ Neve: la strada scivola e la macchina va di traverso. Ogni modalità ha il suo record.',
    'help.duel': '👥 Sfida un amico: due telefoni sulla stessa Wi-Fi, vi collegate con un codice QR e correte insieme.',
    'tilt.ask': '📱 Per sterzare col telefono premi il pulsante qui sotto e consenti il sensore di movimento.',
    'tilt.ok': '📱 Sterzo col telefono attivo: giralo come un volante.',
    'tilt.denied': '🔴 Il sensore di movimento non è disponibile o non è stato consentito: guida con i pulsanti ◀ ▶.',
    'rotate': 'Gira il telefono in orizzontale',
    'finish.title': 'Traguardo!',
    'finish.record': 'Nuovo record!',
    'finish.time': 'Tempo: {time} secondi su {metres} metri di via ({mode}).',
    'finish.best': '🏆 Il tuo miglior tempo in modalità {mode}: fai la foto e mostralo agli amici!',
    'finish.toBeat': '🏆 Record da battere ({mode}): {best} s',
    'duel.title': 'Sfida un amico',
    'duel.paste.summary': 'La fotocamera non apre il link?',
    'duel.paste.text': "Copia il link sotto il codice e incollalo qui sull'altro telefono.",
    'duel.paste.placeholder': 'Incolla qui il link',
    'duel.paste.go': 'Usa il link',
    'duel.qr': 'Codice QR da inquadrare',
    'duel.link': 'Link della sfida',
    'duel.connected': 'Telefoni collegati! 🟢',
    'duel.hostReady': 'Quando siete pronti premi Via!: la gara parte insieme sui due telefoni.',
    'duel.guestWait': 'Aspetta che il tuo amico prema Via!',
    'duel.lost': 'Collegamento perso 🔴',
    'duel.lostWifi': 'I telefoni non riescono a vedersi: devono essere sulla stessa Wi-Fi di casa (non quella "ospiti" di bar o alberghi) oppure uno fa da hotspot all\'altro.',
    'duel.friendLeft': 'Il tuo amico ha chiuso la gara.',
    'duel.preparing': 'Preparo il codice…',
    'duel.invite': 'Il tuo amico (stessa Wi-Fi) inquadra questo codice con la fotocamera del suo telefono e apre il link. Poi tu inquadri il codice che compare sul suo.',
    'duel.unsupported': 'Non funziona qui 🔴',
    'duel.unsupportedText': 'Questo browser non permette il collegamento diretto tra telefoni.',
    'duel.received': 'Sfida ricevuta!',
    'duel.replying': 'Preparo la risposta…',
    'duel.replyScan': 'Ora il tuo amico inquadra questo codice con la fotocamera del suo telefono.',
    'duel.badCode': 'Codice non valido 🔴',
    'duel.badInvite': 'Il codice della sfida è rovinato o scaduto: fatti mostrare quello nuovo.',
    'duel.connecting': 'Collego i telefoni…',
    'duel.wait': 'Un attimo.',
    'duel.badReply': "La risposta non va bene: rifate la sfida dall'inizio.",
    'duel.noLink': 'Non si collegano 🔴',
    'duel.noLinkText': 'I telefoni non si trovano: devono essere sulla stessa Wi-Fi di casa (non quella "ospiti") oppure uno fa da hotspot all\'altro. Riprova.',
    'duel.go': 'VIA!',
    'loading.left': 'Pronto tra {seconds} s…',
    'duel.waitFriend': 'Aspetta che arrivi il tuo amico…',
    'duel.won': '🏆 Hai vinto! L\'amico: {time} s',
    'duel.lostRace': "Ha vinto l'amico in {time} s. Rivincita?",
    'duel.wonTitle': 'Hai vinto!',
    'duel.second': 'Secondo!',
    'duel.handed': 'Codice ricevuto ✔',
    'duel.handedText': 'Torna alla scheda della gara che avevi aperto prima: questa puoi chiuderla.',
  },
  en: {
    'page.description': 'Merate Christmas Race: a car race through the streets of Merate town centre, rebuilt as a cartoon from photos.',
    'start.text': 'Race down the street to the chequered finish line.',
    'start.keys': 'Keyboard: arrows or WASD, Space = handbrake to drift, N = change mode, R = restart.',
    'btn.go': 'Go!',
    'start.choose': 'When do you want to race?',
    'btn.again': 'Again',
    'btn.rematch': 'Rematch',
    'btn.duel': '👥 Race a friend',
    'btn.records': '🏆 Records',
    'btn.help': '❓ How to play',
    'btn.shareGame': '📤 Share the game',
    'btn.shareRecords': '📤 Share my records',
    'btn.close': 'Close',
    'btn.tiltOn': '📱 Steer with the phone',
    'btn.tiltOff': '🎮 Use the buttons',
    'btn.lang': 'IT',
    'label.lang': 'Passa all\'italiano',
    'label.sound': 'Sound on / off',
    'label.mode': 'Change mode',
    'label.duel': 'Race a friend',
    'label.left': 'Left',
    'label.right': 'Right',
    'label.handbrake': 'Handbrake, drift',
    'label.brake': 'Brake and reverse',
    'label.gas': 'Accelerator',
    'mode.day': 'Day',
    'mode.evening': 'Evening',
    'mode.snow': 'Snow',
    'mode.pick': 'Mode',
    'records.title': '🏆 Your records',
    'records.none': 'no time yet',
    'records.note': 'Times stay only on this phone or computer. Tap a mode to play it.',
    'records.share': '🏁 Merate Christmas Race, my records: {list}. Can you beat me?',
    'share.game': '🏁 Merate Christmas Race: a Christmas race through the streets of Merate. Play free in the browser!',
    'share.copied': '✅ Link copied',
    'help.title': '❓ How to play',
    'help.goal': 'Reach the chequered finish line as fast as you can, without hitting the walls (they slow you down hard) and dodging the potholes.',
    'help.phone': '📱 Phone: hold it sideways and turn it like a steering wheel. Right button = accelerate, left button = brake (hold it when stopped to reverse). ⤳ = handbrake to drift.',
    'help.keys': '⌨️ Computer: arrows or WASD to drive, Space = handbrake to drift, N = change mode, R = restart.',
    'help.modes': '☀️ Day, 🌙 Evening with Christmas lights, ❄️ Snow: the road is slippery and the car slides sideways. Each mode keeps its own record.',
    'help.duel': '👥 Race a friend: two phones on the same Wi-Fi connect with a QR code and race together.',
    'tilt.ask': '📱 To steer with the phone, press the button below and allow the motion sensor.',
    'tilt.ok': '📱 Phone steering on: turn it like a steering wheel.',
    'tilt.denied': '🔴 The motion sensor is not available or was not allowed: drive with the ◀ ▶ buttons.',
    'rotate': 'Turn your phone sideways',
    'finish.title': 'Finish!',
    'finish.record': 'New record!',
    'finish.time': 'Time: {time} seconds over {metres} metres of street ({mode}).',
    'finish.best': '🏆 Your best time in {mode} mode: take a picture and show your friends!',
    'finish.toBeat': '🏆 Record to beat ({mode}): {best} s',
    'duel.title': 'Race a friend',
    'duel.paste.summary': 'The camera does not open the link?',
    'duel.paste.text': 'Copy the link under the code and paste it here on the other phone.',
    'duel.paste.placeholder': 'Paste the link here',
    'duel.paste.go': 'Use the link',
    'duel.qr': 'QR code to scan',
    'duel.link': 'Race link',
    'duel.connected': 'Phones connected! 🟢',
    'duel.hostReady': 'When you are both ready press Go!: the race starts on both phones together.',
    'duel.guestWait': 'Wait for your friend to press Go!',
    'duel.lost': 'Connection lost 🔴',
    'duel.lostWifi': 'The phones cannot see each other: they must be on the same home Wi-Fi (not a "guest" network of a bar or hotel), or one is a hotspot for the other.',
    'duel.friendLeft': 'Your friend left the race.',
    'duel.preparing': 'Making the code…',
    'duel.invite': 'Your friend (same Wi-Fi) scans this code with the phone camera and opens the link. Then you scan the code that appears on their phone.',
    'duel.unsupported': 'Not working here 🔴',
    'duel.unsupportedText': 'This browser does not allow a direct link between phones.',
    'duel.received': 'Challenge received!',
    'duel.replying': 'Making the reply…',
    'duel.replyScan': 'Now your friend scans this code with the phone camera.',
    'duel.badCode': 'Invalid code 🔴',
    'duel.badInvite': 'The challenge code is damaged or expired: ask for a new one.',
    'duel.connecting': 'Connecting the phones…',
    'duel.wait': 'One moment.',
    'duel.badReply': 'The reply is not valid: start the challenge again.',
    'duel.noLink': 'Not connecting 🔴',
    'duel.noLinkText': 'The phones cannot find each other: they must be on the same home Wi-Fi (not a "guest" one), or one is a hotspot for the other. Try again.',
    'duel.go': 'GO!',
    'loading.left': 'Ready in {seconds} s…',
    'duel.waitFriend': 'Waiting for your friend to finish…',
    'duel.won': '🏆 You won! Your friend: {time} s',
    'duel.lostRace': 'Your friend won in {time} s. Rematch?',
    'duel.wonTitle': 'You won!',
    'duel.second': 'Second!',
    'duel.handed': 'Code received ✔',
    'duel.handedText': 'Go back to the race tab you opened before: you can close this one.',
  },
};

const LANG_KEY = 'killsta-lang';
function readLang() {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved in TEXT) return saved;
  } catch { /* storage blocked: fall back to the phone's language */ }
  return (navigator.language || 'it').toLowerCase().startsWith('it') ? 'it' : 'en';
}

let lang = readLang();
const listeners = [];

export function t(key, values = {}) {
  let text = TEXT[lang][key] ?? TEXT.it[key] ?? key;
  for (const [name, value] of Object.entries(values)) text = text.replaceAll(`{${name}}`, value);
  return text;
}

// Fills every element marked data-i18n (text), data-i18n-label (aria-label) or data-i18n-placeholder.
export function applyTexts() {
  document.documentElement.lang = lang;
  document.querySelector('meta[name="description"]')?.setAttribute('content', t('page.description'));
  for (const node of document.querySelectorAll('[data-i18n]')) node.textContent = t(node.dataset.i18n);
  for (const node of document.querySelectorAll('[data-i18n-label]')) node.setAttribute('aria-label', t(node.dataset.i18nLabel));
  for (const node of document.querySelectorAll('[data-i18n-placeholder]')) node.placeholder = t(node.dataset.i18nPlaceholder);
  for (const listener of listeners) listener(lang);
}

export function onLangChange(listener) {
  listeners.push(listener);
}

export function toggleLang() {
  lang = lang === 'it' ? 'en' : 'it';
  try { localStorage.setItem(LANG_KEY, lang); } catch { /* keep it for this visit only */ }
  applyTexts();
}
