/**
 * The Light / Dark design switch, shown on both designs: a glass pill that refracts the page behind it,
 * with a bead that slides to your choice. Pressing squishes the pill and it springs back.
 * Each design has its own global stylesheet, so switching saves the choice and reloads the page
 * into the other one, rather than stacking both stylesheets. A link can force one: ?design=light or ?design=dark.
 */
import { useRef, useState } from 'react';

export type Design = 'light' | 'dark';

const KEY = 'portfolio-design';

export function pickDesign(): Design {
  const asked = new URLSearchParams(location.search).get('design');
  if (asked === 'light' || asked === 'dark') return asked;
  try { return localStorage.getItem(KEY) === 'dark' ? 'dark' : 'light'; } catch { return 'light'; }
}

/* The lens: a displacement map whose red channel runs left to right and green top to bottom,
   flattened to neutral grey in the middle, so only the rim bends what is behind it. */
const MAP = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 60"><defs>
    <linearGradient id="r" x1="0" x2="1"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#f00"/></linearGradient>
    <linearGradient id="g" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#0f0"/></linearGradient>
    <filter id="b"><feGaussianBlur stdDeviation="7"/></filter></defs>
    <rect width="200" height="60" fill="url(#r)"/><rect width="200" height="60" fill="url(#g)" style="mix-blend-mode:screen"/>
    <rect x="16" y="13" width="168" height="34" rx="17" fill="#808000" filter="url(#b)"/></svg>`,
)}`;

export default function DesignSwitch({ current }: { current: Design }) {
  const [on, setOn] = useState<Design>(current);
  const pill = useRef<HTMLDivElement>(null);

  const squish = () => {
    const el = pill.current; if (!el) return;
    el.classList.remove('is-squish'); void el.offsetWidth; el.classList.add('is-squish');
  };

  const go = (next: Design) => {
    squish();
    if (next === current) return;
    setOn(next);
    try { localStorage.setItem(KEY, next); } catch { /* private mode: the URL still carries it */ }
    const url = new URL(location.href);
    url.searchParams.set('design', next);
    url.hash = '';
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Let the bead land and the pill settle before the page changes
    setTimeout(() => { document.documentElement.classList.add('ds-leaving'); }, reduce ? 0 : 380);
    setTimeout(() => location.replace(url.toString()), reduce ? 0 : 620);
  };

  return (
    <>
      <svg className="ds-defs" aria-hidden="true" focusable="false">
        <filter id="ds-glass" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feImage href={MAP} x="0" y="0" width="100%" height="100%" preserveAspectRatio="none" result="map" />
          <feDisplacementMap in="SourceGraphic" in2="map" scale="26" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      <div className="ds" ref={pill} data-on={on} role="group" aria-label="Choose a design" onAnimationEnd={(e) => e.currentTarget.classList.remove('is-squish')}>
        <span className="ds__bead" aria-hidden="true" />
        <button type="button" aria-pressed={on === 'light'} onClick={() => go('light')}>Light</button>
        <button type="button" aria-pressed={on === 'dark'} onClick={() => go('dark')}>Dark</button>
      </div>
    </>
  );
}
