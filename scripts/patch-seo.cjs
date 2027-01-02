#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');

const FILE = path.resolve(process.cwd(), 'index.html');

const ICON_LINE = '<link rel="icon" href="/favicon.svg" type="image/svg+xml">';
const ICON_REPLACEMENT = [
  '<link rel="icon" href="./favicon.svg" type="image/svg+xml">',
  '<link rel="icon" href="./favicon.png" type="image/png" sizes="96x96">',
  '<link rel="apple-touch-icon" href="./apple-touch-icon.png">'
].join('\n');

const OG_URL_LINE = '<meta property="og:url" content="https://ak-eem.github.io/portfolio/">';
const OG_SITE_NAME_LINE = '<meta property="og:site_name" content="Akeem Ganikale">';
const LD_RE = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/;

function fail(reason) {
  console.log('PATCH FAIL: ' + reason);
  process.exit(1);
}

function assert(cond, reason) {
  if (!cond) fail(reason);
}

function main() {
  let html;
  try {
    html = fs.readFileSync(FILE, 'utf8');
  } catch (err) {
    fail('cannot read ' + FILE + ': ' + err.message);
  }

  // 1. Assert the exact root-absolute favicon link line exists.
  assert(html.includes(ICON_LINE), 'expected favicon link line not found in index.html');

  // 2. Replace it with the three relative icon links.
  let out = html.split(ICON_LINE).join(ICON_REPLACEMENT);
  assert(out !== html, 'favicon link line was not replaced');
  assert(!out.includes('href="/favicon.svg"'), 'root-absolute /favicon.svg link still present');

  // 3. Insert og:site_name directly after the og:url meta line.
  const ogUrlIdx = out.indexOf(OG_URL_LINE);
  assert(ogUrlIdx !== -1, 'og:url meta line not found in index.html');
  const lineStart = out.lastIndexOf('\n', ogUrlIdx) + 1;
  const indent = (out.slice(lineStart, ogUrlIdx).match(/^[ \t]*/) || [''])[0];
  const lineEnd = out.indexOf('\n', ogUrlIdx + OG_URL_LINE.length);
  assert(lineEnd !== -1, 'could not find end of og:url meta line');
  out = out.slice(0, lineEnd + 1) + indent + OG_SITE_NAME_LINE + '\n' + out.slice(lineEnd + 1);

  // 4. Convert the JSON-LD block into an array: [Person, WebSite].
  const ldMatch = out.match(LD_RE);
  assert(ldMatch, 'JSON-LD script block not found in index.html');

  let ld;
  try {
    ld = JSON.parse(ldMatch[1]);
  } catch (err) {
    fail('existing JSON-LD is not valid JSON: ' + err.message);
  }

  const website = {
    '@type': 'WebSite',
    name: 'Akeem Ganikale — Portfolio',
    url: 'https://ak-eem.github.io/portfolio/'
  };
  const ldArray = Array.isArray(ld) ? ld.concat([website]) : [ld, website];
  const ldJson = '  ' + JSON.stringify(ldArray, null, 2).split('\n').join('\n  ');
  const ldBlock = '<script type="application/ld+json">\n' + ldJson + '\n  </script>';

  out = out.replace(LD_RE, () => ldBlock);

  const afterMatch = out.match(LD_RE);
  assert(afterMatch, 'JSON-LD script block missing after patch');
  let reparsed;
  try {
    reparsed = JSON.parse(afterMatch[1]);
  } catch (err) {
    fail('patched JSON-LD is not valid JSON: ' + err.message);
  }
  assert(Array.isArray(reparsed) && reparsed.length === 2, 'patched JSON-LD is not an array of two objects');
  assert(reparsed[0] && reparsed[0]['@type'] === 'Person', 'Person entry missing from patched JSON-LD');
  assert(reparsed[1] && reparsed[1]['@type'] === 'WebSite', 'WebSite entry missing from patched JSON-LD');

  // 5. Final assertions on the patched document.
  assert(out.includes('og:site_name'), 'og:site_name missing from patched index.html');
  assert(out.includes('./favicon.png'), './favicon.png link missing from patched index.html');
  assert(out.includes('./apple-touch-icon.png'), './apple-touch-icon.png link missing from patched index.html');
  assert(out.includes('"@type": "WebSite"'), 'WebSite structured data entry missing');
  assert(!out.includes('"/favicon.svg"'), 'root-absolute /favicon.svg reference still present');

  fs.writeFileSync(FILE, out, 'utf8');
  console.log('PATCH OK: index.html updated');
}

try {
  main();
} catch (err) {
  fail(err && err.message ? err.message : String(err));
}
