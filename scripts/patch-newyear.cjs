const fs = require('fs');
const path = require('path');
const root = process.cwd();
const mPath = path.join(root, 'src', 'Minimal.tsx');
const cPath = path.join(root, 'src', 'minimal.css');
let m = fs.readFileSync(mPath, 'utf8');
let css = fs.readFileSync(cPath, 'utf8');
const must = (label, cond) => { if (!cond) { console.error('PATCH FAIL: ' + label); process.exit(1); } console.log('ok: ' + label); };

// ---- Minimal.tsx ----
m = m.replace(/^import Snow from '\.\/Snow';\r?\n/m, '');
m = m.replace(/^import \{ Countdown, useOfferLeft, shortLeft \} from '\.\/Countdown';\r?\n/m, '');
m = m.replace(/[ \t]*<Snow \/>\r?\n?/g, '');
m = m.replace(/<Countdown ms=\{ms\} \/>/g, '');
m = m.replace(/<span className="m-strip__left">\{shortLeft\(ms\)\}<\/span>/g, '');
m = m.replace(/^([ \t]*)const offerOn[^\n]*$/m, (line, ind) => ind + 'const OFFER_END = Date.UTC(2027, 0, 31, 22, 59, 59); // 31 Jan 2027, 23:59:59 Lagos\n' + ind + 'const offerOn = Date.now() < OFFER_END;');
m = m.replace(/const ms = useOfferLeft\(\);\s*/g, '');
m = m.replace(/December offer: a business website for /g, 'New year offer: a business website for ');
m = m.replace(/<\/b><\/span><a href="#offer">/g, '</b> \u2014 January only</span><a href="#offer">');
m = m.replace(/>December offer</g, '>New year offer<');
m = m.replace(/For small businesses that want a proper website before the new year\./g, 'For small businesses that want a proper website this January.');
m = m.replace(/Ask about the December price/g, 'Ask about the new year price');
m = m.replace(/your December website offer/g, 'your new year website offer');
m = m.replace(/\/\* December 2026 offer:/g, '/* New year 2027 offer:');
m = m.replace(/\u00a9 2026/g, '\u00a9 2027');

// ---- minimal.css ----
const removeRule = (text, sel) => {
  const esc = sel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp('(^|\\n)[ \\t]*' + esc + '\\s*\\{[^}]*\\}[ \\t]*\\r?\\n?', '');
  if (!re.test(text)) { console.log('rule not found (skipped): ' + sel); return text; }
  console.log('removed rule: ' + sel);
  return text.replace(re, '$1');
};
for (const sel of ['.m-snow', '.m-snow__toggle:hover', '.m-snow__toggle', '.m-count__cells > span > b', '.m-count__cells > span', '.m-count__cells', '.m-count__label', '.m-count', '.m-strip__left']) css = removeRule(css, sel);
css = css.replace(/^[ \t]*\/\* Festive snow[^\n]*\n/m, '');
css = css.replace(/^[ \t]*\/\* Countdown in the offer card \*\/[ \t]*\n/m, '');
css = css.replace(/December offer/g, 'New year offer');

// ---- assertions ----
for (const bad of ['December', 'useOfferLeft', 'shortLeft', '<Snow', '<Countdown']) must('no ' + bad + ' in Minimal.tsx', !m.includes(bad));
for (const bad of ['.m-snow', '.m-count', 'm-strip__left']) must('no ' + bad + ' in minimal.css', !css.includes(bad));
must('offerOn gate present', m.includes('const offerOn = Date.now() < OFFER_END;'));
must('new strip text', m.includes('New year offer: a business website for'));

fs.writeFileSync(mPath, m, 'utf8');
fs.writeFileSync(cPath, css, 'utf8');
for (const f of ['src/Snow.tsx', 'src/Countdown.tsx']) { if (fs.existsSync(path.join(root, f))) { fs.unlinkSync(path.join(root, f)); console.log('deleted ' + f); } }
console.log('PATCH DONE');
