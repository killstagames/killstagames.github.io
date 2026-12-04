/**
 * Levels - Configurazione completa dei 10 Schemi di gioco
 * Include i percorsi classici perfezionati (senza sovrapposizioni) e i nuovi schemi
 * in vero 3D (Scale di discesa a gradini, Salti nel vuoto e Rotazione della vista a 360°).
 */
const GAME_LEVELS = [
  // ==========================================
  // SCHEMA 1: PISTA SMERALDO - PRIMI PASSI
  // ==========================================
  {
    id: 1,
    icon: "🌿", tag: "Facile", tier: "easy",
    name: "Pista Smeraldo",
    subtitle: "Pista extra-larga: impara il controllo e schiva le sentinelle",
    theme: "grass",
    trackWidth: 160,
    startPad: { x: 180, y: 180, radius: 80 },
    finishPad: { x: 880, y: 920, radius: 80 },
    nodes: [
      { x: 180, y: 180, radius: 80 },
      { x: 720, y: 180, radius: 80 },
      { x: 720, y: 560, radius: 80 },
      { x: 300, y: 560, radius: 80 },
      { x: 300, y: 920, radius: 80 },
      { x: 880, y: 920, radius: 80 }
    ],
    segments: [
      { x1: 180, y1: 180, x2: 720, y2: 180, width: 160 },
      { x1: 720, y1: 180, x2: 720, y2: 560, width: 160 },
      { x1: 720, y1: 560, x2: 300, y2: 560, width: 160 },
      { x1: 300, y1: 560, x2: 300, y2: 920, width: 160 },
      { x1: 300, y1: 920, x2: 880, y2: 920, width: 160 }
    ],
    checkpoints: [
      { id: 1, x: 340, y: 180, label: "1" },
      { id: 2, x: 658, y: 541, label: "2" },
      { id: 3, x: 510, y: 560, label: "3" },
      { id: 4, x: 300, y: 740, label: "4" },
      { id: 5, x: 352, y: 895, label: "5" }
    ],
    speedPads: [],
    enemies: [
      {
        id: "e1_1",
        name: "Sentinella Orizzontale",
        x: 560,
        y: 180,
        radius: 17,
        behavior: "pingpong-x",
        speed: 100,
        orbitRadius: 110,
        baseColor: "#ff4757",
        secondaryColor: "#b33939"
      },
      {
        id: "e1_2",
        name: "Sentinella Verticale",
        x: 720,
        y: 370,
        radius: 17,
        behavior: "pingpong-y",
        speed: 105,
        orbitRadius: 120,
        baseColor: "#ff4757",
        secondaryColor: "#b33939"
      },
      {
        id: "e1_3",
        name: "Guardia del Traguardo",
        x: 600,
        y: 920,
        radius: 18,
        behavior: "pingpong-x",
        speed: 115,
        orbitRadius: 170,
        baseColor: "#e84118",
        secondaryColor: "#c23616"
      }
    ]
  },

  // ==========================================
  // SCHEMA 2: CANYON ROVENTE - CURVE E TORNANTI
  // ==========================================
  {
    id: 2,
    icon: "🏜️", tag: "Medio", tier: "medium",
    name: "Canyon Rovente",
    subtitle: "Pista spaziosa, tornanti e ponte sospeso tra le rocce",
    theme: "canyon",
    trackWidth: 140,
    startPad: { x: 160, y: 160, radius: 70 },
    finishPad: { x: 1050, y: 1020, radius: 70 },
    nodes: [
      { x: 160, y: 160, radius: 70 },
      { x: 500, y: 160, radius: 70 },
      { x: 500, y: 460, radius: 70 },
      { x: 800, y: 460, radius: 70 },
      { x: 800, y: 160, radius: 70 },
      { x: 1120, y: 160, radius: 70 },
      { x: 1120, y: 680, radius: 70 },
      { x: 620, y: 680, radius: 70 },
      { x: 620, y: 1020, radius: 70 },
      { x: 1050, y: 1020, radius: 70 }
    ],
    segments: [
      { x1: 160, y1: 160, x2: 500, y2: 160, width: 140 },
      { x1: 500, y1: 160, x2: 500, y2: 460, width: 140 },
      { x1: 500, y1: 460, x2: 800, y2: 460, width: 130 },
      { x1: 800, y1: 460, x2: 800, y2: 160, width: 140 },
      { x1: 800, y1: 160, x2: 1120, y2: 160, width: 140 },
      { x1: 1120, y1: 160, x2: 1120, y2: 680, width: 140 },
      { x1: 1120, y1: 680, x2: 620, y2: 680, width: 140 },
      { x1: 620, y1: 680, x2: 620, y2: 1020, width: 140 },
      { x1: 620, y1: 1020, x2: 1050, y2: 1020, width: 140 }
    ],
    checkpoints: [
      { id: 1, x: 491, y: 229, label: "1" },
      { id: 2, x: 500, y: 310, label: "2" },
      { id: 3, x: 509, y: 391, label: "3" },
      { id: 4, x: 800, y: 310, label: "4" },
      { id: 5, x: 806, y: 237, label: "5" },
      { id: 6, x: 1081, y: 653, label: "6" },
      { id: 7, x: 870, y: 680, label: "7" },
      { id: 8, x: 620, y: 850, label: "8" },
      { id: 9, x: 636, y: 965, label: "9" }
    ],
    speedPads: [
      { x: 330, y: 160, dirX: 1, dirY: 0, boost: 280 },
      { x: 870, y: 680, dirX: -1, dirY: 0, boost: 280 }
    ],
    enemies: [
      {
        id: "e2_1",
        name: "Pattugliatore Canyon 1",
        x: 340,
        y: 160,
        radius: 17,
        behavior: "pingpong-x",
        speed: 125,
        orbitRadius: 70,
        baseColor: "#e67e22",
        secondaryColor: "#d35400"
      },
      {
        id: "e2_2",
        name: "Vortice Sospeso",
        x: 650,
        y: 460,
        radius: 18,
        behavior: "pingpong-x",
        speed: 130,
        orbitRadius: 100,
        baseColor: "#ff4757",
        secondaryColor: "#b33939"
      },
      {
        id: "e2_3",
        name: "Sentinella del Tornante",
        x: 960,
        y: 160,
        radius: 17,
        behavior: "pingpong-x",
        speed: 125,
        orbitRadius: 120,
        baseColor: "#e67e22",
        secondaryColor: "#d35400"
      },
      {
        id: "e2_4",
        name: "Discesa Rapida",
        x: 1120,
        y: 420,
        radius: 18,
        behavior: "pingpong-y",
        speed: 140,
        orbitRadius: 160,
        baseColor: "#ff3838",
        secondaryColor: "#c23616"
      },
      {
        id: "e2_5",
        name: "Custode Finale",
        x: 835,
        y: 1020,
        radius: 18,
        behavior: "pingpong-x",
        speed: 135,
        orbitRadius: 140,
        baseColor: "#ff4757",
        secondaryColor: "#7f1d1d"
      }
    ]
  },

  // ==========================================
  // SCHEMA 3: CIRCUITO NEON COSMICO
  // ==========================================
  {
    id: 3,
    icon: "🌌", tag: "Difficile", tier: "hard",
    name: "Circuito Neon Cosmico",
    subtitle: "Pista ad alta velocità, sentinelle laser coordinate nello spazio",
    theme: "space",
    trackWidth: 125,
    startPad: { x: 180, y: 180, radius: 62.5 },
    finishPad: { x: 1300, y: 1150, radius: 65 },
    nodes: [
      { x: 180, y: 180, radius: 62.5 },
      { x: 560, y: 180, radius: 62.5 },
      { x: 560, y: 480, radius: 62.5 },
      { x: 220, y: 480, radius: 62.5 },
      { x: 220, y: 820, radius: 62.5 },
      { x: 620, y: 820, radius: 62.5 },
      { x: 880, y: 520, radius: 62.5 },
      { x: 1200, y: 520, radius: 62.5 },
      { x: 1200, y: 850, radius: 62.5 },
      { x: 740, y: 850, radius: 62.5 },
      { x: 740, y: 1150, radius: 62.5 },
      { x: 1300, y: 1150, radius: 65 }
    ],
    segments: [
      { x1: 180, y1: 180, x2: 560, y2: 180, width: 125 },
      { x1: 560, y1: 180, x2: 560, y2: 480, width: 125 },
      { x1: 560, y1: 480, x2: 220, y2: 480, width: 125 },
      { x1: 220, y1: 480, x2: 220, y2: 820, width: 125 },
      { x1: 220, y1: 820, x2: 620, y2: 820, width: 125 },
      { x1: 620, y1: 820, x2: 880, y2: 520, width: 125 },
      { x1: 880, y1: 520, x2: 1200, y2: 520, width: 125 },
      { x1: 1200, y1: 520, x2: 1200, y2: 850, width: 125 },
      { x1: 1200, y1: 850, x2: 740, y2: 850, width: 125 },
      { x1: 740, y1: 850, x2: 740, y2: 1150, width: 125 },
      { x1: 740, y1: 1150, x2: 1300, y2: 1150, width: 125 }
    ],
    checkpoints: [
      { id: 1, x: 290, y: 180, label: "1" },
      { id: 2, x: 491, y: 475, label: "2" },
      { id: 3, x: 390, y: 480, label: "3" },
      { id: 4, x: 282, y: 488, label: "4" },
      { id: 5, x: 420, y: 820, label: "5" },
      { id: 6, x: 679, y: 752, label: "6" },
      { id: 7, x: 853, y: 551, label: "7" },
      { id: 8, x: 1200, y: 685, label: "8" },
      { id: 9, x: 970, y: 850, label: "9" },
      { id: 10, x: 740, y: 1000, label: "10" },
      { id: 11, x: 755, y: 1102, label: "11" }
    ],
    speedPads: [
      { x: 750, y: 670, dirX: 0.65, dirY: -0.76, boost: 320 },
      { x: 970, y: 1150, dirX: 1, dirY: 0, boost: 300 }
    ],
    enemies: [
      {
        id: "e3_1",
        name: "Sentinella Alpha",
        x: 440,
        y: 180,
        radius: 17,
        behavior: "pingpong-x",
        speed: 135,
        orbitRadius: 60,
        baseColor: "#9b59b6",
        secondaryColor: "#8e44ad"
      },
      {
        id: "e3_2",
        name: "Tagliola Verticale",
        x: 560,
        y: 330,
        radius: 18,
        behavior: "pingpong-y",
        speed: 145,
        orbitRadius: 100,
        baseColor: "#ff4757",
        secondaryColor: "#c0392b"
      },
      {
        id: "e3_3",
        name: "Trappola della Chicane",
        x: 220,
        y: 650,
        radius: 17,
        behavior: "pingpong-y",
        speed: 140,
        orbitRadius: 110,
        baseColor: "#9b59b6",
        secondaryColor: "#6c5ce7"
      },
      {
        id: "e3_4",
        name: "Sentinella del Ponte Diagonale",
        x: 750,
        y: 670,
        radius: 18,
        behavior: "pingpong-x",
        speed: 120,
        orbitRadius: 70,
        baseColor: "#ff4757",
        secondaryColor: "#b33939"
      },
      {
        id: "e3_5",
        name: "Pattuglia Laser 1",
        x: 1040,
        y: 520,
        radius: 17,
        behavior: "pingpong-x",
        speed: 155,
        orbitRadius: 110,
        baseColor: "#00d2ff",
        secondaryColor: "#e84118"
      },
      {
        id: "e3_6",
        name: "Barriera Finale 1",
        x: 920,
        y: 1150,
        radius: 18,
        behavior: "pingpong-x",
        speed: 150,
        orbitRadius: 100,
        baseColor: "#ff4757",
        secondaryColor: "#b33939"
      },
      {
        id: "e3_7",
        name: "Barriera Finale 2 (Controfase)",
        x: 1120,
        y: 1150,
        radius: 18,
        behavior: "pingpong-x",
        speed: 160,
        orbitRadius: 100,
        baseColor: "#e84118",
        secondaryColor: "#9b59b6"
      }
    ]
  },

  // ==========================================
  // SCHEMA 4: VULCANO DI MAGMA - FONDERIA ARDENTE
  // ==========================================
  {
    id: 4,
    icon: "🌋", tag: "Esperto", tier: "hard",
    name: "Vulcano di Magma",
    subtitle: "Roccia basaltica, fiumi di lava ardente e curve ad anello",
    theme: "volcano",
    trackWidth: 130,
    startPad: { x: 180, y: 180, radius: 65 },
    finishPad: { x: 1260, y: 960, radius: 70 },
    nodes: [
      { x: 180, y: 180, radius: 65 },
      { x: 620, y: 180, radius: 65 },
      { x: 620, y: 440, radius: 65 },
      { x: 320, y: 440, radius: 65 },
      { x: 320, y: 760, radius: 65 },
      { x: 800, y: 760, radius: 65 },
      { x: 800, y: 380, radius: 65 },
      { x: 1260, y: 380, radius: 65 },
      { x: 1260, y: 680, radius: 65 },
      { x: 980, y: 680, radius: 65 },
      { x: 980, y: 960, radius: 65 },
      { x: 1260, y: 960, radius: 70 }
    ],
    segments: [
      { x1: 180, y1: 180, x2: 620, y2: 180, width: 130 },
      { x1: 620, y1: 180, x2: 620, y2: 440, width: 130 },
      { x1: 620, y1: 440, x2: 320, y2: 440, width: 130 },
      { x1: 320, y1: 440, x2: 320, y2: 760, width: 130 },
      { x1: 320, y1: 760, x2: 800, y2: 760, width: 130 },
      { x1: 800, y1: 760, x2: 800, y2: 380, width: 130 },
      { x1: 800, y1: 380, x2: 1260, y2: 380, width: 130 },
      { x1: 1260, y1: 380, x2: 1260, y2: 680, width: 130 },
      { x1: 1260, y1: 680, x2: 980, y2: 680, width: 130 },
      { x1: 980, y1: 680, x2: 980, y2: 960, width: 130 },
      { x1: 980, y1: 960, x2: 1260, y2: 960, width: 130 }
    ],
    checkpoints: [
      { id: 1, x: 601, y: 224, label: "1" },
      { id: 2, x: 620, y: 310, label: "2" },
      { id: 3, x: 612, y: 375, label: "3" },
      { id: 4, x: 385, y: 752, label: "4" },
      { id: 5, x: 560, y: 760, label: "5" },
      { id: 6, x: 748, y: 746, label: "6" },
      { id: 7, x: 1241, y: 424, label: "7" },
      { id: 8, x: 1260, y: 530, label: "8" },
      { id: 9, x: 1120, y: 680, label: "9" },
      { id: 10, x: 980, y: 820, label: "10" },
      { id: 11, x: 986, y: 890, label: "11" }
    ],
    speedPads: [
      { x: 560, y: 760, dirX: 1, dirY: 0, boost: 320 },
      { x: 1030, y: 380, dirX: 1, dirY: 0, boost: 320 }
    ],
    enemies: [
      {
        id: "e4_1",
        name: "Globo di Magma 1",
        x: 400,
        y: 180,
        radius: 18,
        behavior: "pingpong-x",
        speed: 130,
        orbitRadius: 130,
        baseColor: "#ff4757",
        secondaryColor: "#7f1d1d"
      },
      {
        id: "e4_2",
        name: "Lava Sentinel 2",
        x: 470,
        y: 440,
        radius: 17,
        behavior: "pingpong-x",
        speed: 140,
        orbitRadius: 90,
        baseColor: "#ff793f",
        secondaryColor: "#cd6133"
      },
      {
        id: "e4_3",
        name: "Spirale Basaltica",
        x: 320,
        y: 600,
        radius: 18,
        behavior: "pingpong-y",
        speed: 145,
        orbitRadius: 100,
        baseColor: "#e55039",
        secondaryColor: "#b71540"
      },
      {
        id: "e4_4",
        name: "Sentinella del Fuoco",
        x: 800,
        y: 570,
        radius: 18,
        behavior: "pingpong-y",
        speed: 150,
        orbitRadius: 110,
        baseColor: "#ff3838",
        secondaryColor: "#671010"
      },
      {
        id: "e4_5",
        name: "Vortice Vulcanico",
        x: 1030,
        y: 380,
        radius: 18,
        behavior: "pingpong-x",
        speed: 155,
        orbitRadius: 140,
        baseColor: "#ff9f1a",
        secondaryColor: "#eb2f06"
      },
      {
        id: "e4_6",
        name: "Custode del Caldera",
        x: 1120,
        y: 960,
        radius: 19,
        behavior: "pingpong-x",
        speed: 140,
        orbitRadius: 90,
        baseColor: "#ff4757",
        secondaryColor: "#571010"
      }
    ]
  },

  // ==========================================
  // SCHEMA 5: GHIACCIAIO CRISTALLINO - TUNDRA ARTICA (Layout distanziato senza sovrapposizioni)
  // ==========================================
  {
    id: 5,
    icon: "❄️", tag: "Avanzato", tier: "hard",
    name: "Ghiacciaio Cristallino",
    subtitle: "Pista ghiacciata ad altissima scorrevolezza e curve paraboliche",
    theme: "ice",
    trackWidth: 125,
    startPad: { x: 160, y: 160, radius: 65 },
    finishPad: { x: 1180, y: 1040, radius: 70 },
    nodes: [
      { x: 160, y: 160, radius: 65 },
      { x: 520, y: 160, radius: 65 },
      { x: 740, y: 380, radius: 65 },
      { x: 420, y: 700, radius: 65 },
      { x: 180, y: 700, radius: 65 },
      { x: 180, y: 1040, radius: 65 },
      { x: 680, y: 1040, radius: 65 },
      { x: 940, y: 780, radius: 65 },
      { x: 1240, y: 780, radius: 65 },
      { x: 1240, y: 440, radius: 65 },
      { x: 960, y: 440, radius: 65 },
      { x: 960, y: 160, radius: 65 },
      { x: 1480, y: 160, radius: 65 },
      { x: 1480, y: 1040, radius: 65 },
      { x: 1180, y: 1040, radius: 70 }
    ],
    segments: [
      { x1: 160, y1: 160, x2: 520, y2: 160, width: 125 },
      { x1: 520, y1: 160, x2: 740, y2: 380, width: 125 },
      { x1: 740, y1: 380, x2: 420, y2: 700, width: 125 },
      { x1: 420, y1: 700, x2: 180, y2: 700, width: 125 },
      { x1: 180, y1: 700, x2: 180, y2: 1040, width: 125 },
      { x1: 180, y1: 1040, x2: 680, y2: 1040, width: 125 },
      { x1: 680, y1: 1040, x2: 940, y2: 780, width: 125 },
      { x1: 940, y1: 780, x2: 1240, y2: 780, width: 125 },
      { x1: 1240, y1: 780, x2: 1240, y2: 440, width: 125 },
      { x1: 1240, y1: 440, x2: 960, y2: 440, width: 125 },
      { x1: 960, y1: 440, x2: 960, y2: 160, width: 125 },
      { x1: 960, y1: 160, x2: 1480, y2: 160, width: 125 }, // Anello esterno distanziato a 1480 (nessuna collisione!)
      { x1: 1480, y1: 160, x2: 1480, y2: 1040, width: 125 },
      { x1: 1480, y1: 1040, x2: 1180, y2: 1040, width: 125 }
    ],
    checkpoints: [
      { id: 1, x: 540, y: 182, label: "1" },
      { id: 2, x: 630, y: 270, label: "2" },
      { id: 3, x: 662, y: 458, label: "3" },
      { id: 4, x: 300, y: 700, label: "4" },
      { id: 5, x: 242, y: 1032, label: "5" },
      { id: 6, x: 430, y: 1040, label: "6" },
      { id: 7, x: 727, y: 993, label: "7" },
      { id: 8, x: 1090, y: 780, label: "8" },
      { id: 9, x: 1240, y: 610, label: "9" },
      { id: 10, x: 1235, y: 509, label: "10" },
      { id: 11, x: 960, y: 300, label: "11" },
      { id: 12, x: 1220, y: 160, label: "12" },
      { id: 13, x: 1480, y: 360, label: "13" }
    ],
    speedPads: [
      { x: 340, y: 160, dirX: 1, dirY: 0, boost: 330 },
      { x: 430, y: 1040, dirX: 1, dirY: 0, boost: 340 },
      { x: 1480, y: 600, dirX: 0, dirY: 1, boost: 350 }
    ],
    enemies: [
      {
        id: "e5_1",
        name: "Cristallo Glaciale 1",
        x: 360,
        y: 160,
        radius: 17,
        behavior: "pingpong-x",
        speed: 140,
        orbitRadius: 100,
        baseColor: "#00d2d3",
        secondaryColor: "#01a3a4"
      },
      {
        id: "e5_2",
        name: "Spirito dei Ghiacci",
        x: 580,
        y: 540,
        radius: 18,
        behavior: "pingpong-x",
        speed: 135,
        orbitRadius: 80,
        baseColor: "#54a0ff",
        secondaryColor: "#2e86de"
      },
      {
        id: "e5_3",
        name: "Sentinella Artica",
        x: 180,
        y: 870,
        radius: 18,
        behavior: "pingpong-y",
        speed: 150,
        orbitRadius: 110,
        baseColor: "#ff6b6b",
        secondaryColor: "#ee5253"
      },
      {
        id: "e5_4",
        name: "Laser della Tormenta",
        x: 810,
        y: 910,
        radius: 17,
        behavior: "pingpong-x",
        speed: 145,
        orbitRadius: 75,
        baseColor: "#00d2d3",
        secondaryColor: "#10ac84"
      },
      {
        id: "e5_5",
        name: "Custode del Picco",
        x: 1100,
        y: 440,
        radius: 18,
        behavior: "pingpong-x",
        speed: 160,
        orbitRadius: 90,
        baseColor: "#ff4757",
        secondaryColor: "#b33939"
      },
      {
        id: "e5_6",
        name: "Valanga di Fondo",
        x: 1480,
        y: 600,
        radius: 18,
        behavior: "pingpong-y",
        speed: 165,
        orbitRadius: 160,
        baseColor: "#ff6b6b",
        secondaryColor: "#c0392b"
      }
    ]
  },

  // ==========================================
  // SCHEMA 6: IL LABIRINTO A TAPPE
  // ==========================================
  {
    id: 6,
    icon: "🔢", tag: "Tappe 3D", tier: "sphere",
    name: "Labirinto a Tappe",
    subtitle: "Tappe numerate 1-20, binari stretti e discese a spirale",
    theme: "sphere",
    trackWidth: 125,
    startPad: { x: 200, y: 200, radius: 65 },
    finishPad: { x: 1320, y: 1180, radius: 72 },
    nodes: [
      { x: 200, y: 200, radius: 65 },
      { x: 680, y: 200, radius: 65 },
      { x: 680, y: 460, radius: 65 },
      { x: 340, y: 460, radius: 65 },
      { x: 340, y: 780, radius: 65 },
      { x: 620, y: 780, radius: 65 },
      { x: 880, y: 520, radius: 65 },
      { x: 1220, y: 520, radius: 65 },
      { x: 1220, y: 860, radius: 65 },
      { x: 920, y: 860, radius: 65 },
      { x: 920, y: 1180, radius: 65 },
      { x: 1320, y: 1180, radius: 72 }
    ],
    segments: [
      { x1: 200, y1: 200, x2: 680, y2: 200, width: 125 },
      { x1: 680, y1: 200, x2: 680, y2: 460, width: 125 },
      { x1: 680, y1: 460, x2: 340, y2: 460, width: 120 },
      { x1: 340, y1: 460, x2: 340, y2: 780, width: 125 },
      { x1: 340, y1: 780, x2: 620, y2: 780, width: 125 },
      { x1: 620, y1: 780, x2: 880, y2: 520, width: 120 },
      { x1: 880, y1: 520, x2: 1220, y2: 520, width: 125 },
      { x1: 1220, y1: 520, x2: 1220, y2: 860, width: 125 },
      { x1: 1220, y1: 860, x2: 920, y2: 860, width: 120 },
      { x1: 920, y1: 860, x2: 920, y2: 1180, width: 125 },
      { x1: 920, y1: 1180, x2: 1320, y2: 1180, width: 130 }
    ],
    checkpoints: [
      { id: 1, x: 330, y: 200, label: "1" },
      { id: 2, x: 600, y: 200, label: "2" },
      { id: 3, x: 680, y: 260, label: "3" },
      { id: 4, x: 600, y: 460, label: "4" },
      { id: 5, x: 520, y: 460, label: "5" },
      { id: 6, x: 420, y: 460, label: "6" },
      { id: 7, x: 340, y: 510, label: "7" },
      { id: 8, x: 430, y: 780, label: "8" },
      { id: 9, x: 520, y: 780, label: "9" },
      { id: 10, x: 600, y: 780, label: "10" },
      { id: 11, x: 670, y: 730, label: "11" },
      { id: 12, x: 854, y: 547, label: "12" },
      { id: 13, x: 1215, y: 589, label: "13" },
      { id: 14, x: 1220, y: 650, label: "14" },
      { id: 15, x: 1220, y: 780, label: "15" },
      { id: 16, x: 1150, y: 860, label: "16" },
      { id: 17, x: 1070, y: 860, label: "17" },
      { id: 18, x: 920, y: 970, label: "18" },
      { id: 19, x: 920, y: 1100, label: "19" },
      { id: 20, x: 1010, y: 1180, label: "20" }
    ],
    speedPads: [
      { x: 450, y: 200, dirX: 1, dirY: 0, boost: 320 },
      { x: 750, y: 650, dirX: 0.707, dirY: -0.707, boost: 350 },
      { x: 1120, y: 1180, dirX: 1, dirY: 0, boost: 320 }
    ],
    enemies: [
      {
        id: "e6_1",
        name: "Altalena 1",
        x: 465,
        y: 200,
        radius: 17,
        behavior: "pingpong-x",
        speed: 130,
        orbitRadius: 55,
        baseColor: "#ffa801",
        secondaryColor: "#d35400"
      },
      {
        id: "e6_2",
        name: "Spirale del Labirinto",
        x: 680,
        y: 390,
        radius: 18,
        behavior: "pingpong-y",
        speed: 140,
        orbitRadius: 25,
        baseColor: "#ff3f34",
        secondaryColor: "#b33939"
      },
      {
        id: "e6_3",
        name: "Binario Stretto",
        x: 340,
        y: 640,
        radius: 17,
        behavior: "pingpong-y",
        speed: 145,
        orbitRadius: 40,
        baseColor: "#0be881",
        secondaryColor: "#05c46b"
      },
      {
        id: "e6_4",
        name: "Vortice del Ponte",
        x: 750,
        y: 650,
        radius: 18,
        behavior: "pingpong-x",
        speed: 120,
        orbitRadius: 60,
        baseColor: "#ff5e57",
        secondaryColor: "#c23616"
      },
      {
        id: "e6_5",
        name: "Pattuglia del Labirinto",
        x: 1050,
        y: 520,
        radius: 18,
        behavior: "pingpong-x",
        speed: 150,
        orbitRadius: 120,
        baseColor: "#575fcf",
        secondaryColor: "#3c40c6"
      },
      {
        id: "e6_6",
        name: "Guardiano della Tappa 20",
        x: 1160,
        y: 1180,
        radius: 19,
        behavior: "pingpong-x",
        speed: 160,
        orbitRadius: 60,
        baseColor: "#ff3f34",
        secondaryColor: "#571010"
      }
    ]
  },

  // ==========================================
  // SCHEMA 7: LA CASCATA 3D E I SALTI (Scale, Salti e Discese)
  // ==========================================
  {
    id: 7,
    icon: "🌊", tag: "Salti 3D", tier: "sphere",
    name: "La Cascata 3D e i Salti",
    subtitle: "Scale a 5 gradini di discesa, rampa di salto nel vuoto e atterraggio",
    theme: "sphere",
    trackWidth: 125,
    startPad: { x: 180, y: 180, radius: 65, z: 45 },
    finishPad: { x: 1120, y: 1150, radius: 70, z: 0 },
    nodes: [
      { x: 180, y: 180, radius: 65, z: 45 },
      { x: 450, y: 180, radius: 65, z: 45 },
      { x: 750, y: 180, radius: 65, z: 0 },  // Fine scala
      { x: 980, y: 180, radius: 65, z: 0 },
      { x: 980, y: 480, radius: 65, z: 0 },
      { x: 660, y: 480, radius: 65, z: 20 }, // Labbro del salto nel vuoto
      { x: 460, y: 480, radius: 65, z: -15 }, // Cuscino d'atterraggio
      { x: 200, y: 480, radius: 65, z: -15 },
      { x: 200, y: 850, radius: 65, z: -15 },
      { x: 650, y: 850, radius: 65, z: -5 },
      { x: 650, y: 1150, radius: 65, z: 0 },
      { x: 1120, y: 1150, radius: 70, z: 0 }
    ],
    segments: [
      { x1: 180, y1: 180, x2: 450, y2: 180, width: 125, z1: 45, z2: 45 },
      { x1: 450, y1: 180, x2: 750, y2: 180, width: 125, z1: 45, z2: 0, type: 'stairs', steps: 5 }, // Scale di discesa
      { x1: 750, y1: 180, x2: 980, y2: 180, width: 125, z1: 0, z2: 0 },
      { x1: 980, y1: 180, x2: 980, y2: 480, width: 125, z1: 0, z2: 0 },
      { x1: 980, y1: 480, x2: 660, y2: 480, width: 125, z1: 0, z2: 20, type: 'jump' }, // Salto nel vuoto
      { x1: 460, y1: 480, x2: 200, y2: 480, width: 125, z1: -15, z2: -15, type: 'landing' }, // Atterraggio
      { x1: 200, y1: 480, x2: 200, y2: 850, width: 125, z1: -15, z2: -15 },
      { x1: 200, y1: 850, x2: 650, y2: 850, width: 125, z1: -15, z2: -5 },
      { x1: 650, y1: 850, x2: 650, y2: 1150, width: 125, z1: -5, z2: 0 },
      { x1: 650, y1: 1150, x2: 1120, y2: 1150, width: 125, z1: 0, z2: 0 }
    ],
    checkpoints: [
      { id: 1, x: 310, y: 180, label: "1" },
      { id: 2, x: 510, y: 180, label: "2" }, // Sulle scale
      { id: 3, x: 690, y: 180, label: "3" },
      { id: 4, x: 980, y: 235, label: "4" },
      { id: 5, x: 918, y: 472, label: "5" },
      { id: 6, x: 820, y: 480, label: "6" }, // Rampa salto
      { id: 7, x: 670, y: 480, label: "7" },
      { id: 8, x: 440, y: 480, label: "8" }, // Landing pad
      { id: 9, x: 255, y: 839, label: "9" },
      { id: 10, x: 420, y: 850, label: "10" },
      { id: 11, x: 650, y: 1000, label: "11" },
      { id: 12, x: 682, y: 1123, label: "12" }
    ],
    speedPads: [
      { x: 820, y: 480, dirX: -1, dirY: 0, boost: 360 }, // Turbo per il salto
      { x: 880, y: 1150, dirX: 1, dirY: 0, boost: 320 }
    ],
    enemies: [
      {
        id: "e7_1",
        name: "Sentinella delle Scale",
        x: 830,
        y: 180,
        radius: 17,
        behavior: "pingpong-x",
        speed: 130,
        orbitRadius: 60,
        baseColor: "#ffa801",
        secondaryColor: "#d35400"
      },
      {
        id: "e7_2",
        name: "Guardiano del Baratro",
        x: 980,
        y: 360,
        radius: 18,
        behavior: "pingpong-y",
        speed: 140,
        orbitRadius: 40,
        baseColor: "#ff3f34",
        secondaryColor: "#b33939"
      },
      {
        id: "e7_3",
        name: "Pattuglia dell'Atterraggio",
        x: 300,
        y: 480,
        radius: 17,
        behavior: "pingpong-x",
        speed: 135,
        orbitRadius: 50,
        baseColor: "#0be881",
        secondaryColor: "#05c46b"
      },
      {
        id: "e7_4",
        name: "Vortice Sottostante",
        x: 200,
        y: 660,
        radius: 18,
        behavior: "pingpong-y",
        speed: 145,
        orbitRadius: 120,
        baseColor: "#ff5e57",
        secondaryColor: "#c23616"
      },
      {
        id: "e7_5",
        name: "Sentinella della Risalita",
        x: 880,
        y: 1150,
        radius: 18,
        behavior: "pingpong-x",
        speed: 155,
        orbitRadius: 120,
        baseColor: "#575fcf",
        secondaryColor: "#3c40c6"
      }
    ]
  },

  // ==========================================
  // SCHEMA 8: GRAN MAESTRO (Giro a 360°)
  // ==========================================
  {
    id: 8,
    icon: "👑", tag: "Maestro", tier: "sphere",
    name: "Gran Maestro 360°",
    subtitle: "Ruota la vista (Shift+←/→) per superare i 3 piani, ponte basculante e vortice!",
    theme: "sphere-master",
    trackWidth: 125,
    startPad: { x: 180, y: 180, radius: 65, z: 45 },
    finishPad: { x: 1240, y: 1060, radius: 72, z: -95 },
    nodes: [
      { x: 180, y: 180, radius: 65, z: 45 },
      { x: 600, y: 180, radius: 65, z: 45 },
      { x: 600, y: 420, radius: 65, z: 45 },
      { x: 320, y: 420, radius: 65, z: 45 },
      { x: 320, y: 720, radius: 65, z: 20 },
      { x: 580, y: 720, radius: 65, z: 0 },
      { x: 880, y: 720, radius: 65, z: 0 }, // Ponte basculante
      { x: 1160, y: 720, radius: 65, z: 0 },
      { x: 1160, y: 400, radius: 65, z: 0 },
      { x: 880, y: 400, radius: 65, z: -50 },
      { x: 880, y: 1060, radius: 65, z: -95 }, // Imbuto a vortice
      { x: 1240, y: 1060, radius: 72, z: -95 }
    ],
    segments: [
      { x1: 180, y1: 180, x2: 600, y2: 180, width: 125, z1: 45, z2: 45 },
      { x1: 600, y1: 180, x2: 600, y2: 420, width: 125, z1: 45, z2: 45 },
      { x1: 600, y1: 420, x2: 320, y2: 420, width: 120, z1: 45, z2: 45 },
      { x1: 320, y1: 420, x2: 320, y2: 720, width: 125, z1: 45, z2: 20 },
      { x1: 320, y1: 720, x2: 580, y2: 720, width: 125, z1: 20, z2: 0 },
      { x1: 580, y1: 720, x2: 880, y2: 720, width: 120, z1: 0, z2: 0, type: 'seesaw' }, // Ponte basculante
      { x1: 880, y1: 720, x2: 1160, y2: 720, width: 125, z1: 0, z2: 0 },
      { x1: 1160, y1: 720, x2: 1160, y2: 400, width: 125, z1: 0, z2: 0 },
      { x1: 1160, y1: 400, x2: 880, y2: 400, width: 120, z1: 0, z2: -50 },
      { x1: 880, y1: 400, x2: 880, y2: 1060, width: 125, z1: -50, z2: -95, type: 'funnel' }, // Imbuto a vortice
      { x1: 880, y1: 1060, x2: 1240, y2: 1060, width: 130, z1: -95, z2: -95 }
    ],
    checkpoints: [
      { id: 1, x: 300, y: 180, label: "1" },
      { id: 2, x: 390, y: 180, label: "2" },
      { id: 3, x: 600, y: 300, label: "3" },
      { id: 4, x: 460, y: 420, label: "4" },
      { id: 5, x: 382, y: 428, label: "5" },
      { id: 6, x: 450, y: 720, label: "6" },
      { id: 7, x: 575, y: 720, label: "7" }, // Sul ponte basculante
      { id: 8, x: 1020, y: 720, label: "8" },
      { id: 9, x: 1091, y: 715, label: "9" },
      { id: 10, x: 1020, y: 400, label: "10" },
      { id: 11, x: 880, y: 496, label: "11" },
      { id: 12, x: 880, y: 961, label: "12" },
      { id: 13, x: 980, y: 1060, label: "13" }
    ],
    speedPads: [
      { x: 480, y: 180, dirX: 1, dirY: 0, boost: 320 },
      { x: 1020, y: 720, dirX: 1, dirY: 0, boost: 320 },
      { x: 1060, y: 1060, dirX: 1, dirY: 0, boost: 340 }
    ],
    enemies: [
      {
        id: "e8_1",
        name: "Sentinella Superiore",
        x: 520,
        y: 180,
        radius: 17,
        behavior: "pingpong-x",
        speed: 130,
        orbitRadius: 50,
        baseColor: "#ffd32a",
        secondaryColor: "#ff9f1a"
      },
      {
        id: "e8_2",
        name: "Tagliola della Spirale",
        x: 320,
        y: 570,
        radius: 18,
        behavior: "pingpong-y",
        speed: 140,
        orbitRadius: 90,
        baseColor: "#ff3f34",
        secondaryColor: "#b33939"
      },
      {
        id: "e8_3",
        name: "Guardiano dell'Altalena",
        x: 730,
        y: 720,
        radius: 17,
        behavior: "pingpong-x",
        speed: 120,
        orbitRadius: 70,
        baseColor: "#0be881",
        secondaryColor: "#05c46b"
      },
      {
        id: "e8_4",
        name: "Vortice Equatoriale",
        x: 1160,
        y: 560,
        radius: 18,
        behavior: "pingpong-y",
        speed: 145,
        orbitRadius: 110,
        baseColor: "#00d2d3",
        secondaryColor: "#01a3a4"
      },
      {
        id: "e8_5",
        name: "Guardiano dell'Imbuto",
        x: 880,
        y: 750,
        radius: 19,
        behavior: "pingpong-y",
        speed: 155,
        orbitRadius: 130,
        baseColor: "#ff5e57",
        secondaryColor: "#c23616"
      },
      {
        id: "e8_6",
        name: "Campione Master",
        x: 1110,
        y: 1060,
        radius: 19,
        behavior: "pingpong-x",
        speed: 165,
        orbitRadius: 50,
        baseColor: "#575fcf",
        secondaryColor: "#3c40c6"
      }
    ]
  },

  // ==========================================
  // SCHEMA 9: LATO B - LA PISTA SI CAPOVOLGE
  // Twist = mezzo giro elicoidale: la biglia passa sotto la pista e la percorre a testa in giu',
  // poi un secondo twist la riporta sopra. Quota alta (260): la telecamera capovolta resta sopra il fondale.
  // ==========================================
  {
    id: 9,
    icon: "🙃", tag: "Sottosopra", tier: "sphere",
    name: "Lato B",
    subtitle: "La pista si avvita: corri a testa in giu' sotto la carreggiata",
    theme: "sphere",
    trackWidth: 130,
    startPad: { x: 160, y: 160, radius: 70, z: 260 },
    finishPad: { x: 700, y: 900, radius: 70, z: 140 },
    nodes: [],
    segments: [
      { x1: 160, y1: 160, x2: 560, y2: 160, width: 130, z1: 260, z2: 260 },
      { x1: 560, y1: 160, x2: 800, y2: 160, width: 130, z1: 260, z2: 260, type: 'twist' },
      { x1: 800, y1: 160, x2: 1000, y2: 160, width: 130, z1: 260, z2: 260, side: 'under' },
      { x1: 1000, y1: 160, x2: 1000, y2: 560, width: 130, z1: 260, z2: 260, side: 'under' },
      { x1: 1000, y1: 560, x2: 700, y2: 560, width: 130, z1: 260, z2: 260, side: 'under' },
      { x1: 700, y1: 560, x2: 460, y2: 560, width: 130, z1: 260, z2: 260, type: 'twist' },
      { x1: 460, y1: 560, x2: 160, y2: 560, width: 130, z1: 260, z2: 260 },
      { x1: 160, y1: 560, x2: 160, y2: 900, width: 130, z1: 260, z2: 140 },
      { x1: 160, y1: 900, x2: 700, y2: 900, width: 130, z1: 140, z2: 140 }
    ],
    checkpoints: [
      { id: 1, x: 400, y: 160, label: "1" },
      { id: 2, x: 330, y: 560, label: "2" },
      { id: 3, x: 400, y: 900, label: "3" }
    ],
    speedPads: [],
    enemies: [
      {
        id: "e9_1",
        name: "Sentinella del Ritorno",
        x: 160,
        y: 730,
        radius: 17,
        behavior: "pingpong-y",
        speed: 90,
        orbitRadius: 90,
        baseColor: "#ff4757",
        secondaryColor: "#b33939"
      }
    ]
  },

  // ==========================================
  // SCHEMA 10: DOPPIO FONDO - INCROCIO SOTTOSOPRA
  // Il tratto capovolto (quota 242) passa sotto il rettilineo finale (quota 300):
  // la biglia capovolta rotola sulla faccia inferiore della stessa lastra.
  // ==========================================
  {
    id: 10,
    icon: "🔁", tag: "Sottosopra", tier: "sphere",
    name: "Doppio Fondo",
    subtitle: "Passa sotto la pista che percorrerai dopo: due facce, una lastra",
    theme: "sphere-master",
    trackWidth: 120,
    startPad: { x: 150, y: 110, radius: 65, z: 300 },
    finishPad: { x: 900, y: 700, radius: 65, z: 300 },
    nodes: [],
    segments: [
      { x1: 150, y1: 110, x2: 1050, y2: 110, width: 120, z1: 300, z2: 300 },
      { x1: 1050, y1: 110, x2: 1050, y2: 450, width: 120, z1: 300, z2: 300 },
      { x1: 1050, y1: 450, x2: 1050, y2: 690, width: 120, z1: 300, z2: 242, type: 'twist' },
      { x1: 1050, y1: 690, x2: 1050, y2: 850, width: 120, z1: 242, z2: 242, side: 'under' },
      { x1: 1050, y1: 850, x2: 600, y2: 850, width: 120, z1: 242, z2: 242, side: 'under' },
      { x1: 600, y1: 850, x2: 600, y2: 600, width: 120, z1: 242, z2: 242, side: 'under' },
      { x1: 600, y1: 600, x2: 600, y2: 400, width: 120, z1: 242, z2: 300, type: 'twist' },
      { x1: 600, y1: 400, x2: 600, y2: 260, width: 120, z1: 300, z2: 300 },
      { x1: 600, y1: 260, x2: 250, y2: 260, width: 120, z1: 300, z2: 300 },
      { x1: 250, y1: 260, x2: 250, y2: 700, width: 120, z1: 300, z2: 300 },
      { x1: 250, y1: 700, x2: 900, y2: 700, width: 120, z1: 300, z2: 300 }
    ],
    checkpoints: [
      { id: 1, x: 600, y: 110, label: "1" },
      { id: 2, x: 1050, y: 300, label: "2" },
      { id: 3, x: 425, y: 260, label: "3" },
      { id: 4, x: 250, y: 480, label: "4" }
    ],
    speedPads: [],
    enemies: [
      {
        id: "e10_1",
        name: "Guardiano del Doppio Fondo",
        x: 420,
        y: 700,
        radius: 17,
        behavior: "pingpong-x",
        speed: 110,
        orbitRadius: 110,
        baseColor: "#575fcf",
        secondaryColor: "#3c40c6"
      }
    ]
  },

  // ==========================================
  // SCHEMA 11: GIRAVOLTA - GIRO SUL BORDO
  // In fondo al rettilineo (wrap) la biglia gira attorno alla testata della lastra (mezzo giro su un
  // asse trasversale) e torna indietro sulla faccia di sotto; un twist (mezzo giro sull'asse della
  // pista) la riporta sopra. Poi un braccio oscillante su un tratto senza sponda verso il vuoto.
  // ==========================================
  {
    id: 11,
    icon: "🔄", tag: "Giro sul bordo", tier: "sphere",
    name: "Giravolta",
    subtitle: "Gira attorno al bordo della lastra, torna indietro a testa in giu' e raddrizzati",
    theme: "sphere",
    trackWidth: 120,
    startPad: { x: 150, y: 150, radius: 65, z: 300 },
    finishPad: { x: 300, y: 1000, radius: 65, z: 300 },
    nodes: [],
    segments: [
      { x1: 150, y1: 150, x2: 700, y2: 150, width: 120, z1: 300, z2: 300 },
      { x1: 700, y1: 150, x2: 1000, y2: 150, width: 110, z1: 300, z2: 300, wrap: true },
      { x1: 1000, y1: 150, x2: 780, y2: 150, width: 110, z1: 242, z2: 242, side: 'under' },
      { x1: 780, y1: 150, x2: 780, y2: 400, width: 110, z1: 242, z2: 242, side: 'under' },
      { x1: 780, y1: 400, x2: 780, y2: 620, width: 110, z1: 242, z2: 300, type: 'twist' },
      { x1: 780, y1: 620, x2: 780, y2: 800, width: 110, z1: 300, z2: 300 },
      { x1: 780, y1: 800, x2: 300, y2: 800, width: 110, z1: 300, z2: 300, open: 'left' },
      { x1: 300, y1: 800, x2: 300, y2: 1000, width: 120, z1: 300, z2: 300 }
    ],
    checkpoints: [
      { id: 1, x: 400, y: 150, label: "1" },
      { id: 2, x: 780, y: 680, label: "2" },
      { id: 3, x: 300, y: 900, label: "3" }
    ],
    speedPads: [],
    enemies: [
      {
        id: "e11_1",
        name: "Ruota del Rettilineo",
        x: 600,
        y: 150,
        radius: 17,
        behavior: "circle",
        orbitRadius: 40,
        orbitSpeed: 1.6,
        baseColor: "#ff9f43",
        secondaryColor: "#c56c00"
      },
      {
        id: "e11_2",
        name: "Braccio Oscillante",
        x: 540,
        y: 800,
        radius: 17,
        behavior: "pendulum",
        pivot: { x: 540, y: 650 },
        orbitRadius: 150,
        orbitAngle: Math.PI / 2,
        swing: 0.6,
        orbitSpeed: 1.4,
        baseColor: "#ff4757",
        secondaryColor: "#b33939"
      }
    ]
  },

  // ==========================================
  // SCHEMA 12: CASCATA NEL VUOTO - SALTI SUI PIANI SOTTO
  // Travi senza sponde: per proseguire la biglia deve cadere di proposito sul piano inferiore,
  // prima in fondo a una trave cieca, poi oltre il fianco aperto di un rettilineo senza uscita.
  // ==========================================
  {
    id: 12,
    icon: "🕳️", tag: "Cadute", tier: "sphere",
    name: "Cascata nel Vuoto",
    subtitle: "Travi senza sponde: lasciati cadere sul piano di sotto, ma non nel vuoto",
    theme: "sphere-master",
    trackWidth: 120,
    startPad: { x: 150, y: 150, radius: 65, z: 360 },
    finishPad: { x: 350, y: 700, radius: 65, z: 150 },
    nodes: [],
    segments: [
      { x1: 150, y1: 150, x2: 650, y2: 150, width: 120, z1: 360, z2: 360 },
      { x1: 650, y1: 150, x2: 650, y2: 440, width: 100, z1: 360, z2: 360, open: true },
      { x1: 650, y1: 520, x2: 650, y2: 850, width: 130, z1: 240, z2: 240 },
      { x1: 650, y1: 850, x2: 1100, y2: 850, width: 110, z1: 240, z2: 240, open: 'right' },
      { x1: 1100, y1: 850, x2: 1100, y2: 300, width: 110, z1: 240, z2: 240, open: 'left' },
      { x1: 960, y1: 320, x2: 960, y2: 700, width: 180, z1: 150, z2: 150 },
      { x1: 960, y1: 700, x2: 350, y2: 700, width: 120, z1: 150, z2: 150 }
    ],
    checkpoints: [
      { id: 1, x: 540, y: 150, label: "1" },
      { id: 2, x: 650, y: 600, label: "2" },
      { id: 3, x: 1100, y: 700, label: "3" },
      { id: 4, x: 960, y: 450, label: "4" }
    ],
    speedPads: [],
    enemies: [
      {
        id: "e12_1",
        name: "Ronda Quadrata",
        x: 280,
        y: 125,
        radius: 17,
        behavior: "patrol",
        loop: true,
        points: [{ x: 280, y: 125 }, { x: 450, y: 125 }, { x: 450, y: 175 }, { x: 280, y: 175 }],
        speed: 110,
        baseColor: "#ffa502",
        secondaryColor: "#cc8400"
      },
      {
        id: "e12_2",
        name: "Otto sul Ciglio",
        x: 875,
        y: 850,
        radius: 17,
        behavior: "figure8",
        orbitRadius: 100,
        orbitSpeed: 1.2,
        baseColor: "#ff4757",
        secondaryColor: "#b33939"
      },
      {
        id: "e12_3",
        name: "Vortice del Fondo",
        x: 760,
        y: 700,
        radius: 17,
        behavior: "circle",
        orbitRadius: 45,
        orbitSpeed: 1.8,
        baseColor: "#575fcf",
        secondaryColor: "#3c40c6"
      }
    ]
  },

  // ==========================================
  // SCHEMA 13: GIRAVOLTA TOTALE - TUTTO INSIEME
  // Braccio oscillante, trave stretta senza sponde che finisce in un giro sul bordo, ritorno a testa
  // in giu', twist, ciglio aperto con biglia rotante, salto da una trave cieca e ronda finale.
  // ==========================================
  {
    id: 13,
    icon: "🌀", tag: "Finale", tier: "sphere",
    name: "Giravolta Totale",
    subtitle: "Giro sul bordo, twist, salto nel piano sotto e niente sponde: la prova finale",
    theme: "sphere-master",
    trackWidth: 110,
    startPad: { x: 150, y: 150, radius: 65, z: 360 },
    finishPad: { x: 450, y: 1300, radius: 65, z: 270 },
    nodes: [],
    segments: [
      { x1: 150, y1: 150, x2: 600, y2: 150, width: 110, z1: 360, z2: 360 },
      { x1: 600, y1: 150, x2: 1000, y2: 150, width: 100, z1: 360, z2: 360, open: true, wrap: true },
      { x1: 1000, y1: 150, x2: 800, y2: 150, width: 100, z1: 302, z2: 302, side: 'under' },
      { x1: 800, y1: 150, x2: 800, y2: 400, width: 100, z1: 302, z2: 302, side: 'under' },
      { x1: 800, y1: 400, x2: 800, y2: 600, width: 100, z1: 302, z2: 360, type: 'twist' },
      { x1: 800, y1: 600, x2: 800, y2: 800, width: 110, z1: 360, z2: 360 },
      { x1: 800, y1: 800, x2: 1150, y2: 800, width: 110, z1: 360, z2: 360, open: 'right' },
      { x1: 1150, y1: 800, x2: 1150, y2: 1000, width: 90, z1: 360, z2: 360, open: true },
      { x1: 1150, y1: 1010, x2: 1150, y2: 1300, width: 130, z1: 270, z2: 270 },
      { x1: 1150, y1: 1300, x2: 450, y2: 1300, width: 110, z1: 270, z2: 270, open: 'left' }
    ],
    checkpoints: [
      { id: 1, x: 540, y: 150, label: "1" },
      { id: 2, x: 800, y: 680, label: "2" },
      { id: 3, x: 1150, y: 1130, label: "3" }
    ],
    speedPads: [],
    enemies: [
      {
        id: "e13_1",
        name: "Pendolo d'Ingresso",
        x: 380,
        y: 150,
        radius: 17,
        behavior: "pendulum",
        pivot: { x: 380, y: 0 },
        orbitRadius: 150,
        orbitAngle: Math.PI / 2,
        swing: 0.5,
        orbitSpeed: 1.6,
        baseColor: "#ff4757",
        secondaryColor: "#b33939"
      },
      {
        id: "e13_2",
        name: "Ruota del Ciglio",
        x: 1000,
        y: 800,
        radius: 17,
        behavior: "circle",
        orbitRadius: 40,
        orbitSpeed: 2,
        baseColor: "#ff9f43",
        secondaryColor: "#c56c00"
      },
      {
        id: "e13_3",
        name: "Ronda Finale",
        x: 900,
        y: 1275,
        radius: 17,
        behavior: "patrol",
        loop: true,
        points: [{ x: 900, y: 1275 }, { x: 700, y: 1275 }, { x: 700, y: 1325 }, { x: 900, y: 1325 }],
        speed: 120,
        baseColor: "#575fcf",
        secondaryColor: "#3c40c6"
      }
    ]
  },

  // ==========================================
  // SCHEMA 14: LA CHIAVE - INTERRUTTORI E CANCELLI
  // Il rettilineo e' sbarrato: l'interruttore arancione sta in fondo a un ramo cieco laterale.
  // Dopo la curva l'interruttore viola apre il secondo cancello solo per 8 secondi: bisogna correre
  // schivando la ruota a meta' strada.
  // ==========================================
  {
    id: 14,
    icon: "🔑", tag: "Interruttori", tier: "sphere",
    name: "La Chiave",
    subtitle: "Cancelli sbarrati: trova l'interruttore nel ramo cieco, poi corri prima che si richiuda",
    theme: "sphere",
    trackWidth: 120,
    parTime: 26,
    startPad: { x: 150, y: 150, radius: 65 },
    finishPad: { x: 300, y: 1000, radius: 65 },
    nodes: [],
    segments: [
      { x1: 150, y1: 150, x2: 1100, y2: 150, width: 120 },
      { x1: 1100, y1: 150, x2: 1100, y2: 700, width: 120 },
      { x1: 1100, y1: 700, x2: 300, y2: 700, width: 120 },
      { x1: 300, y1: 700, x2: 300, y2: 1000, width: 120 },
      // Ramo cieco con l'interruttore A (fuori dal percorso)
      { x1: 600, y1: 150, x2: 600, y2: 430, width: 100, spur: true }
    ],
    switches: [
      { id: "A", x: 600, y: 390 },
      { id: "B", x: 1100, y: 330 }
    ],
    gates: [
      { id: "A", x: 880, y: 150 },
      { id: "B", x: 520, y: 700, duration: 8 }
    ],
    checkpoints: [
      { id: 1, x: 400, y: 150, label: "1" },
      { id: 2, x: 1100, y: 420, label: "2" },
      { id: 3, x: 300, y: 860, label: "3" }
    ],
    speedPads: [],
    enemies: [
      {
        id: "e14_1",
        name: "Ruota della Corsa",
        x: 800,
        y: 700,
        radius: 17,
        behavior: "circle",
        orbitRadius: 35,
        orbitSpeed: 1.8,
        baseColor: "#ff9f43",
        secondaryColor: "#c56c00"
      }
    ]
  },

  // ==========================================
  // SCHEMA 15: NASTRI E GHIACCIO
  // Un nastro a favore lancia la biglia verso la ruota; in discesa un nastro contrario la frena;
  // la lastra di ghiaccio finale non ha sponda verso sud: niente attrito, comandi deboli, si scivola nel vuoto.
  // ==========================================
  {
    id: 15,
    icon: "🏭", tag: "Nastri e ghiaccio", tier: "sphere",
    name: "Nastri e Ghiaccio",
    subtitle: "Nastri che spingono e frenano, poi una lastra di ghiaccio senza sponda: entra piano!",
    theme: "canyon",
    trackWidth: 120,
    parTime: 20,
    startPad: { x: 150, y: 150, radius: 65 },
    finishPad: { x: 250, y: 1050, radius: 65 },
    nodes: [],
    segments: [
      { x1: 150, y1: 150, x2: 1150, y2: 150, width: 120 },
      { x1: 1150, y1: 150, x2: 1150, y2: 800, width: 120 },
      { x1: 1150, y1: 800, x2: 250, y2: 800, width: 120, open: 'left' }, // lato sud senza sponda
      { x1: 250, y1: 800, x2: 250, y2: 1050, width: 120 }
    ],
    conveyors: [
      { x1: 300, y1: 150, x2: 700, y2: 150, push: 300 },   // a favore
      { x1: 1150, y1: 640, x2: 1150, y2: 290, push: 300 }  // contro: spinge in su mentre si scende
    ],
    ice: [
      { x1: 1000, y1: 800, x2: 400, y2: 800 }
    ],
    checkpoints: [
      { id: 1, x: 820, y: 150, label: "1" },
      { id: 2, x: 1150, y: 700, label: "2" }
    ],
    speedPads: [],
    enemies: [
      {
        id: "e15_1",
        name: "Ruota del Nastro",
        x: 960,
        y: 150,
        radius: 17,
        behavior: "circle",
        orbitRadius: 35,
        orbitSpeed: 1.8,
        baseColor: "#ff9f43",
        secondaryColor: "#c56c00"
      }
    ]
  },

  // ==========================================
  // SCHEMA 16: PORTALI
  // Tre isole collegate da portali a senso unico (entrata blu, uscita arancio). Il ramo cieco ha un
  // portale che riporta alla partenza; sulla seconda isola un portale-trappola in mezzo alla pista
  // rimanda all'inizio dell'isola: passagli di fianco schivando la sentinella.
  // ==========================================
  {
    id: 16,
    icon: "✨", tag: "Portali", tier: "sphere",
    name: "Portali",
    subtitle: "Isole collegate da portali: scegli quello giusto ed evita il portale-trappola",
    theme: "space",
    trackWidth: 120,
    parTime: 18,
    startPad: { x: 150, y: 150, radius: 65 },
    finishPad: { x: 900, y: 1000, radius: 65 },
    nodes: [],
    segments: [
      // Isola 1
      { x1: 150, y1: 150, x2: 700, y2: 150, width: 120 },
      { x1: 700, y1: 150, x2: 700, y2: 480, width: 120 },
      { x1: 420, y1: 150, x2: 420, y2: 450, width: 100, spur: true }, // ramo cieco col portale sbagliato
      // Isola 2
      { x1: 1000, y1: 150, x2: 1300, y2: 150, width: 120 },
      { x1: 1300, y1: 150, x2: 1300, y2: 750, width: 150 },
      { x1: 1300, y1: 750, x2: 950, y2: 750, width: 120 },
      // Isola 3
      { x1: 150, y1: 1000, x2: 900, y2: 1000, width: 120 }
    ],
    portals: [
      { from: { x: 700, y: 440 }, to: { x: 1050, y: 150 }, dirX: 1, dirY: 0 },
      { from: { x: 420, y: 410 }, to: { x: 210, y: 150 }, dirX: 1, dirY: 0 },  // ritorno alla partenza
      { from: { x: 1300, y: 450 }, to: { x: 1050, y: 150 }, dirX: 1, dirY: 0 }, // trappola
      { from: { x: 990, y: 750 }, to: { x: 210, y: 1000 }, dirX: 1, dirY: 0 }
    ],
    checkpoints: [
      { id: 1, x: 1130, y: 150, label: "1" },
      { id: 2, x: 1300, y: 610, label: "2" },
      { id: 3, x: 300, y: 1000, label: "3" }
    ],
    speedPads: [],
    enemies: [
      {
        id: "e16_1",
        name: "Guardia del Portale",
        x: 1300,
        y: 320,
        radius: 17,
        behavior: "pingpong-x",
        speed: 80,
        orbitRadius: 30,
        baseColor: "#a55eea",
        secondaryColor: "#6c2eb9"
      },
      {
        id: "e16_2",
        name: "Sentinella dell'Ultima Isola",
        x: 600,
        y: 1000,
        radius: 17,
        behavior: "pingpong-y",
        speed: 110,
        orbitRadius: 40,
        baseColor: "#a55eea",
        secondaryColor: "#6c2eb9"
      }
    ]
  },

  // ==========================================
  // SCHEMA 17: OFFICINA DEI TRUCCHI
  // Tutti i trucchi insieme: nastro contrario sotto una ruota, discesa ghiacciata con il fianco esterno
  // aperto, nastro a favore che lancia contro una sentinella, portale verso l'ultima isola con il
  // ghiaccio e il fianco nord senza sponda.
  // ==========================================
  {
    id: 17,
    icon: "🛠️", tag: "Tutti i trucchi", tier: "sphere",
    name: "Officina dei Trucchi",
    subtitle: "Nastri, ghiaccio senza sponde e un portale: tutti i trucchi in un solo schema",
    theme: "sphere",
    trackWidth: 120,
    parTime: 24,
    startPad: { x: 150, y: 150, radius: 65 },
    finishPad: { x: 1000, y: 900, radius: 65 },
    nodes: [],
    segments: [
      { x1: 150, y1: 150, x2: 1100, y2: 150, width: 120 },
      { x1: 1100, y1: 150, x2: 1100, y2: 650, width: 120, open: 'left' }, // fianco est senza sponda
      { x1: 1100, y1: 650, x2: 350, y2: 650, width: 120 },
      // Ultima isola, raggiunta col portale
      { x1: 150, y1: 900, x2: 1000, y2: 900, width: 120, open: 'left' }  // fianco nord senza sponda
    ],
    conveyors: [
      { x1: 950, y1: 150, x2: 350, y2: 150, push: 260 },  // contro
      { x1: 950, y1: 650, x2: 500, y2: 650, push: 320 }   // a favore
    ],
    ice: [
      { x1: 1100, y1: 270, x2: 1100, y2: 530 },
      { x1: 380, y1: 900, x2: 780, y2: 900 }
    ],
    portals: [
      { from: { x: 390, y: 650 }, to: { x: 200, y: 900 }, dirX: 1, dirY: 0 }
    ],
    checkpoints: [
      { id: 1, x: 1000, y: 150, label: "1" },
      { id: 2, x: 1000, y: 650, label: "2" },
      { id: 3, x: 270, y: 900, label: "3" }
    ],
    speedPads: [],
    enemies: [
      {
        id: "e17_1",
        name: "Ruota del Nastro Contrario",
        x: 650,
        y: 150,
        radius: 17,
        behavior: "circle",
        orbitRadius: 35,
        orbitSpeed: 1.6,
        baseColor: "#ff4757",
        secondaryColor: "#b33939"
      },
      {
        id: "e17_2",
        name: "Sentinella della Corsa",
        x: 700,
        y: 650,
        radius: 17,
        behavior: "pingpong-y",
        speed: 90,
        orbitRadius: 40,
        baseColor: "#ff4757",
        secondaryColor: "#b33939"
      }
    ]
  },

  // ==========================================
  // SCHEMA 18: PALUDE
  // Il fango rallenta la biglia proprio dove passa la sentinella; nella piazza larga tre funghi
  // respingenti a zig-zag; in fondo un fungo vicino alla sponda nord lascia passare solo lungo il vuoto.
  // ==========================================
  {
    id: 18,
    icon: "🍄", tag: "Fango e funghi", tier: "sphere",
    name: "Palude",
    subtitle: "Il fango ti rallenta, i funghi ti respingono: passa tra il fungo e il vuoto",
    theme: "grass",
    trackWidth: 120,
    parTime: 30,
    startPad: { x: 150, y: 150, radius: 65 },
    finishPad: { x: 250, y: 1000, radius: 65 },
    nodes: [],
    segments: [
      { x1: 150, y1: 150, x2: 1150, y2: 150, width: 120 },
      { x1: 1150, y1: 150, x2: 1150, y2: 700, width: 200 },
      { x1: 1150, y1: 700, x2: 250, y2: 700, width: 120, open: 'left' }, // lato sud senza sponda
      { x1: 250, y1: 700, x2: 250, y2: 1000, width: 120 }
    ],
    mud: [
      { x1: 350, y1: 150, x2: 750, y2: 150 },
      { x1: 950, y1: 700, x2: 450, y2: 700 }
    ],
    bumpers: [
      { x: 1110, y: 320 }, { x: 1190, y: 440 }, { x: 1110, y: 560 }, // zig-zag nella piazza
      { x: 700, y: 655 }                                            // contro la sponda nord
    ],
    checkpoints: [
      { id: 1, x: 950, y: 150, label: "1" },
      { id: 2, x: 1150, y: 640, label: "2" }
    ],
    speedPads: [],
    enemies: [
      {
        id: "e18_1",
        name: "Rana della Palude",
        x: 550,
        y: 150,
        radius: 17,
        behavior: "pingpong-y",
        speed: 70,
        orbitRadius: 28,
        baseColor: "#2ed573",
        secondaryColor: "#1e8449"
      }
    ]
  },

  // ==========================================
  // SCHEMA 19: CALAMITE
  // Calamite piantate sul bordo senza sponda tirano la biglia verso il vuoto: passa veloce o tieniti
  // dalla parte opposta. A meta' una calamita trascina verso la ruota che le gira attorno.
  // ==========================================
  {
    id: 19,
    icon: "🧲", tag: "Calamite", tier: "sphere",
    name: "Calamite",
    subtitle: "Le calamite ti tirano verso il vuoto: stai sul lato opposto o passa veloce",
    theme: "volcano",
    trackWidth: 120,
    parTime: 20,
    startPad: { x: 150, y: 150, radius: 65 },
    finishPad: { x: 250, y: 1050, radius: 65 },
    nodes: [],
    segments: [
      { x1: 150, y1: 150, x2: 1150, y2: 150, width: 120, open: 'right' }, // lato sud senza sponda
      { x1: 1150, y1: 150, x2: 1150, y2: 800, width: 120 },
      { x1: 1150, y1: 800, x2: 250, y2: 800, width: 120, open: 'left' },  // lato sud senza sponda
      { x1: 250, y1: 800, x2: 250, y2: 1050, width: 120 }
    ],
    magnets: [
      { x: 450, y: 205, range: 150, pull: 650 },
      { x: 850, y: 205, range: 150, pull: 650 },
      { x: 1150, y: 480, range: 140, pull: 500 }, // trascina verso la ruota
      { x: 800, y: 855, range: 150, pull: 650 },
      { x: 450, y: 855, range: 150, pull: 650 }
    ],
    checkpoints: [
      { id: 1, x: 1150, y: 260, label: "1" },
      { id: 2, x: 1150, y: 700, label: "2" }
    ],
    speedPads: [],
    enemies: [
      {
        id: "e19_1",
        name: "Ruota Magnetica",
        x: 1150,
        y: 480,
        radius: 17,
        behavior: "circle",
        orbitRadius: 40,
        orbitSpeed: 2,
        baseColor: "#e84118",
        secondaryColor: "#8c2a10"
      },
      {
        id: "e19_2",
        name: "Sentinella del Bordo",
        x: 625,
        y: 800,
        radius: 17,
        behavior: "pingpong-x",
        speed: 80,
        orbitRadius: 60,
        baseColor: "#e84118",
        secondaryColor: "#8c2a10"
      }
    ]
  },

  // ==========================================
  // SCHEMA 20: GRAN FINALE
  // Fango e nastro a favore sul rettilineo, zig-zag di funghi, calamita sul bordo aperto seguita da
  // una lastra di ghiaccio, portale verso l'ultima isola con la sentinella prima del traguardo.
  // ==========================================
  {
    id: 20,
    icon: "🏆", tag: "Gran finale", tier: "sphere",
    name: "Gran Finale",
    subtitle: "Fango, nastri, funghi, calamita, ghiaccio e portale: l'ultima prova",
    theme: "sphere-master",
    trackWidth: 120,
    parTime: 28,
    startPad: { x: 150, y: 150, radius: 65 },
    finishPad: { x: 1000, y: 1050, radius: 65 },
    nodes: [],
    segments: [
      { x1: 150, y1: 150, x2: 1150, y2: 150, width: 120 },
      { x1: 1150, y1: 150, x2: 1150, y2: 750, width: 200 },
      { x1: 1150, y1: 750, x2: 400, y2: 750, width: 120, open: 'left' }, // lato sud senza sponda
      // Ultima isola, raggiunta col portale
      { x1: 150, y1: 1050, x2: 1000, y2: 1050, width: 120 }
    ],
    mud: [
      { x1: 300, y1: 150, x2: 600, y2: 150 }
    ],
    conveyors: [
      { x1: 700, y1: 150, x2: 980, y2: 150, push: 300 }
    ],
    bumpers: [
      { x: 1110, y: 330 }, { x: 1190, y: 450 }, { x: 1110, y: 570 }
    ],
    magnets: [
      { x: 850, y: 805, range: 150, pull: 600 }
    ],
    ice: [
      { x1: 650, y1: 750, x2: 480, y2: 750 }
    ],
    portals: [
      { from: { x: 440, y: 750 }, to: { x: 200, y: 1050 }, dirX: 1, dirY: 0 }
    ],
    checkpoints: [
      { id: 1, x: 650, y: 150, label: "1" },
      { id: 2, x: 1150, y: 680, label: "2" },
      { id: 3, x: 300, y: 1050, label: "3" }
    ],
    speedPads: [],
    enemies: [
      {
        id: "e20_1",
        name: "Guardia del Fungo",
        x: 1150,
        y: 390,
        radius: 17,
        behavior: "pingpong-x",
        speed: 60,
        orbitRadius: 30,
        baseColor: "#ffd32a",
        secondaryColor: "#b8860b"
      },
      {
        id: "e20_2",
        name: "Sentinella Finale",
        x: 650,
        y: 1050,
        radius: 17,
        behavior: "pingpong-y",
        speed: 110,
        orbitRadius: 40,
        baseColor: "#ffd32a",
        secondaryColor: "#b8860b"
      }
    ]
  },

  // ==========================================
  // SCHEMA 21: FLIPPER
  // Piazza larga in discesa verso sud piena di funghi respingenti, col fianco est senza sponda:
  // un rimbalzo sbagliato ti spara nel vuoto. Poi un nastro lancia verso la sentinella.
  // ==========================================
  {
    id: 21,
    icon: "🎯", tag: "Flipper", tier: "sphere",
    name: "Flipper",
    subtitle: "Cinque funghi in una piazza col fianco aperto: rimbalza dalla parte giusta",
    theme: "space",
    trackWidth: 120,
    parTime: 20,
    startPad: { x: 150, y: 150, radius: 65 },
    finishPad: { x: 250, y: 1050, radius: 65 },
    nodes: [],
    segments: [
      { x1: 150, y1: 150, x2: 900, y2: 150, width: 120 },
      { x1: 900, y1: 150, x2: 900, y2: 800, width: 260, open: 'left' }, // fianco est senza sponda
      { x1: 900, y1: 800, x2: 250, y2: 800, width: 120 },
      { x1: 250, y1: 800, x2: 250, y2: 1050, width: 120 }
    ],
    bumpers: [
      { x: 840, y: 300 }, { x: 960, y: 390 }, { x: 840, y: 480 }, { x: 960, y: 570 }, { x: 860, y: 660 }
    ],
    conveyors: [
      { x1: 650, y1: 800, x2: 420, y2: 800, push: 280 }
    ],
    checkpoints: [
      { id: 1, x: 650, y: 150, label: "1" },
      { id: 2, x: 900, y: 750, label: "2" }
    ],
    speedPads: [],
    enemies: [
      {
        id: "e21_1",
        name: "Pallina del Flipper",
        x: 350,
        y: 800,
        radius: 17,
        behavior: "pingpong-y",
        speed: 110,
        orbitRadius: 40,
        baseColor: "#ff4dc4",
        secondaryColor: "#a0207a"
      }
    ]
  },

  // ==========================================
  // SCHEMA 22: NASTRI INCROCIATI
  // Serpentina di tre rettilinei: nastro a favore, poi uno contro con la ruota in mezzo, poi un nastro
  // che lancia dritto nel fango prima del traguardo.
  // ==========================================
  {
    id: 22,
    icon: "🔀", tag: "Serpentina", tier: "sphere",
    name: "Nastri Incrociati",
    subtitle: "Nastri che spingono avanti e indietro lungo la serpentina, poi il fango ti ferma",
    theme: "canyon",
    trackWidth: 120,
    parTime: 30,
    startPad: { x: 150, y: 150, radius: 65 },
    finishPad: { x: 1150, y: 900, radius: 65 },
    nodes: [],
    segments: [
      { x1: 150, y1: 150, x2: 1150, y2: 150, width: 120 },
      { x1: 1150, y1: 150, x2: 1150, y2: 400, width: 120 },
      { x1: 1150, y1: 400, x2: 150, y2: 400, width: 120 },
      { x1: 150, y1: 400, x2: 150, y2: 650, width: 120 },
      { x1: 150, y1: 650, x2: 1150, y2: 650, width: 120 },
      { x1: 1150, y1: 650, x2: 1150, y2: 900, width: 120 }
    ],
    conveyors: [
      { x1: 300, y1: 150, x2: 900, y2: 150, push: 280 },  // a favore
      { x1: 300, y1: 400, x2: 1000, y2: 400, push: 260 }, // contro: si va verso ovest
      { x1: 300, y1: 650, x2: 700, y2: 650, push: 300 }   // a favore, dritto nel fango
    ],
    mud: [
      { x1: 800, y1: 650, x2: 1000, y2: 650 }
    ],
    checkpoints: [
      { id: 1, x: 1150, y: 280, label: "1" },
      { id: 2, x: 150, y: 530, label: "2" },
      { id: 3, x: 1150, y: 780, label: "3" }
    ],
    speedPads: [],
    enemies: [
      {
        id: "e22_1",
        name: "Ruota Controcorrente",
        x: 650,
        y: 400,
        radius: 17,
        behavior: "circle",
        orbitRadius: 35,
        orbitSpeed: 1.7,
        baseColor: "#ff9f43",
        secondaryColor: "#c56c00"
      },
      {
        id: "e22_2",
        name: "Guardiano del Fango",
        x: 900,
        y: 650,
        radius: 17,
        behavior: "pingpong-y",
        speed: 70,
        orbitRadius: 40,
        baseColor: "#ff9f43",
        secondaryColor: "#c56c00"
      }
    ]
  },

  // ==========================================
  // SCHEMA 23: PISTA GELATA
  // Lastre di ghiaccio lungo bordi senza sponda e calamite che tirano verso il vuoto: sul ghiaccio i
  // comandi spingono poco, quindi entra gia' sul lato giusto.
  // ==========================================
  {
    id: 23,
    icon: "🧊", tag: "Ghiaccio e calamite", tier: "sphere",
    name: "Pista Gelata",
    subtitle: "Ghiaccio e calamite sul bordo aperto: entra sul lato giusto, sul ghiaccio non correggi",
    theme: "ice",
    trackWidth: 140,
    parTime: 24,
    startPad: { x: 150, y: 150, radius: 65 },
    finishPad: { x: 250, y: 1000, radius: 65 },
    nodes: [],
    segments: [
      { x1: 150, y1: 150, x2: 1150, y2: 150, width: 140, open: 'right' }, // lato sud senza sponda
      { x1: 1150, y1: 150, x2: 1150, y2: 700, width: 120 },
      { x1: 1150, y1: 700, x2: 250, y2: 700, width: 120, open: 'left' },  // lato sud senza sponda
      { x1: 250, y1: 700, x2: 250, y2: 1000, width: 120 }
    ],
    ice: [
      { x1: 300, y1: 150, x2: 1000, y2: 150 },
      { x1: 1150, y1: 300, x2: 1150, y2: 600 },
      { x1: 650, y1: 700, x2: 350, y2: 700 }
    ],
    magnets: [
      { x: 650, y: 212, range: 130, pull: 350 },
      { x: 850, y: 755, range: 140, pull: 500 }
    ],
    checkpoints: [
      { id: 1, x: 1150, y: 240, label: "1" },
      { id: 2, x: 1150, y: 650, label: "2" }
    ],
    speedPads: [],
    enemies: [
      {
        id: "e23_1",
        name: "Pinguino di Guardia",
        x: 1150,
        y: 450,
        radius: 17,
        behavior: "pingpong-x",
        speed: 80,
        orbitRadius: 35,
        baseColor: "#74b9ff",
        secondaryColor: "#0984e3"
      }
    ]
  },

  // ==========================================
  // SCHEMA 24: FUNGO E CHIAVE
  // L'interruttore arancione e' in fondo a un ramo cieco infangato; dopo lo slalom tra i funghi
  // l'interruttore viola apre l'ultimo cancello solo per 9 secondi.
  // ==========================================
  {
    id: 24,
    icon: "🗝️", tag: "Chiave e funghi", tier: "sphere",
    name: "Fungo e Chiave",
    subtitle: "Interruttore in fondo al fango, slalom tra i funghi e un cancello che si richiude",
    theme: "sphere",
    trackWidth: 120,
    parTime: 32,
    startPad: { x: 150, y: 150, radius: 65 },
    finishPad: { x: 300, y: 1000, radius: 65 },
    nodes: [],
    segments: [
      { x1: 150, y1: 150, x2: 1100, y2: 150, width: 120 },
      { x1: 1100, y1: 150, x2: 1100, y2: 700, width: 200 },
      { x1: 1100, y1: 700, x2: 300, y2: 700, width: 120 },
      { x1: 300, y1: 700, x2: 300, y2: 1000, width: 120 },
      // Ramo cieco infangato con l'interruttore A (fuori dal percorso)
      { x1: 600, y1: 150, x2: 600, y2: 450, width: 100, spur: true }
    ],
    mud: [
      { x1: 600, y1: 240, x2: 600, y2: 370 }
    ],
    switches: [
      { id: "A", x: 600, y: 410 },
      { id: "B", x: 1100, y: 250 }
    ],
    gates: [
      { id: "A", x: 880, y: 150 },
      { id: "B", x: 520, y: 700, duration: 12 }
    ],
    bumpers: [
      { x: 1060, y: 340 }, { x: 1140, y: 460 }, { x: 1060, y: 580 }
    ],
    checkpoints: [
      { id: 1, x: 400, y: 150, label: "1" },
      { id: 2, x: 1100, y: 650, label: "2" },
      { id: 3, x: 300, y: 860, label: "3" }
    ],
    speedPads: [],
    enemies: [
      {
        id: "e24_1",
        name: "Ruota del Cancello",
        x: 750,
        y: 700,
        radius: 17,
        behavior: "pingpong-y",
        speed: 90,
        orbitRadius: 40,
        baseColor: "#a55eea",
        secondaryColor: "#6c2eb9"
      }
    ]
  },

  // ==========================================
  // SCHEMA 25: LABIRINTO DEI PORTALI
  // Quattro isole; in fondo alle prime tre ci sono due portali affiancati, uno porta avanti e uno
  // indietro. La minimappa mostra dove portano: guardala prima di entrare.
  // ==========================================
  {
    id: 25,
    icon: "🌀", tag: "Labirinto", tier: "sphere",
    name: "Labirinto dei Portali",
    subtitle: "Due portali in fondo a ogni isola: uno avanti, uno indietro. Guarda la minimappa!",
    theme: "space",
    trackWidth: 160,
    parTime: 22,
    startPad: { x: 150, y: 150, radius: 65 },
    finishPad: { x: 1000, y: 800, radius: 65 },
    nodes: [],
    segments: [
      { x1: 150, y1: 150, x2: 650, y2: 150, width: 160 },  // isola A
      { x1: 900, y1: 150, x2: 1300, y2: 150, width: 160 }, // isola B
      { x1: 1300, y1: 480, x2: 800, y2: 480, width: 160 }, // isola C (verso ovest)
      { x1: 150, y1: 800, x2: 1000, y2: 800, width: 120 }  // isola D
    ],
    portals: [
      { from: { x: 600, y: 110 }, to: { x: 960, y: 150 }, dirX: 1, dirY: 0 },   // A -> B
      { from: { x: 600, y: 190 }, to: { x: 220, y: 150 }, dirX: 1, dirY: 0 },   // A -> A
      { from: { x: 1250, y: 110 }, to: { x: 960, y: 150 }, dirX: 1, dirY: 0 },  // B -> B
      { from: { x: 1250, y: 190 }, to: { x: 1240, y: 480 }, dirX: -1, dirY: 0 }, // B -> C
      { from: { x: 850, y: 440 }, to: { x: 210, y: 800 }, dirX: 1, dirY: 0 },   // C -> D
      { from: { x: 850, y: 520 }, to: { x: 220, y: 150 }, dirX: 1, dirY: 0 }    // C -> A
    ],
    bumpers: [
      { x: 500, y: 770 }, { x: 700, y: 830 }
    ],
    checkpoints: [
      { id: 1, x: 1060, y: 150, label: "1" },
      { id: 2, x: 1150, y: 480, label: "2" },
      { id: 3, x: 330, y: 800, label: "3" }
    ],
    speedPads: [],
    enemies: [
      {
        id: "e25_1",
        name: "Custode dei Portali",
        x: 1000,
        y: 480,
        radius: 17,
        behavior: "pingpong-y",
        speed: 90,
        orbitRadius: 45,
        baseColor: "#00a8ff",
        secondaryColor: "#0a5c8c"
      }
    ]
  },

  // ==========================================
  // SCHEMA 26: SPIRALE DOPPIA - GIRI COMPLETI ATTORNO ALLA PISTA
  // Prima una spirale di 360° (si torna sopra), poi una di 540° che lascia la biglia a testa in giu';
  // il rientro sotto la pista finisce in un mezzo giro che la raddrizza.
  // ==========================================
  {
    id: 26,
    icon: "🌪️", tag: "Spirale 360°", tier: "sphere",
    name: "Spirale Doppia",
    subtitle: "Un giro completo, poi un giro e mezzo: esci a testa in giu' e raddrizzati",
    theme: "sphere-master",
    trackWidth: 110,
    parTime: 24,
    startPad: { x: 150, y: 150, radius: 65, z: 300 },
    finishPad: { x: 150, y: 1050, radius: 65, z: 300 },
    nodes: [],
    segments: [
      { x1: 150, y1: 150, x2: 450, y2: 150, width: 110, z1: 300, z2: 300 },
      { x1: 450, y1: 150, x2: 950, y2: 150, width: 110, z1: 300, z2: 300, type: 'twist', turns: 2 },
      { x1: 950, y1: 150, x2: 1150, y2: 150, width: 110, z1: 300, z2: 300 },
      { x1: 1150, y1: 150, x2: 1150, y2: 450, width: 110, z1: 300, z2: 300 },
      { x1: 1150, y1: 450, x2: 1150, y2: 900, width: 110, z1: 300, z2: 242, type: 'twist', turns: 3 },
      { x1: 1150, y1: 900, x2: 1150, y2: 1050, width: 110, z1: 242, z2: 242, side: 'under' },
      { x1: 1150, y1: 1050, x2: 650, y2: 1050, width: 110, z1: 242, z2: 242, side: 'under' },
      { x1: 650, y1: 1050, x2: 350, y2: 1050, width: 110, z1: 242, z2: 300, type: 'twist' },
      { x1: 350, y1: 1050, x2: 150, y2: 1050, width: 110, z1: 300, z2: 300 }
    ],
    checkpoints: [
      { id: 1, x: 1040, y: 150, label: "1" },
      { id: 2, x: 1150, y: 260, label: "2" },
      { id: 3, x: 280, y: 1050, label: "3" }
    ],
    speedPads: [],
    enemies: [
      {
        id: "e26_1",
        name: "Pendolo della Spirale",
        x: 320,
        y: 150,
        radius: 17,
        behavior: "pendulum",
        pivot: { x: 320, y: 0 },
        orbitRadius: 150,
        orbitAngle: Math.PI / 2,
        swing: 0.45,
        orbitSpeed: 1.5,
        baseColor: "#ff4757",
        secondaryColor: "#b33939"
      },
      {
        id: "e26_2",
        name: "Ruota della Torre",
        x: 1150,
        y: 370,
        radius: 17,
        behavior: "circle",
        orbitRadius: 30,
        orbitSpeed: 1.8,
        baseColor: "#ff9f43",
        secondaryColor: "#c56c00"
      }
    ]
  },

  // ==========================================
  // SCHEMA 27: BLOCCHI GIREVOLI - FERMATI, GIRA DI 90° E RIPARTI
  // Quattro dischi con la sponda tutto attorno e una sola apertura. Arriva piano al centro, lascia
  // i tasti, spingi di lato: il blocco (e la vista) gira di 90°. Avanti per ripartire. Sbagli verso
  // e l'apertura da' sul vuoto.
  // ==========================================
  {
    id: 27,
    icon: "🔃", tag: "Blocchi girevoli", tier: "sphere",
    name: "Blocchi Girevoli",
    subtitle: "Fermati al centro, gira il blocco di 90° verso la pista e riparti",
    theme: "sphere",
    trackWidth: 90,
    parTime: 28,
    startPad: { x: 150, y: 150, radius: 65 },
    finishPad: { x: 1450, y: 700, radius: 65 },
    nodes: [],
    segments: [
      { x1: 150, y1: 150, x2: 530, y2: 150, width: 90 },
      { x1: 600, y1: 220, x2: 600, y2: 530, width: 90 },
      { x1: 670, y1: 600, x2: 1030, y2: 600, width: 90 },
      { x1: 1100, y1: 530, x2: 1100, y2: 220, width: 90 },
      { x1: 1170, y1: 150, x2: 1450, y2: 150, width: 90 },
      { x1: 1450, y1: 150, x2: 1450, y2: 700, width: 110 }
    ],
    pivots: [
      { x: 600, y: 150, open: 'W', z: 0 },
      { x: 600, y: 600, open: 'N', z: 0 },
      { x: 1100, y: 600, open: 'W', z: 0 },
      { x: 1100, y: 150, open: 'S', z: 0 }
    ],
    checkpoints: [
      { id: 1, x: 600, y: 380, label: "1" },
      { id: 2, x: 760, y: 600, label: "2" },
      { id: 3, x: 1100, y: 380, label: "3" },
      { id: 4, x: 1300, y: 150, label: "4" }
    ],
    speedPads: [],
    enemies: [
      {
        id: "e27_1",
        name: "Ruota d'Ingresso",
        x: 340,
        y: 132,
        radius: 17,
        behavior: "circle",
        orbitRadius: 10,
        orbitSpeed: 1.6,
        baseColor: "#ff9f43",
        secondaryColor: "#c56c00"
      },
      {
        id: "e27_2",
        name: "Ruota del Ponte",
        x: 900,
        y: 600,
        radius: 17,
        behavior: "circle",
        orbitRadius: 24,
        orbitSpeed: 1.3,
        baseColor: "#ff4757",
        secondaryColor: "#b33939"
      },
      {
        id: "e27_3",
        name: "Ronda della Discesa",
        x: 1428,
        y: 450,
        radius: 17,
        behavior: "pingpong-y",
        speed: 90,
        orbitRadius: 90,
        baseColor: "#575fcf",
        secondaryColor: "#3c40c6"
      }
    ]
  },

  // ==========================================
  // SCHEMA 28: SCALE DI ESCHER - GRADINI SENZA SPONDE E GIRO SUL BORDO
  // Una scala stretta senza sponde scende verso la testata; giro sul bordo, ritorno a testa in giu',
  // twist che raddrizza e una seconda scala aperta fino al traguardo.
  // ==========================================
  {
    id: 28,
    icon: "🪜", tag: "Scale aperte", tier: "sphere",
    name: "Scale di Escher",
    subtitle: "Scale senza sponde, giro sul bordo e ancora scale: non cadere dai gradini",
    theme: "sphere-master",
    trackWidth: 110,
    parTime: 18,
    startPad: { x: 150, y: 150, radius: 65, z: 420 },
    finishPad: { x: 150, y: 1050, radius: 65, z: 260 },
    nodes: [],
    segments: [
      { x1: 150, y1: 150, x2: 400, y2: 150, width: 110, z1: 420, z2: 420 },
      { x1: 400, y1: 150, x2: 750, y2: 150, width: 80, z1: 420, z2: 340, type: 'stairs', steps: 9, open: true },
      { x1: 750, y1: 150, x2: 1000, y2: 150, width: 100, z1: 340, z2: 340, wrap: true },
      { x1: 1000, y1: 150, x2: 800, y2: 150, width: 100, z1: 282, z2: 282, side: 'under' },
      { x1: 800, y1: 150, x2: 800, y2: 450, width: 100, z1: 282, z2: 282, side: 'under' },
      { x1: 800, y1: 450, x2: 800, y2: 700, width: 100, z1: 282, z2: 340, type: 'twist' },
      { x1: 800, y1: 700, x2: 800, y2: 850, width: 110, z1: 340, z2: 340 },
      { x1: 800, y1: 850, x2: 650, y2: 850, width: 110, z1: 340, z2: 340 },
      { x1: 650, y1: 850, x2: 350, y2: 850, width: 80, z1: 340, z2: 260, type: 'stairs', steps: 9, open: true },
      { x1: 350, y1: 850, x2: 150, y2: 850, width: 110, z1: 260, z2: 260 },
      { x1: 150, y1: 850, x2: 150, y2: 1050, width: 110, z1: 260, z2: 260 }
    ],
    checkpoints: [
      { id: 1, x: 800, y: 760, label: "1" },
      { id: 2, x: 250, y: 850, label: "2" }
    ],
    speedPads: [],
    enemies: [
      {
        id: "e28_1",
        name: "Ruota della Scala",
        x: 300,
        y: 128,
        radius: 17,
        behavior: "circle",
        orbitRadius: 14,
        orbitSpeed: 1.7,
        baseColor: "#ff9f43",
        secondaryColor: "#c56c00"
      },
      {
        id: "e28_2",
        name: "Guardiano del Pianerottolo",
        x: 725,
        y: 850,
        radius: 17,
        behavior: "pingpong-y",
        speed: 80,
        orbitRadius: 30,
        baseColor: "#ff4757",
        secondaryColor: "#b33939"
      }
    ]
  },

  // ==========================================
  // SCHEMA 29: FILO DEL RASOIO - LA PISTA SI STRINGE
  // La trave si restringe fino a un filo senza sponde, poi si riallarga; un imbuto con le sponde
  // porta a una spirale di 360° stretta e a un ciglio aperto prima del traguardo.
  // ==========================================
  {
    id: 29,
    icon: "🪢", tag: "Pista stretta", tier: "sphere",
    name: "Filo del Rasoio",
    subtitle: "La trave si stringe fino a un filo: piano e dritto, sotto c'e' il vuoto",
    theme: "space",
    trackWidth: 110,
    parTime: 32,
    startPad: { x: 150, y: 150, radius: 65, z: 300 },
    finishPad: { x: 300, y: 1150, radius: 65, z: 300 },
    nodes: [],
    segments: [
      { x1: 150, y1: 150, x2: 400, y2: 150, width: 120, z1: 300, z2: 300 },
      { x1: 400, y1: 150, x2: 650, y2: 150, width: 120, width2: 50, z1: 300, z2: 300, open: true },
      { x1: 650, y1: 150, x2: 950, y2: 150, width: 50, z1: 300, z2: 300, open: true },
      { x1: 950, y1: 150, x2: 1100, y2: 150, width: 50, width2: 110, z1: 300, z2: 300, open: true },
      { x1: 1100, y1: 150, x2: 1300, y2: 150, width: 110, z1: 300, z2: 300 },
      { x1: 1300, y1: 150, x2: 1300, y2: 450, width: 110, z1: 300, z2: 300 },
      { x1: 1300, y1: 450, x2: 1300, y2: 700, width: 110, width2: 60, z1: 300, z2: 300 },
      { x1: 1300, y1: 700, x2: 1300, y2: 1000, width: 60, z1: 300, z2: 300, type: 'twist', turns: 2 },
      { x1: 1300, y1: 1000, x2: 1300, y2: 1150, width: 60, z1: 300, z2: 300 },
      { x1: 1300, y1: 1150, x2: 650, y2: 1150, width: 60, z1: 300, z2: 300, open: 'left' },
      { x1: 650, y1: 1150, x2: 300, y2: 1150, width: 60, width2: 120, z1: 300, z2: 300 }
    ],
    checkpoints: [
      { id: 1, x: 1200, y: 150, label: "1" },
      { id: 2, x: 1300, y: 1090, label: "2" },
      { id: 3, x: 480, y: 1150, label: "3" }
    ],
    speedPads: [],
    enemies: [
      {
        id: "e29_1",
        name: "Pendolo dell'Imbuto",
        x: 1300,
        y: 300,
        radius: 17,
        behavior: "pendulum",
        pivot: { x: 1450, y: 300 },
        orbitRadius: 150,
        orbitAngle: Math.PI,
        swing: 0.3,
        orbitSpeed: 1.5,
        baseColor: "#ff4757",
        secondaryColor: "#b33939"
      }
    ]
  },

  // ==========================================
  // SCHEMA 30: GRANDE GIRAVOLTA - TUTTI I CAMBI DI ANGOLO
  // Spirale di 360°, giro sul bordo, ritorno a testa in giu' e twist; poi due blocchi girevoli,
  // una scala aperta e una trave che si stringe fino al traguardo.
  // ==========================================
  {
    id: 30,
    icon: "👑", tag: "Tutti gli angoli", tier: "sphere",
    name: "Grande Giravolta",
    subtitle: "Spirale, giro sul bordo, blocchi girevoli, scala e filo: tutto insieme",
    theme: "sphere-master",
    trackWidth: 100,
    parTime: 28,
    startPad: { x: 150, y: 150, radius: 65, z: 360 },
    finishPad: { x: 630, y: 1650, radius: 65, z: 290 },
    nodes: [],
    segments: [
      { x1: 150, y1: 150, x2: 450, y2: 150, width: 110, z1: 360, z2: 360 },
      { x1: 450, y1: 150, x2: 850, y2: 150, width: 110, z1: 360, z2: 360, type: 'twist', turns: 2 },
      { x1: 850, y1: 150, x2: 1000, y2: 150, width: 100, z1: 360, z2: 360 },
      { x1: 1000, y1: 150, x2: 1250, y2: 150, width: 100, z1: 360, z2: 360, wrap: true },
      { x1: 1250, y1: 150, x2: 1050, y2: 150, width: 100, z1: 302, z2: 302, side: 'under' },
      { x1: 1050, y1: 150, x2: 1050, y2: 450, width: 100, z1: 302, z2: 302, side: 'under' },
      { x1: 1050, y1: 450, x2: 1050, y2: 700, width: 100, z1: 302, z2: 360, type: 'twist' },
      { x1: 1050, y1: 700, x2: 1050, y2: 830, width: 90, z1: 360, z2: 360 },
      { x1: 980, y1: 900, x2: 700, y2: 900, width: 90, z1: 360, z2: 360 },
      { x1: 630, y1: 970, x2: 630, y2: 1250, width: 90, z1: 360, z2: 290, type: 'stairs', steps: 8, open: true },
      { x1: 630, y1: 1250, x2: 630, y2: 1450, width: 90, width2: 50, z1: 290, z2: 290, open: true },
      { x1: 630, y1: 1450, x2: 630, y2: 1650, width: 50, z1: 290, z2: 290, open: true }
    ],
    pivots: [
      { x: 1050, y: 900, open: 'N', z: 360 },
      { x: 630, y: 900, open: 'E', z: 360 }
    ],
    checkpoints: [
      { id: 1, x: 930, y: 150, label: "1" },
      { id: 2, x: 1050, y: 770, label: "2" },
      { id: 3, x: 630, y: 1320, label: "3" }
    ],
    speedPads: [],
    enemies: [
      {
        id: "e30_1",
        name: "Ruota d'Ingresso",
        x: 330,
        y: 128,
        radius: 17,
        behavior: "circle",
        orbitRadius: 14,
        orbitSpeed: 1.7,
        baseColor: "#ff9f43",
        secondaryColor: "#c56c00"
      },
      {
        id: "e30_2",
        name: "Ruota tra i Blocchi",
        x: 840,
        y: 900,
        radius: 17,
        behavior: "circle",
        orbitRadius: 24,
        orbitSpeed: 1.3,
        baseColor: "#ff4757",
        secondaryColor: "#b33939"
      }
    ]
  },

  // ==========================================
  // SCHEMA 31: BUCHI E COPPE
  // ==========================================
  {
    id: 31,
    icon: "🕳️", tag: "Buchi e coppe", tier: "sphere",
    name: "Gruviera",
    subtitle: "Slalom tra i buchi del pavimento, poi due coppe che si ribaltano da sole",
    theme: "canyon",
    trackWidth: 130,
    parTime: 26,
    startPad: { x: 150, y: 150, radius: 65, z: 200 },
    finishPad: { x: 230, y: 600, radius: 65, z: 160 },
    nodes: [],
    segments: [
      { x1: 150, y1: 150, x2: 1000, y2: 150, width: 130, z1: 200, z2: 200 },
      { x1: 1000, y1: 150, x2: 1130, y2: 150, width: 130, width2: 90, z1: 200, z2: 200 },
      { x1: 1200, y1: 220, x2: 1200, y2: 530, width: 90, z1: 200, z2: 160 },
      { x1: 1130, y1: 600, x2: 230, y2: 600, width: 130, z1: 160, z2: 160 }
    ],
    holes: [
      { x: 420, y: 118 }, { x: 650, y: 182 }, { x: 880, y: 118 },
      { x: 950, y: 600 }, { x: 750, y: 632 }, { x: 550, y: 568 }
    ],
    pivots: [
      { x: 1200, y: 150, open: 'W', cup: 'L', z: 200 },
      { x: 1200, y: 600, open: 'N', cup: 'L', z: 160 }
    ],
    checkpoints: [
      { id: 1, x: 1200, y: 380, label: "1" },
      { id: 2, x: 1060, y: 600, label: "2" }
    ],
    speedPads: [],
    enemies: [
      {
        id: "e31_1",
        name: "Topo del Formaggio",
        x: 380,
        y: 575,
        radius: 16,
        behavior: "circle",
        orbitRadius: 12,
        orbitSpeed: 1.2,
        baseColor: "#ffd32a",
        secondaryColor: "#cc8e35"
      }
    ]
  },

  // ==========================================
  // SCHEMA 32: PISTONI E GONDOLE
  // ==========================================
  {
    id: 32,
    icon: "🛗", tag: "Ascensori", tier: "sphere",
    name: "Sala Macchine",
    subtitle: "Un pistone a tempo ti alza, la gondola scende col tuo peso, un altro pistone ti porta all'arrivo",
    theme: "space",
    trackWidth: 110,
    parTime: 30,
    startPad: { x: 150, y: 150, radius: 65, z: 100 },
    finishPad: { x: 200, y: 900, radius: 65, z: 200 },
    nodes: [],
    segments: [
      { x1: 150, y1: 150, x2: 540, y2: 150, width: 110, z1: 100, z2: 100 },
      { x1: 660, y1: 150, x2: 1000, y2: 150, width: 110, z1: 220, z2: 220 },
      { x1: 1000, y1: 150, x2: 1000, y2: 500, width: 110, z1: 220, z2: 220 },
      { x1: 1000, y1: 620, x2: 1000, y2: 900, width: 110, z1: 80, z2: 80 },
      { x1: 1000, y1: 900, x2: 560, y2: 900, width: 110, z1: 80, z2: 80 },
      { x1: 440, y1: 900, x2: 200, y2: 900, width: 110, z1: 200, z2: 200 }
    ],
    lifts: [
      { x: 600, y: 150, z1: 100, z2: 220, mode: 'timed', wait: 1.5 },
      { x: 1000, y: 560, z1: 220, z2: 80, mode: 'weight' },
      { x: 500, y: 900, z1: 80, z2: 200, mode: 'timed', wait: 1.2 }
    ],
    pivots: [],
    checkpoints: [
      { id: 1, x: 850, y: 150, label: "1" },
      { id: 2, x: 1000, y: 760, label: "2" }
    ],
    speedPads: [],
    enemies: [
      {
        id: "e32_1",
        name: "Ingranaggio",
        x: 780,
        y: 875,
        radius: 17,
        behavior: "circle",
        orbitRadius: 12,
        orbitSpeed: 1.4,
        baseColor: "#70a1ff",
        secondaryColor: "#1e3799"
      }
    ]
  },

  // ==========================================
  // SCHEMA 33: GIRO DELLA MORTE
  // ==========================================
  {
    id: 33,
    icon: "🎢", tag: "Giro della morte", tier: "sphere",
    name: "Montagne Russe",
    subtitle: "Prendi la rincorsa sul turbo per chiudere il giro della morte, poi in equilibrio sui binari",
    theme: "volcano",
    trackWidth: 110,
    parTime: 18,
    startPad: { x: 150, y: 150, radius: 65, z: 300 },
    finishPad: { x: 400, y: 1000, radius: 65, z: 250 },
    nodes: [],
    segments: [
      { x1: 150, y1: 150, x2: 1100, y2: 150, width: 110, z1: 300, z2: 300 },
      { x1: 1100, y1: 150, x2: 1100, y2: 650, width: 70, z1: 300, z2: 250, rails: true },
      { x1: 1100, y1: 650, x2: 400, y2: 650, width: 110, z1: 250, z2: 250 },
      { x1: 400, y1: 650, x2: 400, y2: 1000, width: 64, z1: 250, z2: 250, rails: true }
    ],
    loops: [
      { x: 750, y: 150 },
      { x: 700, y: 650 }
    ],
    pivots: [],
    checkpoints: [
      { id: 1, x: 1100, y: 300, label: "1" },
      { id: 2, x: 1000, y: 650, label: "2" },
      { id: 3, x: 400, y: 760, label: "3" }
    ],
    speedPads: [
      { x: 330, y: 150, dirX: 1, dirY: 0, boost: 320 },
      { x: 960, y: 650, dirX: -1, dirY: 0, boost: 320 }
    ],
    enemies: []
  },

  // ==========================================
  // SCHEMA 34: TORRE A SPIRALE
  // ==========================================
  {
    id: 34,
    icon: "🌀", tag: "Elica", tier: "sphere",
    name: "Torre a Spirale",
    subtitle: "Due giri di rampa attorno alla colonna, poi il corridoio coi buchi",
    theme: "ice",
    trackWidth: 100,
    parTime: 36,
    startPad: { x: 150, y: 200, radius: 65, z: 400 },
    finishPad: { x: 1200, y: 900, radius: 65, z: 100 },
    nodes: [],
    segments: [
      { x1: 150, y1: 200, x2: 700, y2: 200, width: 100, z1: 400, z2: 400 },
      { type: 'helix', cx: 700, cy: 450, r: 250, a1: -90, a2: 630, z1: 400, z2: 100, width: 100 },
      { x1: 700, y1: 200, x2: 1200, y2: 200, width: 100, z1: 100, z2: 100 },
      { x1: 1200, y1: 200, x2: 1200, y2: 900, width: 120, z1: 100, z2: 100 }
    ],
    holes: [
      { x: 1172, y: 420 }, { x: 1228, y: 620 }
    ],
    pivots: [],
    checkpoints: [
      { id: 1, x: 500, y: 200, label: "1" },
      { id: 2, x: 1200, y: 300, label: "2" }
    ],
    speedPads: [],
    enemies: [
      {
        id: "e34_1",
        name: "Fiocco di Neve",
        x: 1172,
        y: 760,
        radius: 16,
        behavior: "pingpong-y",
        orbitRadius: 40,
        speed: 60,
        baseColor: "#dff9fb",
        secondaryColor: "#7ed6df"
      }
    ]
  },

  // ==========================================
  // SCHEMA 35: GRAN FINALE
  // ==========================================
  {
    id: 35,
    icon: "🏆", tag: "Tutti i trucchi", tier: "sphere",
    name: "Circo dei Trucchi",
    subtitle: "Giro della morte, coppa, binari, gondola, spirale, buchi e pistone: tutto in uno",
    theme: "sphere-master",
    trackWidth: 110,
    parTime: 48,
    startPad: { x: 150, y: 150, radius: 65, z: 400 },
    finishPad: { x: 290, y: 650, radius: 65, z: 160 },
    nodes: [],
    segments: [
      { x1: 150, y1: 150, x2: 980, y2: 150, width: 110, z1: 400, z2: 400 },
      { x1: 980, y1: 150, x2: 1100, y2: 150, width: 110, width2: 90, z1: 400, z2: 400 },
      { x1: 1170, y1: 220, x2: 1170, y2: 500, width: 70, z1: 400, z2: 360, rails: true },
      { x1: 1170, y1: 620, x2: 1170, y2: 1000, width: 110, z1: 180, z2: 180 },
      { x1: 1170, y1: 1000, x2: 900, y2: 1000, width: 100, z1: 180, z2: 180 },
      { type: 'helix', cx: 900, cy: 800, r: 200, a1: 90, a2: 810, z1: 180, z2: 20, width: 100 },
      { x1: 900, y1: 1000, x2: 350, y2: 1000, width: 120, z1: 20, z2: 20 },
      { x1: 290, y1: 940, x2: 290, y2: 650, width: 100, z1: 160, z2: 160 }
    ],
    loops: [
      { x: 650, y: 150 }
    ],
    holes: [
      { x: 700, y: 1040 }, { x: 520, y: 960 }
    ],
    lifts: [
      { x: 1170, y: 560, z1: 360, z2: 180, mode: 'weight' },
      { x: 290, y: 1000, z1: 20, z2: 160, mode: 'timed', wait: 1.5 }
    ],
    pivots: [
      { x: 1170, y: 150, open: 'W', cup: 'L', z: 400 }
    ],
    checkpoints: [
      { id: 1, x: 1170, y: 300, label: "1" },
      { id: 2, x: 1170, y: 700, label: "2" },
      { id: 3, x: 820, y: 1000, label: "3" }
    ],
    speedPads: [
      { x: 300, y: 150, dirX: 1, dirY: 0, boost: 320 }
    ],
    enemies: [
      {
        id: "e35_1",
        name: "Guardiano della Torre",
        x: 1145,
        y: 880,
        radius: 17,
        behavior: "circle",
        orbitRadius: 12,
        orbitSpeed: 1.3,
        baseColor: "#ff4757",
        secondaryColor: "#b33939"
      }
    ]
  },

  // ==========================================
  // SCHEMA 36: SUPER SPIRALE
  // Le gobbe dell'"uomo che ride" su una trave senza sponde, la super spirale piatta che si avvolge
  // verso il centro e lascia cadere la biglia dal buco in mezzo, poi la serpentina.
  // ==========================================
  {
    id: 36,
    icon: "🐚", tag: "Super spirale", tier: "sphere",
    name: "Super Spirale",
    subtitle: "Gobbe sulla trave, spirale fino al buco nel centro, giu' e via per la serpentina",
    theme: "canyon",
    trackWidth: 100,
    startPad: { x: 150, y: 150, radius: 65, z: 300 },
    finishPad: { x: 250, y: 1100, radius: 65, z: 160 },
    nodes: [],
    segments: [
      { x1: 150, y1: 150, x2: 700, y2: 150, width: 110, z1: 300, z2: 300 },
      { x1: 700, y1: 150, x2: 1150, y2: 150, width: 100, z1: 300, z2: 300, type: 'wave', humps: 3, amp: 40, open: true },
      { x1: 1150, y1: 150, x2: 1300, y2: 150, width: 100, z1: 300, z2: 300 },
      { x1: 1300, y1: 150, x2: 1300, y2: 450, width: 100, z1: 300, z2: 300 },
      { x1: 1300, y1: 450, x2: 700, y2: 450, width: 100, z1: 300, z2: 300 },
      { type: 'spiral', cx: 700, cy: 750, r: 300, r2: 90, a1: -90, a2: -720, z1: 300, z2: 290, width: 70 },
      { x1: 750, y1: 750, x2: 1300, y2: 750, width: 110, z1: 190, z2: 190 },
      { x1: 1300, y1: 750, x2: 1300, y2: 1100, width: 110, z1: 190, z2: 190 },
      { x1: 1300, y1: 1100, x2: 1150, y2: 1100, width: 110, z1: 190, z2: 190 },
      { x1: 1150, y1: 1100, x2: 500, y2: 1100, width: 90, z1: 190, z2: 160, type: 'serpentine', waves: 2, amp: 45 },
      { x1: 500, y1: 1100, x2: 250, y2: 1100, width: 110, z1: 160, z2: 160 }
    ],
    holes: [
      { x: 790, y: 750, z: 290 }
    ],
    pivots: [],
    checkpoints: [
      { id: 1, x: 1300, y: 300, label: "1" },
      { id: 2, x: 1150, y: 750, label: "2" },
      { id: 3, x: 1300, y: 950, label: "3" }
    ],
    speedPads: [],
    enemies: []
  },

  // ==========================================
  // SCHEMA 37: SERPENTINA
  // Scala aperta, serpentina dentro il tubo viola, giro sul bordo e ritorno sotto la lastra,
  // gondola che scende col peso, archi grigi a gobbe senza sponde e trampolino finale.
  // ==========================================
  {
    id: 37,
    icon: "🐍", tag: "Serpentina", tier: "sphere",
    name: "Serpentina nel Tubo",
    subtitle: "Scala aperta, tubo a S, giro sotto la lastra, gondola, archi a gobbe e salto",
    theme: "sphere-master",
    trackWidth: 100,
    startPad: { x: 150, y: 150, radius: 65, z: 400 },
    finishPad: { x: 130, y: 800, radius: 65, z: 185 },
    nodes: [],
    segments: [
      { x1: 150, y1: 150, x2: 350, y2: 150, width: 110, z1: 400, z2: 400 },
      { x1: 350, y1: 150, x2: 650, y2: 150, width: 80, z1: 400, z2: 330, type: 'stairs', steps: 8, open: true },
      { x1: 650, y1: 150, x2: 750, y2: 150, width: 100, z1: 330, z2: 330 },
      { x1: 750, y1: 150, x2: 1150, y2: 150, width: 90, z1: 330, z2: 320, type: 'serpentine', waves: 1.5, amp: 30, tube: true },
      { x1: 1150, y1: 150, x2: 1350, y2: 150, width: 100, z1: 320, z2: 320, wrap: true },
      { x1: 1350, y1: 150, x2: 1150, y2: 150, width: 100, z1: 262, z2: 262, side: 'under' },
      { x1: 1150, y1: 150, x2: 1150, y2: 450, width: 100, z1: 262, z2: 262, side: 'under' },
      { x1: 1150, y1: 450, x2: 1150, y2: 700, width: 100, z1: 262, z2: 320, type: 'twist' },
      { x1: 1150, y1: 700, x2: 1150, y2: 800, width: 110, z1: 320, z2: 320 },
      { x1: 1150, y1: 920, x2: 1150, y2: 1100, width: 110, z1: 200, z2: 200 },
      { x1: 1150, y1: 1100, x2: 1000, y2: 1100, width: 110, z1: 200, z2: 200 },
      { x1: 1000, y1: 1100, x2: 600, y2: 1100, width: 100, z1: 200, z2: 200, type: 'wave', humps: 2, amp: 45, open: true },
      { x1: 600, y1: 1100, x2: 450, y2: 1100, width: 110, z1: 200, z2: 215, type: 'jump' },
      { x1: 300, y1: 1100, x2: 130, y2: 1100, width: 120, z1: 185, z2: 185, type: 'landing' },
      { x1: 130, y1: 1100, x2: 130, y2: 800, width: 110, z1: 185, z2: 185 }
    ],
    lifts: [
      { x: 1150, y: 860, z1: 320, z2: 200, mode: 'weight' }
    ],
    holes: [],
    pivots: [],
    checkpoints: [
      { id: 1, x: 700, y: 150, label: "1" },
      { id: 2, x: 1150, y: 760, label: "2" },
      { id: 3, x: 1150, y: 1020, label: "3" },
      { id: 4, x: 130, y: 950, label: "4" }
    ],
    speedPads: [],
    enemies: [
      {
        id: "e37_1",
        name: "Pendolo degli Archi",
        x: 800,
        y: 1100,
        radius: 17,
        behavior: "pendulum",
        pivot: { x: 800, y: 950 },
        orbitRadius: 150,
        orbitAngle: Math.PI / 2,
        swing: 0.5,
        orbitSpeed: 1.6,
        baseColor: "#ff4757",
        secondaryColor: "#b33939"
      }
    ]
  },

  // ==========================================
  // SCHEMA 38: CIRCUITO D ACCIAIO
  // Fune da equilibrista, coppa girevole, doppio avvitamento, super spirale con caduta nel centro,
  // ritorno sotto la spirale e le gobbe dell'"uomo che ride" col braccio oscillante.
  // ==========================================
  {
    id: 38,
    icon: "🦍", tag: "Acciaio", tier: "sphere",
    name: "Circuito d'Acciaio",
    subtitle: "Fune sottile, coppa, doppio avvitamento, super spirale e gobbe col pendolo",
    theme: "canyon",
    trackWidth: 100,
    startPad: { x: 150, y: 150, radius: 65, z: 400 },
    finishPad: { x: 200, y: 900, radius: 65, z: 190 },
    nodes: [],
    segments: [
      { x1: 150, y1: 150, x2: 450, y2: 150, width: 110, z1: 400, z2: 400 },
      { x1: 450, y1: 150, x2: 750, y2: 150, width: 110, width2: 50, z1: 400, z2: 400, open: true },
      { x1: 750, y1: 150, x2: 950, y2: 150, width: 50, width2: 110, z1: 400, z2: 400, open: true },
      { x1: 950, y1: 150, x2: 1100, y2: 150, width: 110, z1: 400, z2: 400 },
      { x1: 1170, y1: 220, x2: 1170, y2: 450, width: 110, z1: 400, z2: 400 },
      { x1: 1170, y1: 450, x2: 1170, y2: 700, width: 110, z1: 400, z2: 400, type: 'twist', turns: 2 },
      { x1: 1170, y1: 700, x2: 1170, y2: 800, width: 110, z1: 400, z2: 400 },
      { x1: 1170, y1: 800, x2: 700, y2: 800, width: 100, z1: 400, z2: 300 },
      { type: 'spiral', cx: 700, cy: 1100, r: 300, r2: 90, a1: -90, a2: -720, z1: 300, z2: 290, width: 70 },
      { x1: 750, y1: 1100, x2: 1300, y2: 1100, width: 110, z1: 190, z2: 190 },
      { x1: 1300, y1: 1100, x2: 1300, y2: 1350, width: 110, z1: 190, z2: 190 },
      { x1: 1300, y1: 1350, x2: 1150, y2: 1350, width: 110, z1: 190, z2: 190 },
      { x1: 1150, y1: 1350, x2: 550, y2: 1350, width: 100, z1: 190, z2: 190, type: 'wave', humps: 3, amp: 40, open: true },
      { x1: 550, y1: 1350, x2: 200, y2: 1350, width: 110, z1: 190, z2: 190 },
      { x1: 200, y1: 1350, x2: 200, y2: 900, width: 110, z1: 190, z2: 190 }
    ],
    holes: [
      { x: 790, y: 1100, z: 290 }
    ],
    pivots: [
      { x: 1170, y: 150, open: 'W', cup: 'L', z: 400 }
    ],
    checkpoints: [
      { id: 1, x: 1170, y: 320, label: "1" },
      { id: 2, x: 1170, y: 760, label: "2" },
      { id: 3, x: 1150, y: 1100, label: "3" },
      { id: 4, x: 1300, y: 1250, label: "4" },
      { id: 5, x: 350, y: 1350, label: "5" }
    ],
    speedPads: [],
    enemies: [
      {
        id: "e38_1",
        name: "Braccio Oscillante",
        x: 850,
        y: 1350,
        radius: 17,
        behavior: "pendulum",
        pivot: { x: 850, y: 1200 },
        orbitRadius: 150,
        orbitAngle: Math.PI / 2,
        swing: 0.5,
        orbitSpeed: 1.4,
        baseColor: "#ff4757",
        secondaryColor: "#b33939"
      }
    ]
  },

  // ==========================================
  // SCHEMA 39: TUTTI I PEZZI
  // Il giro piu' lungo: scala aperta, tubo a S, giro sul bordo, gondola, archi a gobbe, binari,
  // super spirale con caduta, trampolino e giro della morte. Le bandierine 33, 56 e 91 sono i punti
  // di ripartenza.
  // ==========================================
  {
    id: 39,
    icon: "🌌", tag: "Gran Finale", tier: "sphere",
    name: "Tutti i Pezzi",
    subtitle: "Tutti i pezzi in fila: tubo, giro sul bordo, gondola, archi, binari, spirale, salto e giro della morte",
    theme: "sphere-master",
    trackWidth: 100,
    startPad: { x: 150, y: 150, radius: 65, z: 500 },
    finishPad: { x: 1300, y: 1150, radius: 65, z: 165 },
    nodes: [],
    segments: [
      { x1: 150, y1: 150, x2: 350, y2: 150, width: 110, z1: 500, z2: 500 },
      { x1: 350, y1: 150, x2: 650, y2: 150, width: 80, z1: 500, z2: 420, type: 'stairs', steps: 8, open: true },
      { x1: 650, y1: 150, x2: 750, y2: 150, width: 100, z1: 420, z2: 420 },
      { x1: 750, y1: 150, x2: 1150, y2: 150, width: 90, z1: 420, z2: 410, type: 'serpentine', waves: 1.5, amp: 30, tube: true },
      { x1: 1150, y1: 150, x2: 1350, y2: 150, width: 100, z1: 410, z2: 410, wrap: true },
      { x1: 1350, y1: 150, x2: 1150, y2: 150, width: 100, z1: 352, z2: 352, side: 'under' },
      { x1: 1150, y1: 150, x2: 1150, y2: 400, width: 100, z1: 352, z2: 352, side: 'under' },
      { x1: 1150, y1: 400, x2: 1150, y2: 650, width: 100, z1: 352, z2: 410, type: 'twist' },
      { x1: 1150, y1: 650, x2: 1150, y2: 750, width: 110, z1: 410, z2: 410 },
      { x1: 1150, y1: 870, x2: 1150, y2: 1000, width: 110, z1: 300, z2: 300 },
      { x1: 1150, y1: 1000, x2: 1000, y2: 1000, width: 110, z1: 300, z2: 300 },
      { x1: 1000, y1: 1000, x2: 500, y2: 1000, width: 100, z1: 300, z2: 300, type: 'wave', humps: 3, amp: 40, open: true },
      { x1: 500, y1: 1000, x2: 350, y2: 1000, width: 110, z1: 300, z2: 300 },
      { x1: 350, y1: 1000, x2: 350, y2: 850, width: 110, z1: 300, z2: 300 },
      { x1: 350, y1: 850, x2: 350, y2: 700, width: 110, width2: 70, z1: 300, z2: 300 },
      { x1: 350, y1: 700, x2: 350, y2: 320, width: 70, z1: 300, z2: 290, rails: true },
      { x1: 350, y1: 320, x2: 720, y2: 320, width: 100, z1: 290, z2: 290 },
      { type: 'spiral', cx: 720, cy: 580, r: 260, r2: 90, a1: -90, a2: 540, z1: 290, z2: 280, width: 70 },
      { x1: 680, y1: 580, x2: 150, y2: 580, width: 110, z1: 180, z2: 180 },
      { x1: 150, y1: 580, x2: 150, y2: 1300, width: 110, z1: 180, z2: 180 },
      { x1: 150, y1: 1300, x2: 300, y2: 1300, width: 110, z1: 180, z2: 180 },
      { x1: 300, y1: 1300, x2: 450, y2: 1300, width: 110, z1: 180, z2: 195, type: 'jump' },
      { x1: 600, y1: 1300, x2: 800, y2: 1300, width: 120, z1: 165, z2: 165, type: 'landing' },
      { x1: 800, y1: 1300, x2: 1300, y2: 1300, width: 110, z1: 165, z2: 165 },
      { x1: 1300, y1: 1300, x2: 1300, y2: 1150, width: 110, z1: 165, z2: 165 }
    ],
    loops: [
      { x: 1050, y: 1300 }
    ],
    lifts: [
      { x: 1150, y: 810, z1: 410, z2: 300, mode: 'weight' }
    ],
    holes: [
      { x: 630, y: 580, z: 280 }
    ],
    pivots: [],
    checkpoints: [
      { id: 1, x: 700, y: 150, label: "18" },
      { id: 2, x: 1150, y: 700, label: "33" },
      { id: 3, x: 1075, y: 1000, label: "56" },
      { id: 4, x: 350, y: 850, label: "91" },
      { id: 5, x: 150, y: 1000, label: "110" }
    ],
    speedPads: [],
    enemies: [
      {
        id: "e39_1",
        name: "Pendolo degli Archi",
        x: 750,
        y: 1000,
        radius: 17,
        behavior: "pendulum",
        pivot: { x: 750, y: 1150 },
        orbitRadius: 150,
        orbitAngle: -Math.PI / 2,
        swing: 0.5,
        orbitSpeed: 1.5,
        baseColor: "#ff4757",
        secondaryColor: "#b33939"
      }
    ]
  }
];

if (typeof window !== 'undefined') {
  window.GAME_LEVELS = GAME_LEVELS;
}
if (typeof module !== 'undefined') {
  module.exports = GAME_LEVELS;
}
