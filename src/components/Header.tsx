import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import { gsap, ScrollTrigger, useGSAP, handleAnchor, getLenis, goTo } from '../lib/scroll';
import { sheets, lastSheet, site } from '../data/site';

function useLagosTime() {
  const fmt = () =>
    new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Lagos', hour: '2-digit', minute: '2-digit', hour12: false })
      .format(new Date());
  const [time, setTime] = useState(fmt);
  useEffect(() => {
    const id = window.setInterval(() => setTime(fmt()), 15000);
    return () => window.clearInterval(id);
  }, []);
  return time;
}

/** Which sheet is under the header right now. */
function useCurrentSheet() {
  const [current, setCurrent] = useState<(typeof sheets)[number]>(sheets[0]);
  useEffect(() => {
    const triggers = sheets.map((s) => {
      const el = document.getElementById(s.id);
      if (!el) return null;
      return ScrollTrigger.create({
        trigger: el,
        start: 'top 45%',
        end: 'bottom 45%',
        onToggle: (self) => { if (self.isActive) setCurrent(s); },
      });
    });
    return () => triggers.forEach((t) => t?.kill());
  }, []);
  return current;
}

export default function Header() {
  const ref = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const time = useLagosTime();
  const current = useCurrentSheet();

  // Publish the header height so sections and anchors can clear it.
  useEffect(() => {
    const el = ref.current!;
    const publish = () => document.documentElement.style.setProperty('--header-h', `${el.offsetHeight}px`);
    publish();
    const observer = new ResizeObserver(publish);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Progress hairline along the bottom of the header.
  useGSAP(() => {
    gsap.fromTo('.progress', { scaleX: 0 }, {
      scaleX: 1, ease: 'none',
      scrollTrigger: { start: 0, end: 'max', scrub: true },
    });
  }, { scope: ref });

  // Menu: lock scrolling, close on Escape, return focus to the button.
  useEffect(() => {
    const lenis = getLenis();
    if (!open) { lenis?.start(); document.documentElement.classList.remove('menu-open'); return; }
    lenis?.stop();
    document.documentElement.classList.add('menu-open');
    menuRef.current?.querySelector<HTMLAnchorElement>('a')?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setOpen(false); buttonRef.current?.focus(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const jump = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const hash = e.currentTarget.getAttribute('href')!;
    setOpen(false);
    // Let the menu start closing and scrolling unlock before moving.
    requestAnimationFrame(() => requestAnimationFrame(() => goTo(hash)));
  };

  return (
    <>
      <header className="site-header" ref={ref}>
        <a className="mark" href="#top" onClick={handleAnchor} aria-label={`${site.name}, back to the cover`}>
          <span className="mark-box" aria-hidden="true">AG</span>
          <span className="mark-name">{site.name}</span>
        </a>
        <p className="sheet-now mono" aria-live="off">
          <span className="sheet-no">{current.no}</span>
          <span className="sheet-of">/ {lastSheet}</span>
          <span className="sheet-label">{current.label}</span>
        </p>
        <div className="header-end">
          <p className="clock mono"><span className="pulse" aria-hidden="true" />Lagos {time}</p>
          <button
            ref={buttonRef}
            className="menu-button mono"
            type="button"
            aria-expanded={open}
            aria-controls="sheet-index"
            onClick={() => setOpen((o) => !o)}
          >
            <span className="menu-word">{open ? 'Close' : 'Index'}</span>
            <span className={`menu-icon${open ? ' is-open' : ''}`} aria-hidden="true"><i /><i /></span>
          </button>
        </div>
        <div className="progress" aria-hidden="true" />
      </header>

      <div
        id="sheet-index"
        className={`sheet-index${open ? ' is-open' : ''}`}
        ref={menuRef}
        role="dialog"
        aria-modal="true"
        aria-label="Sheet index"
        inert={!open}
      >
        <nav aria-label="Sections">
          <ol>
            {sheets.map((s, i) => (
              <li key={s.id} style={{ '--i': i } as CSSProperties}>
                <a href={`#${s.id}`} onClick={jump} aria-current={current.id === s.id ? 'true' : undefined}>
                  <span className="mono">{s.no}</span>
                  <span className="index-label">{s.label}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <div className="index-foot mono">
          <span>{site.role}</span>
          <a href={site.github} target="_blank" rel="noopener noreferrer">GitHub ↗</a>
        </div>
      </div>
    </>
  );
}
