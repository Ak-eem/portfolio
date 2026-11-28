import { handleAnchor } from '../lib/scroll';
import { site, lastSheet } from '../data/site';

export default function Footer() {
  return (
    <footer className="site-footer mono">
      <dl className="foot-block">
        <div><dt>Project</dt><dd>Portfolio — drawing set</dd></div>
        <div><dt>Drawn by</dt><dd>{site.name}</dd></div>
        <div><dt>Sheets</dt><dd>00 — {lastSheet}</dd></div>
        <div><dt>Rev.</dt><dd>04 · {new Date().getFullYear()}</dd></div>
      </dl>
      <a className="to-top" href="#top" onClick={handleAnchor}>Back to cover ↑</a>
    </footer>
  );
}
