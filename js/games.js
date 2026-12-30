// The game catalogue. To add a game, copy one block and edit it.
// Texts come in two languages: it (Italian) and en (English).
// url: public address of the game. Empty ('') shows the card as "In arrivo".
// colors: the two colours of the card cover.
// added: date (YYYY-MM-DD) the game went online; used by the news feed (scripts/make-feed.js).
window.KILLSTA_GAMES = [
  {
    id: 'merate-christmas-race',
    title: { it: 'Merate Christmas Race', en: 'Merate Christmas Race' },
    description: {
      it: 'Corsa in 3D per le vie del centro di Merate tra le luci di Natale: di giorno, di sera o sulla neve.',
      en: 'A 3D race through the streets of Merate\'s town centre among the Christmas lights: by day, by evening or on snow.',
    },
    emoji: '🏎️',
    tags: { it: ['Corse', '3D'], en: ['Racing', '3D'] },
    colors: ['#dc2626', '#14532d'],
    url: 'games/merate-cup/',
    added: '2026-12-24',
    featured: true, // shown first and larger on the home page
    // "details" gives the game its own page (gioco-<id>.html, made by scripts/make-pages.js). Every part is optional.
    details: {
      cover: 'assets/games/merate-christmas-race/partenza-neve.jpg',
      tagline: {
        it: 'Una corsa in macchina per le vie del centro di Merate, ricostruite in stile cartone animato dalle foto vere, con le luci di Natale.',
        en: 'A car race through the streets of Merate\'s town centre, rebuilt in cartoon style from real photos, with the Christmas lights.',
      },
      facts: {
        it: [
          ['Genere', 'Corsa in 3D'],
          ['Giocatori', '1'],
          ['Si gioca con', 'Telefono in orizzontale, come un volante; sul computer tastiera'],
          ['Modalità', 'Giorno, sera con le luci di Natale, neve'],
          ['Lingua del gioco', 'Italiano o inglese'],
        ],
        en: [
          ['Genre', '3D racing'],
          ['Players', '1'],
          ['Played with', 'Phone held sideways, like a steering wheel; keyboard on a computer'],
          ['Modes', 'Day, evening with the Christmas lights, snow'],
          ['Game language', 'Italian or English'],
        ],
      },
      story: {
        it: [
          'Le vie del centro di Merate diventano un circuito: le strade, le piazze e i palazzi sono ricostruiti in stile cartone animato partendo da foto vere, e le luci di Natale accompagnano la corsa.',
          'Si corre in tre modalità: di giorno, di sera con le luci di Natale accese, oppure sulla neve, dove la strada scivola e la macchina sbanda parecchio.',
          'Per ogni modalità il gioco tiene il tuo tempo migliore, da battere giro dopo giro.',
        ],
        en: [
          'The streets of Merate\'s town centre become a race track: roads, squares and buildings are rebuilt in cartoon style from real photos, and the Christmas lights keep you company along the way.',
          'There are three modes: by day, by evening with the Christmas lights on, or on snow, where the road is slippery and the car drifts a lot.',
          'The game keeps your best time for each mode, for you to beat lap after lap.',
        ],
      },
      howToPlay: {
        it: [
          'Sul telefono: tienilo in orizzontale e inclinalo come un volante per sterzare. Il tasto a destra accelera, il tasto a sinistra frena.',
          'Sul computer: frecce o W A S D per guidare, Spazio = freno a mano per le derapate.',
          'Scegli la modalità: giorno, sera (luci di Natale) o neve (la macchina scivola di più).',
          'Il tempo migliore di ogni modalità resta salvato solo nel tuo browser.',
        ],
        en: [
          'On a phone: hold it sideways and tilt it like a steering wheel to steer. The right button speeds up, the left button brakes.',
          'On a computer: arrow keys or W A S D to drive, Space = handbrake for drifting.',
          'Pick a mode: day, evening (Christmas lights) or snow (the car slides more).',
          'The best time of each mode is saved only in your browser.',
        ],
      },
      notes: {
        it: [
          'Gratis, senza pubblicità e senza registrazione: nessun dato viene inviato a server.',
          'Gioco indipendente, non collegato al Comune di Merate.',
          'Dati della mappa: © OpenStreetMap contributors (ODbL) · Regione Lombardia, Database Topografico (CC-BY 4.0).',
        ],
        en: [
          'Free, no ads and no sign-up: no data is sent to any server.',
          'An independent game, not connected with the Municipality of Merate.',
          'Map data: © OpenStreetMap contributors (ODbL) · Regione Lombardia, Database Topografico (CC-BY 4.0).',
        ],
      },
      screenshots: [
        {
          src: 'assets/games/merate-christmas-race/partenza-sera.jpg',
          alt: { it: 'La partenza di sera, con il pubblico e le luci di Natale accese', en: 'The start in the evening, with the crowd and the Christmas lights on' },
        },
        {
          src: 'assets/games/merate-christmas-race/neve-centro.jpg',
          alt: { it: 'La corsa sulla neve tra le case del centro', en: 'Racing on snow between the houses of the centre' },
        },
        {
          src: 'assets/games/merate-christmas-race/derapata-giorno.jpg',
          alt: { it: 'Una derapata in curva, di giorno', en: 'Drifting through a bend, by day' },
        },
        {
          src: 'assets/games/merate-christmas-race/sera-centro.jpg',
          alt: { it: 'Le vie del centro di sera, illuminate a festa', en: 'The streets of the centre in the evening, lit up for Christmas' },
        },
        {
          src: 'assets/games/merate-christmas-race/viale-neve.jpg',
          alt: { it: 'Il viale alberato coperto di neve', en: 'The tree-lined avenue covered in snow' },
        },
        {
          src: 'assets/games/merate-christmas-race/partenza-giorno.jpg',
          alt: { it: 'La partenza di giorno, sotto lo striscione', en: 'The start by day, under the banner' },
        },
      ],
    },
  },
  {
    id: 'tel-seet-merate',
    title: { it: "Te'l seet - Merate", en: "Te'l seet - Merate" },
    description: {
      it: 'Il quiz su Merate: rispondi alle domande sulla città e conquista i suoi sei monumenti, da soli o fino a sei giocatori.',
      en: 'The quiz about Merate: answer questions about the town and win its six monuments, alone or with up to six players.',
    },
    emoji: '🏛️',
    tags: { it: ['Quiz', 'In famiglia'], en: ['Quiz', 'Family'] },
    colors: ['#1d4ed8', '#b45309'],
    url: 'games/tel-seet-merate/',
    added: '2026-12-24',
    featured: true,
    details: {
      cover: 'assets/games/tel-seet-merate/inizio-neve.jpg',
      tagline: {
        it: 'Lo sai, Merate? Pesca due carte, scegli la domanda e conquista i sei monumenti della città.',
        en: 'How well do you know Merate? Draw two cards, pick your question and win the six monuments of the town.',
      },
      facts: {
        it: [
          ['Genere', 'Quiz'],
          ['Giocatori', 'Da 1 a 6, sullo stesso dispositivo'],
          ['Si gioca con', 'Mouse, dito o tastiera: computer, telefono, tablet'],
          ['Domande', '471, in sei categorie'],
          ['Lingua del gioco', 'Italiano o inglese'],
        ],
        en: [
          ['Genre', 'Quiz'],
          ['Players', '1 to 6, on the same device'],
          ['Played with', 'Mouse, finger or keyboard: computer, phone, tablet'],
          ['Questions', '471, in six categories'],
          ['Game language', 'Italian or English'],
        ],
      },
      story: {
        it: [
          '«Te\'l seet» in dialetto vuol dire «lo sai?». È un quiz tutto su Merate: la storia, le ville, i personaggi, le tradizioni, lo sport e la città di oggi.',
          'Ogni categoria ha il suo monumento da conquistare: Torre di Palazzo Prinetti (storia), Convento di Sabbioncello (territorio), Collegio Manzoni (personaggi), Osservatorio astronomico (arte e scienza), Chiesa di Sant\'Ambrogio (tradizioni e sport) e Villa Confalonieri (Merate oggi).',
          'A ogni risposta giusta la mappa di Merate si accende un po\' di più. Chi conquista tutti e sei i monumenti si gioca la vittoria con la domanda finale.',
        ],
        en: [
          '"Te\'l seet" means "do you know it?" in the local dialect. It is a quiz all about Merate: its history, villas, people, traditions, sport and the town of today.',
          'Each category has its own monument to win: Palazzo Prinetti tower (history), Sabbioncello convent (the area), Collegio Manzoni (people), the astronomical observatory (art and science), the church of Sant\'Ambrogio (traditions and sport) and Villa Confalonieri (Merate today).',
          'With every right answer the map of Merate lights up a little more. Whoever wins all six monuments plays for victory with the final question.',
        ],
      },
      howToPlay: {
        it: [
          'Pesca due carte e scegli a quale domanda rispondere.',
          'Tre risposte giuste nella stessa categoria conquistano il suo monumento.',
          'In più giocatori ci si passa il dispositivo: ognuno risponde al massimo a tre domande per turno.',
          'Scegli domande facili, tutte o da esperti, e se avere 20 secondi per rispondere oppure «Senza fretta».',
          'Conquistati i sei monumenti, manca solo la domanda finale: ne bastano 19 giuste in tutto.',
        ],
        en: [
          'Draw two cards and choose which question to answer.',
          'Three right answers in the same category win its monument.',
          'With more players you pass the device around: each one answers at most three questions per turn.',
          'Choose easy, all or expert questions, and whether to have 20 seconds to answer or no hurry at all.',
          'Once the six monuments are yours, only the final question is left: 19 right answers in all.',
        ],
      },
      phone: {
        it: [
          'Funziona anche su telefono e tablet: si gioca toccando lo schermo.',
          'Si può installare come app direttamente dal sito, senza negozi di app e senza costi. Una volta installato funziona anche senza internet.',
          'Come si installa: apri il gioco dal browser, poi apri il menu del browser (⋮ o ⋯) e scegli "Installa app" oppure "Aggiungi a schermata Home". Su iPhone e iPad: tocca il tasto Condividi e poi "Aggiungi alla schermata Home".',
        ],
        en: [
          'It also works on phones and tablets: you play by tapping the screen.',
          'It can be installed as an app straight from the site, with no app store and no cost. Once installed it also works without internet.',
          'How to install: open the game in your browser, open the browser menu (⋮ or ⋯) and choose "Install app" or "Add to Home screen". On iPhone and iPad: tap the Share button, then "Add to Home Screen".',
        ],
      },
      notes: {
        it: [
          'Gioco indipendente, non collegato al Comune di Merate né agli enti citati.',
          'Le domande sono scritte a partire da fonti pubbliche. Hai trovato un errore? Scrivimi a {email}: lo correggo volentieri.',
          'Gratis, senza pubblicità e senza registrazione: partite e nomi restano solo sul tuo dispositivo.',
        ],
        en: [
          'An independent game, not connected with the Municipality of Merate or the organisations mentioned.',
          'The questions are written from public sources. Found a mistake? Write to me at {email} and I will gladly fix it.',
          'Free, no ads and no sign-up: games and names stay on your device only.',
        ],
      },
      screenshots: [
        {
          src: 'assets/games/tel-seet-merate/inizio-giorno.jpg',
          alt: { it: 'La schermata iniziale di giorno, con i sei monumenti da conquistare', en: 'The start screen by day, with the six monuments to win' },
        },
        {
          src: 'assets/games/tel-seet-merate/due-carte.jpg',
          alt: { it: 'Due carte tra cui scegliere e la mappa di Merate con i monumenti ancora spenti', en: 'Two cards to choose from and the map of Merate with the monuments still unlit' },
        },
        {
          src: 'assets/games/tel-seet-merate/risposta-giusta.jpg',
          alt: { it: 'Una risposta giusta, con la spiegazione sotto', en: 'A right answer, with the explanation below' },
        },
        {
          src: 'assets/games/tel-seet-merate/mappa-accesa.jpg',
          alt: { it: 'La mappa di Merate con cinque monumenti su sei accesi, sullo sfondo con la neve', en: 'The map of Merate with five of the six monuments lit, on the snowy background' },
        },
        {
          src: 'assets/games/tel-seet-merate/vittoria.jpg',
          alt: { it: 'La vittoria: tutti e sei i monumenti accesi sulla mappa', en: 'Victory: all six monuments lit on the map' },
        },
        {
          src: 'assets/games/tel-seet-merate/giocatori.jpg',
          alt: { it: 'La scelta dei giocatori, da uno a sei, sullo sfondo di notte', en: 'Choosing the players, one to six, on the night background' },
        },
      ],
    },
  },
  {
    id: 'piccolo-pompiere',
    title: { it: 'Piccolo Pompiere', en: 'Little Firefighter' },
    description: {
      it: 'Gioco a piattaforme: dirigi il getto d\'acqua, spegni fuochi con le ali, con gli occhi e con le pinne, e porta tutti in salvo. Da soli o in due.',
      en: 'A platform game: steer the water jet, put out fires with wings, eyes and fins, and bring everyone to safety. Alone or in two.',
    },
    emoji: '🚒',
    tags: { it: ['Piattaforme', 'Due giocatori'], en: ['Platformer', 'Two players'] },
    colors: ['#d62839', '#ffb703'],
    url: 'games/piccolo-pompiere/',
    added: '2026-12-30',
    details: {
      cover: 'assets/games/piccolo-pompiere/copertina.jpg',
      tagline: {
        it: 'Sette livelli, cinque missioni speciali e un tubo dell\'acqua da dirigere con le tue mani.',
        en: 'Seven levels, five special missions and a water hose you steer yourself.',
      },
      facts: {
        it: [
          ['Genere', 'Gioco a piattaforme'],
          ['Giocatori', '1 o 2 sullo stesso computer: uno con la tastiera, uno con il controller'],
          ['Si gioca con', 'Tastiera o controller sul computer, pulsanti a schermo su telefono e tablet'],
          ['Livelli', '7 livelli e 5 missioni speciali: caserma, palazzo, autopompa, elicottero, neve'],
          ['Difficoltà', 'Facile o normale, si sceglie dal menu'],
          ['Lingua del gioco', 'Italiano e inglese'],
        ],
        en: [
          ['Genre', 'Platform game'],
          ['Players', '1 or 2 on the same computer: one on the keyboard, one on a controller'],
          ['Played with', 'Keyboard or controller on a computer, on-screen buttons on phone and tablet'],
          ['Levels', '7 levels and 5 special missions: fire station, tower block, fire engine, helicopter, snow'],
          ['Difficulty', 'Easy or normal, chosen from the menu'],
          ['Game language', 'Italian and English'],
        ],
      },
      story: {
        it: [
          'I maiali della fattoria hanno imparato a sputare pozzanghere di fuoco. Tocca al pompiere più piccolo della caserma spegnerle tutte.',
          'Non tutti i fuochi sono uguali: quelli volanti hanno le ali e sono enormi, quelli con le antenne ti vedono e sparano un laser dagli occhi, quelli con le pinne nuotano e si spengono solo con la tua acqua.',
          'Dalla fattoria si arriva al paese, al porto, alla miniera, al vulcano del Re Maiale e, di notte, al cimitero, dove gli zombi in pigiama portano in testa i fuochi fatui azzurri.',
        ],
        en: [
          'The pigs on the farm have learned to spit puddles of fire. It is up to the smallest firefighter in the station to put them all out.',
          'Not all fires are the same: the flying ones have wings and are huge, the ones with antennae see you and shoot a laser from their eyes, the ones with fins swim and only go out with your water.',
          'From the farm you travel to the village, the harbour, the mine, the Pig King\'s volcano and, at night, the graveyard, where zombies in pyjamas carry blue ghost fires on their heads.',
        ],
      },
      howToPlay: {
        it: [
          'Sul computer: ← → per camminare, ↑ ↓ per alzare e abbassare lo spruzzo, X per l\'acqua, C per saltare, V per lanciare una bomba d\'acqua.',
          'Con il controller: levetta o croce per muoverti e mirare, X acqua, Y salto, B bomba d\'acqua, Start per la pausa.',
          'Su telefono e tablet: i pulsanti compaiono sullo schermo.',
          'In due: dal menu scegli «Giocatori: 2». Il primo usa la tastiera, il secondo il controller. Se uno resta senza cuori, l\'altro lo bagna e lo rimette in piedi.',
          'Per salvare qualcuno toccalo e portalo alla tenda verde. Le scale si salgono con ↑ e ↓.',
          'La sirena fa lampeggiare la tuta di blu e di rosso: per sette secondi puoi correre contro i fuochi e spegnerli.',
          'Cinque distintivi danno la tuta d\'argento, che protegge da due colpi.',
          'Per vincere un livello spegni tutti i fuochi e porta tutti in salvo.',
        ],
        en: [
          'On a computer: ← → to walk, ↑ ↓ to raise and lower the hose, X for water, C to jump, V to throw a water bomb.',
          'With a controller: stick or D-pad to move and aim, X water, Y jump, B water bomb, Start to pause.',
          'On phone and tablet: the buttons appear on the screen.',
          'In two: choose "Players: 2" from the menu. The first uses the keyboard, the second the controller. If one runs out of hearts, the other sprays them back on their feet.',
          'To save someone, touch them and carry them to the green tent. Climb ladders with ↑ and ↓.',
          'The siren makes the suit flash blue and red: for seven seconds you can run into the fires and put them out.',
          'Five badges give you the silver suit, which protects you from two hits.',
          'To win a level, put out every fire and bring everyone to safety.',
        ],
      },
      notes: {
        it: [
          'Il gioco non ha file audio né immagini scaricate: i suoni sono generati al momento e personaggi e livelli sono disegnati apposta per questo gioco.',
          'Niente pubblicità, niente acquisti, niente classifiche online. Tutti i livelli sono aperti da subito: scegli quello che vuoi. Le stelle restano salvate solo nel tuo browser.',
        ],
        en: [
          'The game has no audio files and no downloaded pictures: sounds are made on the spot and characters and levels are drawn for this game.',
          'No ads, no purchases, no online leaderboards. All levels are open from the start: pick any you like. Stars are saved only in your browser.',
        ],
      },
      screenshots: [
        {
          src: 'assets/games/piccolo-pompiere/fattoria.jpg',
          alt: { it: 'La fattoria: il pompiere dirige il getto d\'acqua tra pozzanghere di fuoco, un maiale e una pecora', en: 'The farm: the firefighter steers the water jet among puddles of fire, a pig and a sheep' },
        },
        {
          src: 'assets/games/piccolo-pompiere/paese.jpg',
          alt: { it: 'Il paese al tramonto: un fuoco con le ali vicino a una persona sul balcone, con il telo pronto sotto', en: 'The village at sunset: a winged fire next to a person on a balcony, with the rescue sheet ready below' },
        },
        {
          src: 'assets/games/piccolo-pompiere/laboratorio.jpg',
          alt: { it: 'Il laboratorio: con la maschera nella stanza piena di fumo, in fondo un dottore da salvare', en: 'The lab: wearing the mask in a room full of smoke, with a doctor to rescue at the far end' },
        },
        {
          src: 'assets/games/piccolo-pompiere/cimitero.jpg',
          alt: { it: 'Il cimitero di notte: zombi in pigiama con i fuochi fatui azzurri sulla testa', en: 'The graveyard at night: zombies in pyjamas with blue ghost fires on their heads' },
        },
        {
          src: 'assets/games/piccolo-pompiere/autopompa.jpg',
          alt: { it: 'La missione con l\'autopompa: il getto parte dal tetto, con alberi in fiamme lungo la strada', en: 'The fire engine mission: the jet starts from the roof, with burning trees along the road' },
        },
        {
          src: 'assets/games/piccolo-pompiere/elicottero.jpg',
          alt: { it: 'La missione con l\'elicottero: il secchio versa acqua sugli alberi in fiamme', en: 'The helicopter mission: the bucket pours water on the burning trees' },
        },
        {
          src: 'assets/games/piccolo-pompiere/neve.jpg',
          alt: { it: 'La missione sulla neve: il gatto delle nevi sale verso uno sciatore che chiede aiuto', en: 'The snow mission: the snowcat climbs towards a skier calling for help' },
        },
      ],
    },
  },
  {
    id: 'moto-fulmine',
    title: { it: 'Moto Fulmine', en: 'Lightning Bike' },
    description: {
      it: 'Corsa in moto contro il computer: schiva coni, pozzanghere e pupazzi di neve e taglia il traguardo per primo in otto piste.',
      en: 'A motorbike race against the computer: dodge cones, puddles and snowmen and cross the finish line first on eight tracks.',
    },
    emoji: '🏍️',
    tags: { it: ['Corse', 'Moto'], en: ['Racing', 'Motorbike'] },
    colors: ['#e63946', '#1d2433'],
    url: 'games/moto-fulmine/',
    added: '2026-12-18',
    details: {
      tagline: {
        it: 'Otto piste, una moto blu da battere e un podio che ti aspetta in fondo.',
        en: 'Eight tracks, a blue bike to beat and a podium waiting at the end.',
      },
      facts: {
        it: [
          ['Genere', 'Corsa in moto vista dall\'alto'],
          ['Giocatori', '1, contro il computer'],
          ['Si gioca con', 'Tasti freccia o W A S D sul computer, pulsanti a schermo su telefono e tablet'],
          ['Piste', '8: campagna, deserto, neve, spiaggia, bosco, città, vulcano, luna'],
          ['Durata', 'Meno di un minuto a pista'],
          ['Lingua del gioco', 'Italiano e inglese'],
        ],
        en: [
          ['Genre', 'Top-down motorbike race'],
          ['Players', '1, against the computer'],
          ['Played with', 'Arrow keys or W A S D on a computer, on-screen buttons on phone and tablet'],
          ['Tracks', '8: countryside, desert, snow, beach, forest, city, volcano, moon'],
          ['Length', 'Less than a minute a track'],
          ['Game language', 'Italian and English'],
        ],
      },
      story: {
        it: [
          'Sei sulla moto rossa e accanto a te, sulla linea di partenza, c\'è la moto blu del computer. Tre, due, uno, via: vince chi taglia per primo il traguardo a scacchi.',
          'Si parte in campagna tra gli alberi e le balle di fieno, poi deserto, neve, spiaggia, bosco d\'autunno, città di notte e vulcano. L\'ultima gara è sulla Luna: la strada è stretta e la moto blu non regala niente.',
          'Se vinci anche quella sali sul gradino più alto del podio, con la coppa in mano, come nei vecchi giochi da sala.',
        ],
        en: [
          'You ride the red bike and next to you, on the starting line, is the computer\'s blue bike. Three, two, one, go: whoever crosses the chequered finish line first wins.',
          'It starts in the countryside among trees and hay bales, then desert, snow, beach, autumn forest, city by night and volcano. The last race is on the Moon: the road is narrow and the blue bike gives nothing away.',
          'Win that one too and you step onto the top of the podium, cup in hand, like in the old arcade games.',
        ],
      },
      howToPlay: {
        it: [
          'Sul computer: ← → per sterzare, ↑ per accelerare, ↓ per frenare. Vanno bene anche W A S D.',
          'Su telefono e tablet: tocca ◀ ▶ per sterzare e ▼ per frenare. La moto accelera da sola.',
          'I coni ti rallentano, le macchie sulla strada (pozzanghere, olio, ghiaccio, foglie) ti fanno sbandare, gli ostacoli grossi (balle di fieno, rocce, pupazzi di neve, tronchi, transenne) ti fermano di colpo.',
          'Le frecce gialle sull\'asfalto danno una spinta di velocità.',
          'Fuori strada la moto va molto più piano: resta tra i cordoli.',
          'La barra in alto mostra chi è davanti. Vinci una pista per sbloccare la successiva.',
          'Il tempo migliore di ogni pista e le piste sbloccate restano salvati solo nel tuo browser.',
        ],
        en: [
          'On a computer: ← → to steer, ↑ to speed up, ↓ to brake. W A S D work too.',
          'On phone and tablet: tap ◀ ▶ to steer and ▼ to brake. The bike speeds up by itself.',
          'Cones slow you down, patches on the road (puddles, oil, ice, leaves) make you skid, big obstacles (hay bales, rocks, snowmen, logs, barriers) stop you dead.',
          'The yellow arrows on the road give a speed boost.',
          'Off the road the bike is much slower: stay between the kerbs.',
          'The bar at the top shows who is ahead. Win a track to unlock the next one.',
          'The best time of each track and the unlocked tracks are saved only in your browser.',
        ],
      },
      notes: {
        it: [
          'Il gioco non ha file audio né immagini scaricate: i suoni sono generati al momento e moto, piste e ostacoli sono disegnati apposta per questo gioco.',
          'Niente pubblicità, niente acquisti, niente classifiche online.',
        ],
        en: [
          'The game has no audio files and no downloaded pictures: sounds are made on the spot and bikes, tracks and obstacles are drawn for this game.',
          'No ads, no purchases, no online leaderboards.',
        ],
      },
    },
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
          ['Si gioca con', 'Mouse, dito o tastiera: computer, telefono, tablet'],
          ['Lingua del gioco', 'Italiano, dialetto brianzolo o inglese, con le voci'],
        ],
        en: [
          ['Genre', 'Point-and-click adventure'],
          ['Players', '1'],
          ['Played with', 'Mouse, finger or keyboard: computer, phone, tablet'],
          ['Game language', 'Italian, Brianzolo dialect (Lombardy) or English, voiced'],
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
          src: 'assets/games/giallo-di-san-giorgio/vicolo.jpg',
          alt: { it: 'Il vicolo dietro al bar', en: 'The lane behind the bar' },
        },
      ],
    },
  },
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
          ['Si gioca con', 'Mouse, dito o tastiera: computer, telefono, tablet'],
          ['Lingua del gioco', 'Italiano, con le voci'],
        ],
        en: [
          ['Genre', 'Point-and-click adventure'],
          ['Players', '1'],
          ['Played with', 'Mouse, finger or keyboard: computer, phone, tablet'],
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
          ['Si gioca con', 'Mouse, dito o tastiera: computer, telefono, tablet'],
          ['Luoghi', '6: spiaggia, giungla, villaggio, casa Maya, cenote e piramide'],
          ['Lingua del gioco', 'Italiano, con le voci'],
        ],
        en: [
          ['Genre', 'Point-and-click adventure'],
          ['Players', '1'],
          ['Played with', 'Mouse, finger or keyboard: computer, phone, tablet'],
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
      it: 'Biglie su pista in 3D: precisione, fisica e piste sospese nel vuoto. In arrivo.',
      en: 'Marbles on a 3D track: precision, physics and tracks hanging in mid-air. Coming soon.',
    },
    emoji: '🔮',
    tags: { it: ['Abilità', '3D'], en: ['Skill', '3D'] },
    colors: ['#06b6d4', '#155e75'],
    url: '',
    details: {
      cover: 'assets/games/marble/spirale.jpg',
      tagline: {
        it: 'Una biglia d\'acciaio, 39 piste sospese nel vuoto e una sola regola: non cadere. Il gioco non è ancora disponibile, arriverà presto.',
        en: 'One steel marble, 39 tracks hanging in mid-air and a single rule: do not fall. The game is not available yet; it is coming soon.',
      },
      facts: {
        it: [
          ['Genere', 'Abilità e fisica in 3D'],
          ['Giocatori', '1'],
          ['Si gioca con', 'Tastiera e mouse; sul telefono inclinando il telefono, in orizzontale'],
          ['Livelli', '39 schemi, più un editor per disegnare i tuoi'],
          ['Disponibile', 'Non ancora: in arrivo'],
          ['Lingua del gioco', 'Italiano'],
        ],
        en: [
          ['Genre', '3D skill and physics'],
          ['Players', '1'],
          ['Played with', 'Keyboard and mouse; on a phone, by tilting it, held sideways'],
          ['Levels', '39 tracks, plus an editor to draw your own'],
          ['Available', 'Not yet: coming soon'],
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
          'Il gioco non è ancora disponibile: arriverà presto.',
        ],
        en: [
          'The game is not available yet: it is coming soon.',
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
];
