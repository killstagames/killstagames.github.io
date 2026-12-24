// Editorial review of the Merate quiz research: marks the questions to leave out (they stay in the
// research files, flagged "rejected", so the reason is kept). Run: node scripts/review-quiz-merate.js
// then node scripts/make-quiz-merate.js. Numbers are positions in each research file, starting at 1.
'use strict';
const fs = require('fs');
const path = require('path');
const dir = path.join(__dirname, '..', 'docs', 'quiz-merate', 'research');

const DUP = 'same fact already asked in another category';
const REJECT = {
  storia: { [DUP]: [9, 19, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 33, 35, 39, 51, 52], 'sources disagree (1983 or 1986)': [47], 'not confirmed by the second check': [34, 55] },
  geografia: { [DUP]: [12, 16, 26, 32, 36, 38, 55], 'weak single source': [53], 'ambiguous: natural or artificial outlet': [51] },
  personaggi: {
    [DUP]: [1, 2, 3, 5, 29, 31, 32, 41, 45, 51, 52],
    'birthplace disputed between sources': [18, 19],
    'living person of limited public profile, one source only': [25, 26, 27],
    'not confirmed by the second check': [21],
  },
  'arte-scienza': { [DUP]: [29, 30, 31, 32, 34, 35, 44, 45, 46, 47, 49], 'sources disagree on the years': [10, 12] },
  'tradizioni-sport': { [DUP]: [1, 43, 45, 46, 48], 'a number that changes every year': [4], 'sources disagree (1865 or 1866)': [27], 'not confirmed by the second check': [19, 22] },
  oggi: {
    [DUP]: [1, 9, 10, 11, 14, 16, 28, 31, 32, 39, 44, 45, 46, 50],
    'sources disagree': [3, 17, 19, 43],
    'second check: the source was misread': [6],
    'a number that changes every year': [42],
  },
};
// Wording fixes: a detail the sources disagree on is taken out of the question.
const REWORD = {
  // Second check: the year of the bike depot is doubtful, so it is left out of the question.
  oggi: { 13: { q: 'Accanto alla stazione di Cernusco-Merate un ex magazzino delle ferrovie ha cambiato uso (dato 2021): che cosa è diventato?' } },
  // Second check: Giulio Prinetti was a deputy, not a senator; Baslini's later offices are not confirmed.
  geografia: { 35: { options: ['A Giulio Prinetti, deputato e ministro del Regno d\'Italia', 'A un pittore del Rinascimento', 'A un vescovo di Milano', 'A un generale di Napoleone'] } },
  personaggi: { 53: { q: 'Chi fu sindaco di Merate dal 1893 al 1899?' } },
  'tradizioni-sport': { 11: { q: 'In quale nazione si trova Kappeln, città gemellata con Merate?' },
    32: { explain: 'Con quella vittoria la squadra salì in Serie B nazionale.' },
  },
};

for (const [category, reasons] of Object.entries(REJECT)) {
  const file = path.join(dir, category + '.json');
  const rows = JSON.parse(fs.readFileSync(file, 'utf8'));
  let count = 0;
  for (const [reason, numbers] of Object.entries(reasons)) {
    for (const n of numbers) { rows[n - 1].rejected = true; rows[n - 1].reject_reason = reason; count++; }
  }
  for (const [n, change] of Object.entries((REWORD[category] || {}))) Object.assign(rows[n - 1], change);
  fs.writeFileSync(file, JSON.stringify(rows, null, 2) + '\n');
  console.log(category.padEnd(18) + count + ' left out, ' + rows.filter((r) => !r.rejected).length + ' kept');
}
