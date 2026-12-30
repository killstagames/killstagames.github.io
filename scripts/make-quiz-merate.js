// Builds the question file of "Te'l seet - Merate" from the research files.
// Run: node scripts/make-quiz-merate.js
// In:  docs/quiz-merate/research/<category>.json  (questions with their sources; "rejected": true drops one)
// Out: games/tel-seet-merate/js/questions.js      (only what the game needs: no sources)
'use strict';
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const researchDir = path.join(root, 'docs', 'quiz-merate', 'research');
const outFile = path.join(root, 'games', 'tel-seet-merate', 'js', 'questions.js');
const CATEGORIES = ['storia', 'geografia', 'personaggi', 'arte-scienza', 'tradizioni-sport', 'oggi'];

const clean = (text) => String(text == null ? '' : text).replace(/\s+/g, ' ').trim();
const out = {};
const seen = new Set();
let dropped = 0;

for (const category of CATEGORIES) {
  const file = path.join(researchDir, category + '.json');
  out[category] = [];
  if (!fs.existsSync(file)) { console.warn('MISSING  ' + category + '.json'); continue; }
  const rows = JSON.parse(fs.readFileSync(file, 'utf8'));
  rows.forEach((row, index) => {
    const where = category + '#' + (index + 1);
    const q = clean(row.q);
    const options = (Array.isArray(row.options) ? row.options : []).map(clean);
    const key = q.toLowerCase();
    let problem = '';
    if (row.rejected) problem = 'rejected by the check';
    else if (!q) problem = 'no question text';
    else if (options.length !== 4 || options.some((o) => !o)) problem = 'needs 4 options';
    else if (new Set(options.map((o) => o.toLowerCase())).size !== 4) problem = 'two options are the same';
    else if (!Array.isArray(row.sources) || !row.sources.length) problem = 'no source';
    else if (seen.has(key)) problem = 'duplicate question';
    if (problem) { dropped++; if (!row.rejected) console.warn('DROPPED  ' + where + ': ' + problem); return; }
    seen.add(key);
    const difficulty = [1, 2, 3].includes(row.difficulty) ? row.difficulty : 2;
    out[category].push({ q, o: options, e: clean(row.explain), d: difficulty });
  });
  console.log(category.padEnd(18) + out[category].length + ' questions');
}

const body = '// Made by scripts/make-quiz-merate.js: do not edit by hand. The first option is the right one; the game shuffles them.\n'
  + 'window.QUIZ_QUESTIONS = ' + JSON.stringify(out, null, 1) + ';\n';
fs.writeFileSync(outFile, body);
const total = Object.values(out).reduce((sum, list) => sum + list.length, 0);
console.log('TOTAL ' + total + ' questions, ' + dropped + ' dropped -> ' + path.relative(root, outFile));
