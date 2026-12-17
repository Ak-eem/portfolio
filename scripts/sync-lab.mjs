// Copies the Lab pieces and the hosted project demos from their own folders in Desktop/project into public/,
// so they deploy alongside the portfolio.
// Usage: npm run sync:lab   (override the source folder with LAB_DIR=/path/to/folder)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = process.env.LAB_DIR || path.resolve(root, '..', '..'); // portfolio/portfolio-main → Desktop/project

const pieces = [
  { from: 'concepts/bloom-zobo/site', to: 'lab/bloom' },
  { from: 'concepts/current-ev/site', to: 'lab/current' },
  { from: 'concepts/mira-film', to: 'lab/mira-film' },
  { from: 'concepts/lagos-after-dark/site', to: 'lab/after-dark' },
  { from: 'apps/vanta-os', to: 'work/vanta-os' },
  // The client store runs in demo mode inside the portfolio: built-in catalogue, no live database.
  { from: 'clients/mb-luxe-collection', to: 'work/mb-luxe', only: ['index.html', 'styles.css', 'store.js', 'config.js', 'images'], config: 'window.MBLUXE = { demo: true };\n' },
];

const skip = /(^|[\\/])(\.git|node_modules)([\\/]|$)|(README\.md|robots\.txt)$|\.(ipynb|py)$/;

for (const piece of pieces) {
  const src = path.join(source, piece.from);
  if (!fs.existsSync(path.join(src, 'index.html'))) {
    console.warn(`skipped ${piece.from}: no index.html in ${src}`);
    continue;
  }
  const dest = path.join(root, 'public', piece.to);
  fs.rmSync(dest, { recursive: true, force: true });
  fs.mkdirSync(dest, { recursive: true });
  const entries = piece.only || fs.readdirSync(src);
  for (const name of entries) {
    const from = path.join(src, name);
    if (!fs.existsSync(from) || skip.test(from)) continue;
    fs.cpSync(from, path.join(dest, name), { recursive: true, filter: (p) => !skip.test(p) });
  }
  if (piece.config) {
    fs.writeFileSync(path.join(dest, 'config.js'), piece.config);
    // Demo copies never carry the client's live database config or admin password.
    const html = path.join(dest, 'index.html');
    fs.writeFileSync(html, fs.readFileSync(html, 'utf8').replace(/<script type="module">[\s\S]*?<\/script>\s*/, ''));
    const js = path.join(dest, 'store.js');
    if (fs.existsSync(js)) fs.writeFileSync(js, fs.readFileSync(js, 'utf8').replace(/const ADMIN_PASSWORD = '[^']*';/, "const ADMIN_PASSWORD = 'demo';"));
  }
  console.log(`synced ${piece.from} → public/${piece.to}/`);
}
