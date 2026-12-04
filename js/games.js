// The game catalogue. To add a game, copy one block and edit it.
// Texts come in two languages: it (Italian) and en (English).
// url: public address of the game. Empty ('') shows the card as "In arrivo".
// colors: the two colours of the card cover.
// added: date (YYYY-MM-DD) the game went online; used by the news feed (scripts/make-feed.js).
window.KILLSTA_GAMES = [
  {
    id: 'faro-isola-pernacchia',
    title: { it: 'Il Faro di Isola Pernacchia', en: 'The Lighthouse of Pernacchia Island' },
    description: {
      it: 'Il faro dell\'isola si è spento: un\'avventura comica tra moli, grotte e pirati.',
      en: 'The island lighthouse has gone dark: a comic adventure of piers, caves and pirates.',
    },
    emoji: '🗺️',
    tags: { it: ['Avventura', 'Famiglia'], en: ['Adventure', 'Family'] },
    colors: ['#f59e0b', '#b45309'],
    url: 'games/faro-isola-pernacchia/',
    added: '2026-11-30',
    // "details" gives the game its own page (gioco-<id>.html, made by scripts/make-pages.js). Every part is optional.
    details: {
      cover: 'assets/games/faro-isola-pernacchia/molo.jpg',
      tagline: {
        it: 'Un\'avventura da ridere per tutta la famiglia, con le voci dei personaggi.',
        en: 'A funny adventure for the whole family, with voiced characters.',
      },
      facts: {
        it: [
          ['Genere', 'Avventura punta e clicca'],
          ['Giocatori', '1'],
          ['Si gioca con', 'Mouse o dito: computer, telefono, tablet'],
          ['Lingua del gioco', 'Italiano, con le voci'],
        ],
        en: [
          ['Genre', 'Point-and-click adventure'],
          ['Players', '1'],
          ['Played with', 'Mouse or finger: computer, phone, tablet'],
          ['Game language', 'Italian only, voiced'],
        ],
      },
      story: {
        it: [
          'Su Isola Pernacchia il vecchio faro si è spento, e senza la sua luce le barche non trovano più la strada di casa.',
          'Tu sei un ragazzino con il berretto rosso e tanta voglia di avventura, e il nome lo scegli all\'inizio. Parti dal molo per riaccenderlo: parla con pescatori, gabbiani e osti, esplora grotte e spiagge e raccoglie tutto quello che può servire.',
          'Ma dietro il buio c\'è lo zampino di una misteriosa nave nera, e qualcuno dovrà salirci a bordo.',
        ],
        en: [
          'On Pernacchia Island the old lighthouse has gone dark, and without its light the boats can no longer find their way home.',
          'You are a boy with a red cap and a taste for adventure, and you choose his name at the start. You set off from the pier to light it again: talking to fishermen, seagulls and innkeepers, exploring caves and beaches and collecting anything that might help.',
          'But behind the darkness lurks a mysterious black ship, and someone will have to climb aboard.',
        ],
      },
      chapters: {
        it: ['Il faro spento', 'La nave nera'],
        en: ['The dark lighthouse', 'The black ship'],
      },
      howToPlay: {
        it: [
          'Clicca (o tocca, su telefono) la scena per camminare.',
          'Scegli un\'azione (Guarda, Prendi, Usa, Parla) e poi clicca una cosa o una persona.',
          'Clicca un oggetto e poi una persona o un altro oggetto per usarli insieme.',
          '"Aiuto" ti dà un suggerimento, "Cose" mostra tutto ciò che si può cliccare.',
          'La partita si salva da sola nel tuo browser: puoi chiudere e riprendere quando vuoi.',
        ],
        en: [
          'Click (or tap, on a phone) the scene to walk.',
          'Pick an action (Guarda = look, Prendi = take, Usa = use, Parla = talk), then click a thing or a person.',
          'Click an item, then a person or another item, to use them together.',
          '"Aiuto" gives you a hint, "Cose" shows everything you can click.',
          'The game saves itself in your browser: close it and pick it up again whenever you like.',
        ],
      },
      phone: {
        it: [
          'Funziona anche su telefono e tablet: si gioca toccando lo schermo, meglio tenendolo in orizzontale.',
          'Si può installare come app direttamente dal sito, senza negozi di app e senza costi. Una volta installato funziona anche senza internet.',
          'Come si installa: apri il gioco dal browser, poi apri il menu del browser (⋮ o ⋯) e scegli "Installa app" oppure "Aggiungi a schermata Home". Su iPhone e iPad: tocca il tasto Condividi e poi "Aggiungi alla schermata Home".',
          'Qualcosa non va sul tuo dispositivo? Scrivimi a {email}: così posso sistemarlo. Grazie per l\'aiuto!',
        ],
        en: [
          'It also works on phones and tablets: you play by tapping the screen, best held sideways.',
          'It can be installed as an app straight from the site, with no app store and no cost. Once installed it also works without internet.',
          'How to install: open the game in your browser, open the browser menu (⋮ or ⋯) and choose "Install app" or "Add to Home screen". On iPhone and iPad: tap the Share button, then "Add to Home Screen".',
          'Something not working on your device? Write to me at {email} so I can fix it. Thank you for helping!',
        ],
      },
      notes: {
        it: [
          'Questa è la prima storia delle avventure di Isola Pernacchia. La seconda, "L\'Isola Maya", si gioca già; quella di Natale arriverà presto.',
          'Le voci si scaricano man mano che giochi: la prima volta serve internet, poi restano sul dispositivo.',
        ],
        en: [
          'This is the first of the Pernacchia Island adventures. The second, "The Maya Island", is already playable; the Christmas one is coming soon.',
          'The voices download as you play: the first time you need internet, then they stay on the device.',
        ],
      },
      screenshots: [
        { src: 'assets/games/faro-isola-pernacchia/molo.jpg', alt: { it: 'Il molo al tramonto, con il vecchio pescatore e il faro sullo sfondo', en: 'The pier at sunset, with the old fisherman and the lighthouse in the background' } },
        { src: 'assets/games/faro-isola-pernacchia/piazza.jpg', alt: { it: 'La piazza del paese sull\'isola', en: 'The village square on the island' } },
        { src: 'assets/games/faro-isola-pernacchia/taverna.jpg', alt: { it: 'Dentro la taverna', en: 'Inside the tavern' } },
        { src: 'assets/games/faro-isola-pernacchia/grotta.jpg', alt: { it: 'La grotta', en: 'The cave' } },
        { src: 'assets/games/faro-isola-pernacchia/faro_cima.jpg', alt: { it: 'In cima al faro', en: 'At the top of the lighthouse' } },
        { src: 'assets/games/faro-isola-pernacchia/ponte.jpg', alt: { it: 'Sul ponte della nave nera', en: 'On the deck of the black ship' } },
      ],
    },
  },
  {
    id: 'isola-maya',
    title: { it: 'L\'Isola Maya', en: 'The Maya Island' },
    description: {
      it: 'La seconda avventura: naufrago ai tempi dei Maya, devi calmare un vulcano brontolone.',
      en: 'The second adventure: shipwrecked in Maya times, you must calm a grumbling volcano.',
    },
    emoji: '🌋',
    tags: { it: ['Avventura', 'Famiglia'], en: ['Adventure', 'Family'] },
    colors: ['#22c55e', '#14532d'],
    url: 'games/isola-maya/',
    added: '2026-12-02',
    details: {
      cover: 'assets/games/isola-maya/spiaggia.jpg',
      tagline: {
        it: 'Giungla, piramidi e cioccolata sacra: un\'avventura da ridere ai tempi dei Maya, con le voci dei personaggi.',
        en: 'Jungle, pyramids and sacred chocolate: a funny adventure in Maya times, with voiced characters.',
      },
      facts: {
        it: [
          ['Genere', 'Avventura punta e clicca'],
          ['Giocatori', '1'],
          ['Si gioca con', 'Mouse o dito: computer, telefono, tablet'],
          ['Luoghi', '6: spiaggia, giungla, villaggio, casa Maya, cenote e piramide'],
          ['Lingua del gioco', 'Italiano, con le voci'],
        ],
        en: [
          ['Genre', 'Point-and-click adventure'],
          ['Players', '1'],
          ['Played with', 'Mouse or finger: computer, phone, tablet'],
          ['Places', '6: beach, jungle, village, Maya house, cenote and pyramid'],
          ['Game language', 'Italian only, voiced'],
        ],
      },
      story: {
        it: [
          'Una burrasca improvvisa travolge la tua nave e ti sbatte su una spiaggia sconosciuta (il nome del capitano lo scegli tu). Siamo nell\'anno 800, su un\'isola dei Maya.',
          'Sopra il villaggio il Vulcano Pernacchione brontola sempre più forte, e gli abitanti hanno paura. Fai amicizia con una scimmietta, ascolti il capo villaggio e la saggia Nonna Ixchel, esplori la giungla e scendi nel cenote sacro.',
          'Per calmare il vulcano serve una ricetta antica, una maschera d\'oro e il coraggio di salire in cima alla grande piramide.',
        ],
        en: [
          'A sudden storm hits your ship and throws you onto an unknown beach (you choose the captain\'s name). It is the year 800, on a Maya island.',
          'Above the village the Pernacchione Volcano rumbles louder and louder, and the villagers are scared. You make friends with a little monkey, listen to the village chief and wise Grandma Ixchel, explore the jungle and climb down into the sacred cenote.',
          'To calm the volcano you need an ancient recipe, a golden mask and the courage to climb to the top of the great pyramid.',
        ],
      },
      howToPlay: {
        it: [
          'Clicca (o tocca, su telefono) la scena per camminare.',
          'Scegli un\'azione (Guarda, Prendi, Usa, Parla) e poi clicca una cosa o una persona.',
          'Clicca un oggetto e poi una persona o un altro oggetto per usarli insieme.',
          '"Aiuto" ti dà un suggerimento, "Cose" mostra tutto ciò che si può cliccare.',
          'La partita si salva da sola nel tuo browser, separata da quella del Faro: puoi chiudere e riprendere quando vuoi.',
        ],
        en: [
          'Click (or tap, on a phone) the scene to walk.',
          'Pick an action (Guarda = look, Prendi = take, Usa = use, Parla = talk), then click a thing or a person.',
          'Click an item, then a person or another item, to use them together.',
          '"Aiuto" gives you a hint, "Cose" shows everything you can click.',
          'The game saves itself in your browser, apart from the Lighthouse one: close it and pick it up again whenever you like.',
        ],
      },
      phone: {
        it: [
          'Funziona anche su telefono e tablet: si gioca toccando lo schermo, meglio tenendolo in orizzontale.',
          'Si può installare come app direttamente dal sito, senza negozi di app e senza costi. Una volta installato funziona anche senza internet.',
          'Come si installa: apri il gioco dal browser, poi apri il menu del browser (⋮ o ⋯) e scegli "Installa app" oppure "Aggiungi a schermata Home". Su iPhone e iPad: tocca il tasto Condividi e poi "Aggiungi alla schermata Home".',
          'Qualcosa non va sul tuo dispositivo? Scrivimi a {email}: così posso sistemarlo. Grazie per l\'aiuto!',
        ],
        en: [
          'It also works on phones and tablets: you play by tapping the screen, best held sideways.',
          'It can be installed as an app straight from the site, with no app store and no cost. Once installed it also works without internet.',
          'How to install: open the game in your browser, open the browser menu (⋮ or ⋯) and choose "Install app" or "Add to Home screen". On iPhone and iPad: tap the Share button, then "Add to Home Screen".',
          'Something not working on your device? Write to me at {email} so I can fix it. Thank you for helping!',
        ],
      },
      notes: {
        it: [
          'È la seconda storia delle avventure di Isola Pernacchia. Si può giocare anche senza aver finito la prima.',
          'Le voci si scaricano man mano che giochi: la prima volta serve internet, poi restano sul dispositivo.',
        ],
        en: [
          'This is the second of the Pernacchia Island adventures. You can play it without finishing the first one.',
          'The voices download as you play: the first time you need internet, then they stay on the device.',
        ],
      },
      screenshots: [
        { src: 'assets/games/isola-maya/spiaggia.jpg', alt: { it: 'La spiaggia delle palme, con la barca naufragata', en: 'The palm beach, with the shipwrecked boat' } },
        { src: 'assets/games/isola-maya/giungla.jpg', alt: { it: 'La giungla tropicale', en: 'The tropical jungle' } },
        { src: 'assets/games/isola-maya/villaggio.jpg', alt: { it: 'Il villaggio Maya', en: 'The Maya village' } },
        { src: 'assets/games/isola-maya/casa.jpg', alt: { it: 'Dentro una casa Maya', en: 'Inside a Maya house' } },
        { src: 'assets/games/isola-maya/cenote.jpg', alt: { it: 'Il cenote sacro', en: 'The sacred cenote' } },
        { src: 'assets/games/isola-maya/tempio.jpg', alt: { it: 'La grande piramide Maya', en: 'The great Maya pyramid' } },
      ],
    },
  },
  {
    id: 'natale-da-salvare',
    title: { it: 'Il Natale che rischiava di sciogliersi', en: 'The Christmas That Nearly Melted' },
    description: {
      it: 'La terza avventura: una pioggia improvvisa minaccia la Vigilia. In arrivo.',
      en: 'The third adventure: sudden rain threatens Christmas Eve. Coming soon.',
    },
    emoji: '🎄',
    tags: { it: ['Avventura', 'Natale'], en: ['Adventure', 'Christmas'] },
    colors: ['#dc2626', '#14532d'],
    url: '',
    details: {
      cover: 'assets/games/natale-da-salvare/piazza.jpg',
      tagline: {
        it: 'Neve, biscotti e stelle: una Vigilia da salvare. Il gioco non è ancora disponibile, arriverà presto.',
        en: 'Snow, cookies and stars: a Christmas Eve to save. The game is not available yet; it is coming soon.',
      },
      facts: {
        it: [
          ['Genere', 'Avventura punta e clicca'],
          ['Giocatori', '1'],
          ['Si gioca con', 'Mouse o dito: computer, telefono, tablet'],
          ['Disponibile', 'Non ancora: in arrivo'],
          ['Lingua del gioco', 'Italiano'],
        ],
        en: [
          ['Genre', 'Point-and-click adventure'],
          ['Players', '1'],
          ['Played with', 'Mouse or finger: computer, phone, tablet'],
          ['Available', 'Not yet: coming soon'],
          ['Game language', 'Italian only'],
        ],
      },
      story: {
        it: [
          'È la Vigilia di Natale in un villaggio coperto di neve, con la pasticceria che profuma di biscotti, il negozio di pattini e il lago ghiacciato.',
          'All\'improvviso arriva la pioggia: la neve si scioglie e il Natale rischia di saltare. Tocca a te preparare biscotti, pescare in sicurezza, riparare il campanello della slitta e aiutare gli elfi.',
          'Ce la farai a far partire in tempo Babbo Natale con tutti i regali?',
        ],
        en: [
          'It is Christmas Eve in a snowy village, with a bakery smelling of cookies, a skate shop and a frozen lake.',
          'Suddenly the rain comes: the snow melts and Christmas might not happen. It is up to you to bake cookies, fish safely, repair the sleigh bell and help the elves.',
          'Will you get Santa off in time with all the presents?',
        ],
      },
      notes: {
        it: [
          'È la terza storia delle avventure di Isola Pernacchia. Il gioco non è ancora disponibile: come Fuga dall\'ufficio, arriverà presto.',
          'Nel frattempo puoi giocare le prime due storie: "Il Faro di Isola Pernacchia" e "L\'Isola Maya".',
        ],
        en: [
          'This is the third of the Pernacchia Island adventures. The game is not available yet: like Escape from the Office, it is coming soon.',
          'Meanwhile you can play the first two stories: "The Lighthouse of Pernacchia Island" and "The Maya Island".',
        ],
      },
      screenshots: [
        { src: 'assets/games/natale-da-salvare/piazza.jpg', alt: { it: 'La piazza del villaggio innevato', en: 'The snowy village square' } },
        { src: 'assets/games/natale-da-salvare/pasticceria.jpg', alt: { it: 'La pasticceria dei biscotti', en: 'The cookie bakery' } },
        { src: 'assets/games/natale-da-salvare/lago.jpg', alt: { it: 'Il lago ghiacciato', en: 'The frozen lake' } },
        { src: 'assets/games/natale-da-salvare/laboratorio.jpg', alt: { it: 'Il laboratorio degli elfi', en: 'The elves\' workshop' } },
        { src: 'assets/games/natale-da-salvare/casa-babbo-natale.jpg', alt: { it: 'La casa di Babbo Natale', en: 'Santa\'s house' } },
      ],
    },
  },
  {
    id: 'astro-razzo',
    title: { it: 'Astro Razzo', en: 'Astro Rocket' },
    description: {
      it: 'Invasione delle verdure spaziali: spara a broccoli e carote con il tuo razzo, da soli o in due.',
      en: 'Space vegetables are invading: blast broccoli and carrots from your rocket, alone or with a friend.',
    },
    emoji: '🚀',
    tags: { it: ['Sparatutto', '1-2 giocatori'], en: ['Shooter', '1-2 players'] },
    colors: ['#6366f1', '#312e81'],
    url: 'games/astro-razzo/',
    added: '2026-11-30',
    details: {
      cover: 'assets/games/astro-razzo/carote.jpg',
      tagline: {
        it: 'Un razzo, tante verdure arrabbiate e un Super Rutto per salvare la galassia.',
        en: 'One rocket, lots of angry vegetables and a Super Burp to save the galaxy.',
      },
      facts: {
        it: [
          ['Genere', 'Sparatutto spaziale'],
          ['Giocatori', '1 su telefono e tablet; 1 o 2 sul computer, sulla stessa tastiera'],
          ['Si gioca con', 'Tastiera o touch: computer, telefono, tablet'],
          ['Livelli', '15 in 3 mondi, con 3 boss'],
          ['Lingua del gioco', 'Italiano'],
        ],
        en: [
          ['Genre', 'Space shooter'],
          ['Players', '1 on phone and tablet; 1 or 2 on a computer, sharing the keyboard'],
          ['Played with', 'Keyboard or touch: computer, phone, tablet'],
          ['Levels', '15 in 3 worlds, with 3 bosses'],
          ['Game language', 'Italian only'],
        ],
      },
      story: {
        it: [
          'Le verdure sono impazzite e hanno invaso lo spazio: broccoli, carote, pomodori e peperoncini scendono verso la Terra con la faccia di chi non ha mangiato il dolce.',
          'Tocca al tuo razzo fermarle. Spara, schiva i loro proiettili, raccogli pizza, gelati e cioccolato per diventare più forte, e quando serve lascia partire il Super Rutto: una bibita che cancella tutto lo schermo.',
          'Si può giocare da soli o, dal computer, in due sulla stessa tastiera, per dare una mano a chi è meno veloce.',
        ],
        en: [
          'The vegetables have gone mad and invaded space: broccoli, carrots, tomatoes and chillies are heading for Earth with the faces of people who were denied dessert.',
          'It is up to your rocket to stop them. Shoot, dodge their shots, grab pizza, ice cream and chocolate to get stronger, and when needed let off the Super Burp: a soda that wipes the whole screen.',
          'You can play alone or, on a computer, as a pair on the same keyboard, so the faster player can help the other one.',
        ],
      },
      chapters: {
        it: ['Orto Lunare (livelli 1-5, boss Re Broccolone)', 'Anelli di Insalata (livelli 6-10, boss Zucca Brontolona)', 'Nebulosa del Minestrone (livelli 11-15, boss Imperatore Minestrone)'],
        en: ['Moon Garden (levels 1-5, boss King Broccoli)', 'Salad Rings (levels 6-10, boss Grumpy Pumpkin)', 'Minestrone Nebula (levels 11-15, boss Emperor Minestrone)'],
      },
      howToPlay: {
        it: [
          'Giocatore 1 (razzo rosso): frecce per muovere, Spazio per sparare (tienilo premuto), Invio per il Super Rutto.',
          'Giocatore 2 (razzo blu, solo dal computer): W A S D per muovere, Tab per sparare, Q per il Super Rutto.',
          'Da soli funzionano tutti e due i gruppi di tasti. P = pausa, M = audio sì/no, F = schermo intero, Esc = menu.',
          'Hai 3 cuori. Se perdi, riprovi lo stesso livello; in due, chi cade torna dopo 6 secondi.',
          'Pizza = colpo più forte, gelato = scudo, cioccolato = un cuore, bibita = Super Rutto, 50 stelle = cuore bonus.',
          'Sul telefono (un solo giocatore): levetta a sinistra per muovere, 🔥 a destra per sparare, 🥤 per il Super Rutto; ⏸ pausa, ☰ menu.',
          'I progressi e il record restano salvati nel tuo browser.',
        ],
        en: [
          'Player 1 (red rocket): arrow keys to move, Space to shoot (hold it), Enter for the Super Burp.',
          'Player 2 (blue rocket, computer only): W A S D to move, Tab to shoot, Q for the Super Burp.',
          'When playing alone, both sets of keys work. P = pause, M = sound on/off, F = full screen, Esc = menu.',
          'You have 3 hearts. If you lose, you retry the same level; with two players, whoever falls is back after 6 seconds.',
          'Pizza = stronger shot, ice cream = shield, chocolate = a heart, soda = Super Burp, 50 stars = bonus heart.',
          'On a phone (one player): stick on the left to move, 🔥 on the right to shoot, 🥤 for the Super Burp; ⏸ pause, ☰ menu.',
          'Your progress and best score are saved in your browser.',
        ],
      },
      phone: {
        it: [
          'Funziona anche su telefono e tablet, tenuti in orizzontale: compaiono due comandi trasparenti ai lati dello schermo.',
          'Da soli: la levetta a sinistra muove il razzo, a destra il tasto 🔥 spara (tienilo premuto) e 🥤 lancia il Super Rutto.',
          'Sul telefono e sul tablet si gioca da soli: per giocare in due serve il computer, con la tastiera.',
          'Si può installare come app direttamente dal sito, senza negozi di app e senza costi. Una volta installato funziona anche senza internet.',
          'Come si installa: apri il gioco dal browser, poi apri il menu del browser (⋮ o ⋯) e scegli "Installa app" oppure "Aggiungi a schermata Home". Su iPhone e iPad: tocca il tasto Condividi e poi "Aggiungi alla schermata Home".',
          'Qualcosa non va sul tuo dispositivo? Scrivimi a {email}: così posso sistemarlo. Grazie per l\'aiuto!',
        ],
        en: [
          'It also works on phones and tablets held sideways: two see-through controls appear at the sides of the screen.',
          'Alone: the stick on the left moves the rocket, on the right the 🔥 button shoots (hold it) and 🥤 lets off the Super Burp.',
          'On phones and tablets the game is single player: to play as two you need a computer, sharing the keyboard.',
          'It can be installed as an app straight from the site, with no app store and no cost. Once installed it also works without internet.',
          'How to install: open the game in your browser, open the browser menu (⋮ or ⋯) and choose "Install app" or "Add to Home screen". On iPhone and iPad: tap the Share button, then "Add to Home Screen".',
          'Something not working on your device? Write to me at {email} so I can fix it. Thank you for helping!',
        ],
      },
      notes: {
        it: [
          'Il gioco non ha file audio: suoni e musica sono generati al momento.',
          'Qualcosa non va? Scrivimi a {email}: così posso sistemarlo. Grazie per l\'aiuto!',
        ],
        en: [
          'The game has no audio files: sounds and music are generated on the fly.',
          'Something not working? Write to me at {email} so I can fix it. Thank you for helping!',
        ],
      },
      screenshots: [
        {
          src: 'assets/games/astro-razzo/carote.jpg',
          alt: { it: 'Il razzo contro broccoli e carote arrabbiati, sotto la Luna', en: 'The rocket against angry broccoli and carrots, under the Moon' },
        },
        {
          src: 'assets/games/astro-razzo/peperoncini.jpg',
          alt: { it: 'Il secondo mondo: broccoli e peperoncini pazzi vicino a un pianeta con gli anelli', en: 'The second world: broccoli and crazy chillies near a ringed planet' },
        },
        {
          src: 'assets/games/astro-razzo/boss.jpg',
          alt: { it: 'Il livello finale, con funghi e cipolle e una cometa di minestrone', en: 'The final level, with mushrooms and onions and a minestrone comet' },
        },
      ],
    },
  },
  {
    id: 'cucina-pasticcio',
    title: { it: 'Cucina Pasticcio', en: 'Kitchen Rebelot' },
    description: {
      it: 'Clienti buffi e ricette da preparare al volo: acchiappa gli ingredienti che volano e portali al cliente prima che perda la pazienza.',
      en: 'Funny customers and dishes to make on the fly: catch the flying ingredients and carry them to the customer before they lose patience.',
    },
    emoji: '🍳',
    tags: { it: ['Cucina', 'A tempo'], en: ['Cooking', 'Timed'] },
    colors: ['#fb8c00', '#bf360c'],
    url: 'games/cucina-pasticcio/',
    added: '2026-12-04',
    details: {
      tagline: {
        it: 'Dieci giorni in cucina, dieci ricette e un calzino che nel piatto proprio non ci va.',
        en: 'Ten days in the kitchen, ten recipes and a sock that really does not belong on a plate.',
      },
      facts: {
        it: [
          ['Genere', 'Cucina a tempo'],
          ['Giocatori', '1'],
          ['Si gioca con', 'Touch o mouse: telefono, tablet, computer'],
          ['Livelli', '10 giorni, una ricetta nuova ogni giorno'],
          ['Durata', '90 secondi a partita'],
          ['Lingua del gioco', 'Italiano e inglese'],
        ],
        en: [
          ['Genre', 'Timed cooking'],
          ['Players', '1'],
          ['Played with', 'Touch or mouse: phone, tablet, computer'],
          ['Levels', '10 days, a new recipe every day'],
          ['Length', '90 seconds a game'],
          ['Game language', 'Italian and English'],
        ],
      },
      story: {
        it: [
          'Hai aperto una cucina e la voce si è sparsa: rane, polpi, dinosauri, robot e perfino un alieno fanno la fila al bancone. Ognuno vuole il suo piatto, e lo vuole subito.',
          'Tu sei lo chef: il nome lo scegli all\'inizio e resta solo sul tuo dispositivo. Si parte con la pizza e, un giorno dopo l\'altro, si arriva al minestrone, con due e poi tre clienti da servire insieme.',
        ],
        en: [
          'You have opened a kitchen and word has spread: frogs, octopuses, dinosaurs, robots and even an alien are queuing at the counter. Each wants their dish, and wants it now.',
          'You are the chef: you choose the name at the start and it stays on your device only. It begins with pizza and, one day after another, gets to veggie soup, with two and then three customers to serve at once.',
        ],
      },
      howToPlay: {
        it: [
          'Ogni cliente mostra il piatto che vuole e i suoi ingredienti, da sinistra a destra.',
          'Gli ingredienti volano sotto il bancone: acchiappane uno col dito (o col mouse) e trascinalo sul cliente.',
          'Segui lo stesso ordine: l\'ingrediente che serve adesso è evidenziato in giallo sul biglietto del cliente.',
          'La barra sotto il cliente è la sua pazienza. Un ingrediente sbagliato gliene fa perdere un po\'; se finisce, il cliente se ne va arrabbiato.',
          'Con più clienti, porta ogni ingrediente a quello giusto: mentre ci passi sopra il suo biglietto diventa verde.',
          'La giornata dura 90 secondi. Tre clienti arrabbiati e si chiude prima; più piatti servi, più stelle prendi.',
          'Dal computer: P o Esc mettono in pausa.',
          'Stelle e record restano salvati nel tuo browser.',
        ],
        en: [
          'Each customer shows the dish they want and its ingredients, from left to right.',
          'The ingredients fly around under the counter: catch one with your finger (or the mouse) and drag it onto the customer.',
          'Follow the same order: the ingredient needed now is highlighted in yellow on the customer\'s ticket.',
          'The bar under the customer is their patience. A wrong ingredient costs a little of it; when it runs out, the customer leaves angry.',
          'With several customers, carry each ingredient to the right one: their ticket turns green while you are over it.',
          'A day lasts 90 seconds. Three angry customers close it early; the more dishes you serve, the more stars you get.',
          'On a computer: P or Esc pause the game.',
          'Stars and best scores are saved in your browser.',
        ],
      },
      phone: {
        it: [
          'Funziona su telefono e tablet, in verticale o in orizzontale.',
          'Si può installare come app direttamente dal sito, senza negozi di app e senza costi. Una volta installato funziona anche senza internet.',
          'Come si installa: apri il gioco dal browser, poi apri il menu del browser (⋮ o ⋯) e scegli "Installa app" oppure "Aggiungi a schermata Home". Su iPhone e iPad: tocca il tasto Condividi e poi "Aggiungi alla schermata Home".',
          'Qualcosa non va sul tuo dispositivo? Scrivimi a {email}: così posso sistemarlo. Grazie per l\'aiuto!',
        ],
        en: [
          'It works on phones and tablets, upright or sideways.',
          'It can be installed as an app straight from the site, with no app store and no cost. Once installed it also works without internet.',
          'How to install: open the game in your browser, open the browser menu (⋮ or ⋯) and choose "Install app" or "Add to Home screen". On iPhone and iPad: tap the Share button, then "Add to Home Screen".',
          'Something not working on your device? Write to me at {email} so I can fix it. Thank you for helping!',
        ],
      },
      notes: {
        it: [
          'Il gioco non ha file audio né immagini scaricate: i suoni sono generati al momento e ingredienti, piatti e clienti sono disegnati apposta per questo gioco, uguali su ogni dispositivo.',
          'Niente pubblicità, niente acquisti, niente classifiche online.',
        ],
        en: [
          'The game has no audio files and no downloaded pictures: sounds are generated on the fly and ingredients, dishes and customers are drawn specially for this game, the same on every device.',
          'No advertising, no purchases, no online leaderboards.',
        ],
      },
    },
  },
  {
    id: 'marble',
    title: { it: 'Marble', en: 'Marble' },
    description: {
      it: 'Biglie su pista in 3D: precisione, fisica e piste sospese nel vuoto.',
      en: 'Marbles on a 3D track: precision, physics and tracks hanging in mid-air.',
    },
    emoji: '🔮',
    tags: { it: ['Abilità', '3D'], en: ['Skill', '3D'] },
    colors: ['#06b6d4', '#155e75'],
    url: 'games/marble/',
    added: '2026-12-01',
    details: {
      cover: 'assets/games/marble/spirale.jpg',
      tagline: {
        it: 'Una biglia d\'acciaio, 39 piste sospese nel vuoto e una sola regola: non cadere.',
        en: 'One steel marble, 39 tracks hanging in mid-air and a single rule: do not fall.',
      },
      facts: {
        it: [
          ['Genere', 'Abilità e fisica in 3D'],
          ['Giocatori', '1'],
          ['Si gioca con', 'Tastiera e mouse; sul telefono inclinando il telefono, in orizzontale'],
          ['Livelli', '39 schemi, più un editor per disegnare i tuoi'],
          ['Lingua del gioco', 'Italiano'],
        ],
        en: [
          ['Genre', '3D skill and physics'],
          ['Players', '1'],
          ['Played with', 'Keyboard and mouse; on a phone, by tilting it, held sideways'],
          ['Levels', '39 tracks, plus an editor to draw your own'],
          ['Game language', 'Italian only'],
        ],
      },
      story: {
        it: [
          'Guidi una biglia lungo piste in 3D sospese nel vuoto: curve strette, scale, salti, spirali, tubi e tratti da percorrere a testa in giù.',
          'Lungo la strada ci sono altre biglie che fanno la guardia: se ti colpiscono perdi una vita. Le tappe numerate salvano i progressi, così dopo una caduta riparti da lì.',
          'Sul telefono la biglia si guida inclinando il telefono. E se vuoi cambiare, al posto della biglia c\'è anche una macchinina.',
        ],
        en: [
          'You steer a marble along 3D tracks hanging in mid-air: tight bends, stairs, jumps, spirals, tubes and stretches you ride upside down.',
          'Other marbles stand guard along the way: if one hits you, you lose a life. Numbered stages save your progress, so after a fall you start again from there.',
          'On a phone you steer the marble by tilting the phone. And for a change, you can swap the marble for a little car.',
        ],
      },
      howToPlay: {
        it: [
          'W A S D o le frecce per guidare, Spazio per frenare.',
          'V = cambia telecamera, C = biglia o macchinina.',
          'Shift + frecce sinistra/destra, oppure trascina col tasto destro, per ruotare la vista.',
          'R = riavvia lo schema, G = biglia fantasma del tuo record, P o Esc = pausa, M = audio sì/no.',
          'Hai 3 vite. Ogni schema dà fino a 3 stelle in base al tempo.',
          'Sul telefono si gioca sempre in orizzontale: tocca «▶ Gioca» e muovi la biglia inclinando il telefono; «🎯 Centra» rimette in piano la posizione in cui lo tieni.',
          'Record, stelle e schemi disegnati con l\'editor restano salvati nel tuo browser.',
        ],
        en: [
          'W A S D or the arrow keys to steer, Space to brake.',
          'V = change camera, C = marble or car.',
          'Shift + left/right arrows, or drag with the right mouse button, to turn the view.',
          'R = restart the track, G = ghost marble of your best run, P or Esc = pause, M = sound on/off.',
          'You have 3 lives. Each track gives up to 3 stars depending on your time.',
          'On a phone the game is always sideways: tap «▶ Gioca» (Play) and steer the marble by tilting the phone; «🎯 Centra» (Centre) makes the way you hold it the level position.',
          'Records, stars and tracks drawn with the editor are saved in your browser.',
        ],
      },
      notes: {
        it: [
          'Il gioco non ha file audio: i suoni sono generati al momento. La grafica 3D usa la libreria libera three.js (licenza MIT).',
          'Qualcosa non va? Scrivimi a {email}: così posso sistemarlo. Grazie per l\'aiuto!',
        ],
        en: [
          'The game has no audio files: sounds are generated on the fly. The 3D graphics use the free three.js library (MIT licence).',
          'Something not working? Write to me at {email} so I can fix it. Thank you for helping!',
        ],
      },
      screenshots: [
        { src: 'assets/games/marble/spirale.jpg', alt: { it: 'La biglia sulla super spirale che si avvolge verso il buco centrale', en: 'The marble on the super spiral winding towards the hole in the middle' } },
        { src: 'assets/games/marble/vulcano.jpg', alt: { it: 'Lo schema del vulcano: curve strette tra bordi gialli e rossi e tappe numerate', en: 'The volcano track: tight bends between yellow and red edges, with numbered stages' } },
        { src: 'assets/games/marble/tutti-i-pezzi.jpg', alt: { it: 'L\'ultimo schema, con piste sovrapposte su più piani', en: 'The last track, with roads stacked on several levels' } },
        { src: 'assets/games/marble/auto.jpg', alt: { it: 'La macchinina rossa al posto della biglia, vista da dietro', en: 'The red car in place of the marble, seen from behind' } },
      ],
    },
  },
  {
    id: 'fuga-dall-ufficio',
    title: { it: 'Fuga dall\'ufficio', en: 'Escape from the Office' },
    description: {
      it: 'Scoppia un incendio al quarto piano: trova un\'altra via d\'uscita. Tre atti, due finali.',
      en: 'A fire breaks out on the fourth floor: find another way out. Three acts, two endings.',
    },
    emoji: '🔥',
    tags: { it: ['Avventura', 'Enigmi'], en: ['Adventure', 'Puzzles'] },
    colors: ['#ef4444', '#7f1d1d'],
    url: '',
  },
  {
    id: 'giallo-di-san-giorgio',
    title: { it: 'Dem e il giallo di San Giorgio', en: 'Dem and the San Giorgio Mystery' },
    description: {
      it: 'Un delitto, una reliquia rubata e un drago come testimone: indaga punto per punto.',
      en: 'A murder, a stolen relic and a dragon as the key witness: investigate clue by clue.',
    },
    emoji: '🐉',
    tags: { it: ['Avventura', 'Giallo'], en: ['Adventure', 'Mystery'] },
    colors: ['#10b981', '#064e3b'],
    url: 'games/giallo-di-san-giorgio/',
    added: '2026-11-27',
    featured: true, // shown first and larger on the home page
    // "details" gives the game its own page (gioco-<id>.html, made by scripts/make-pages.js). Every part is optional.
    details: {
      cover: 'assets/games/giallo-di-san-giorgio/piazza-chiesa.jpg',
      tagline: {
        it: 'Un giallo che mette insieme presente, passato e fantasia.',
        en: 'A mystery that blends present, past and fantasy.',
      },
      facts: {
        it: [
          ['Genere', 'Avventura punta e clicca'],
          ['Giocatori', '1'],
          ['Si gioca con', 'Mouse o dito: computer, telefono, tablet'],
          ['Lingua del gioco', 'Italiano o dialetto brianzolo'],
        ],
        en: [
          ['Genre', 'Point-and-click adventure'],
          ['Players', '1'],
          ['Played with', 'Mouse or finger: computer, phone, tablet'],
          ['Game language', 'Italian or Brianzolo dialect (Lombardy)'],
        ],
      },
      story: {
        it: [
          'È il 23 aprile, festa di San Giorgio, in un paese di provincia. Le campane suonano la fine della messa delle otto e, come sempre, mezza piazza attraversa la strada per il caffè al bar.',
          'Ma quella mattina il barista viene trovato morto, e dalla chiesa è sparita la reliquia del santo. Tocca a Dem, il parroco del paese, capire chi è stato: interrogando i compaesani, raccogliendo indizi e mettendo in fila chi era dove.',
          'Tra i testimoni ce n\'è uno che nessuno si aspetta: il drago della leggenda di San Giorgio.',
        ],
        en: [
          'It is 23 April, the feast of San Giorgio, in a small provincial village. The bells ring the end of the eight o\'clock mass and, as always, half the square crosses the road for a coffee at the bar.',
          'But that morning the barman is found dead, and the saint\'s relic has vanished from the church. It falls to Dem, the village priest, to work out who did it: questioning the villagers, collecting clues and piecing together who was where.',
          'Among the witnesses there is one nobody expects: the dragon from the legend of San Giorgio.',
        ],
      },
      chapters: {
        it: ['Un caffè troppo amaro', 'La scena del delitto', 'Chi era dove alle sei', 'La Scaglia del drago'],
        en: ['A coffee too bitter', 'The crime scene', 'Who was where at six', 'The dragon\'s Scale'],
      },
      howToPlay: {
        it: [
          'Clicca (o tocca, su telefono) la scena per camminare.',
          'Scegli un\'azione (Guarda, Prendi, Usa, Parla) e poi clicca una cosa o una persona.',
          'Il tasto destro del mouse guarda da vicino; su telefono usa "Guarda".',
          '"Aiuto" ti dà un suggerimento, "Cose" mostra tutto ciò che si può cliccare.',
          'La partita si salva da sola nel tuo browser: puoi chiudere e riprendere quando vuoi.',
        ],
        en: [
          'Click (or tap, on a phone) the scene to walk.',
          'Pick an action (Guarda = look, Prendi = take, Usa = use, Parla = talk), then click a thing or a person.',
          'The right mouse button takes a closer look; on a phone use "Guarda".',
          '"Aiuto" gives you a hint, "Cose" shows everything you can click.',
          'The game saves itself in your browser: close it and pick it up again whenever you like.',
        ],
      },
      phone: {
        it: [
          'Funziona anche su telefono e tablet: si gioca toccando lo schermo, meglio tenendolo in orizzontale.',
          'Si può installare come app direttamente dal sito, senza negozi di app e senza costi. Una volta installato funziona anche senza internet.',
          'Come si installa: apri il gioco dal browser, poi apri il menu del browser (⋮ o ⋯) e scegli "Installa app" oppure "Aggiungi a schermata Home". Su iPhone e iPad: tocca il tasto Condividi e poi "Aggiungi alla schermata Home".',
          'Qualcosa non va sul tuo dispositivo? Scrivimi a {email}: così posso sistemarlo. Grazie per l\'aiuto!',
        ],
        en: [
          'It also works on phones and tablets: you play by tapping the screen, best held sideways.',
          'It can be installed as an app straight from the site, with no app store and no cost. Once installed it also works without internet.',
          'How to install: open the game in your browser, open the browser menu (⋮ or ⋯) and choose "Install app" or "Add to Home screen". On iPhone and iPad: tap the Share button, then "Add to Home Screen".',
          'Something not working on your device? Write to me at {email} so I can fix it. Thank you for helping!',
        ],
      },
      notes: {
        it: [
          'I luoghi sono angoli veri di un piccolo paese: la piazza con la chiesa di San Giorgio e il campanile, la scuola, la fontana, l\'oratorio.',
          'Il delitto, la vittima e il colpevole sono inventati.',
        ],
        en: [
          'The places are real corners of a small village: the square with the church of San Giorgio and its bell tower, the school, the fountain, the parish youth club.',
          'The crime, the victim and the culprit are invented.',
        ],
      },
      screenshots: [
        {
          src: 'assets/games/giallo-di-san-giorgio/square.jpg',
          alt: { it: 'La piazza del paese dopo la messa, con la chiesa, la pizzeria e il bar', en: 'The village square after mass, with the church, the pizzeria and the bar' },
        },
        {
          src: 'assets/games/giallo-di-san-giorgio/chapter.jpg',
          alt: { it: 'La cascina delle capre, con il portale ad arco e il trattore', en: 'The goat farmstead, with its arched gateway and the tractor' },
        },
        {
          src: 'assets/games/giallo-di-san-giorgio/title.jpg',
          alt: { it: 'La cascina del contadino, dove fanno il latte e lo yogurt', en: 'The farmer\'s farmstead, where they make milk and yogurt' },
        },
        {
          src: 'assets/games/giallo-di-san-giorgio/chiesa.jpg',
          alt: { it: 'La chiesa di San Giorgio, con l\'altare, la teca vuota della reliquia e il confessionale', en: 'The church of San Giorgio, with the altar, the empty relic case and the confessional' },
        },
        {
          src: 'assets/games/giallo-di-san-giorgio/oratorio.jpg',
          alt: { it: 'L\'oratorio, con il campo da calcio', en: 'The parish youth club, with its football pitch' },
        },
        {
          src: 'assets/games/giallo-di-san-giorgio/bar.jpg',
          alt: { it: 'Il bar, dove è stato trovato il barista', en: 'The bar, where the barman was found' },
        },
        {
          src: 'assets/games/giallo-di-san-giorgio/scuola.jpg',
          alt: { it: 'La scuola del paese', en: 'The village school' },
        },
        {
          src: 'assets/games/giallo-di-san-giorgio/caseificio.jpg',
          alt: { it: 'Il caseificio', en: 'The dairy' },
        },
        {
          src: 'assets/games/giallo-di-san-giorgio/cimitero.jpg',
          alt: { it: 'Il cimitero', en: 'The cemetery' },
        },
        {
          src: 'assets/games/giallo-di-san-giorgio/cripta.jpg',
          alt: { it: 'La cripta, con il pozzo e il drago', en: 'The crypt, with the well and the dragon' },
        },
        {
          src: 'assets/games/giallo-di-san-giorgio/sanremigio.jpg',
          alt: { it: 'Via San Remigio', en: 'Via San Remigio' },
        },
      ],
    },
  },
];
