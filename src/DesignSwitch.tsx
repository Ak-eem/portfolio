/**
 * The Light / Dark design switch, shown on both designs.
 * Each design has its own global stylesheet, so switching saves the choice and reloads the page
 * into the other one, rather than stacking both stylesheets on top of each other.
 * A link can force a design: ?design=light or ?design=dark.
 */
export type Design = 'light' | 'dark';

const KEY = 'portfolio-design';

export function pickDesign(): Design {
  const asked = new URLSearchParams(location.search).get('design');
  if (asked === 'light' || asked === 'dark') return asked;
  try { return localStorage.getItem(KEY) === 'dark' ? 'dark' : 'light'; } catch { return 'light'; }
}

export default function DesignSwitch({ current }: { current: Design }) {
  const go = (next: Design) => {
    if (next === current) return;
    try { localStorage.setItem(KEY, next); } catch { /* private mode: the URL still carries it */ }
    const url = new URL(location.href);
    url.searchParams.set('design', next);
    url.hash = '';
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.documentElement.classList.add('ds-leaving');
    setTimeout(() => location.replace(url.toString()), reduce ? 0 : 260);
  };
  return (
    <div className="ds" role="group" aria-label="Choose a design">
      <button type="button" aria-pressed={current === 'light'} onClick={() => go('light')}>Light</button>
      <button type="button" aria-pressed={current === 'dark'} onClick={() => go('dark')}>Dark</button>
    </div>
  );
}
