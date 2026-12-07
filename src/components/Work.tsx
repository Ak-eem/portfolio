import { useEffect, useRef, useState } from 'react';
import { gsap, ScrollTrigger, useGSAP, primeDrawing, traceInto, goTo, getLenis } from '../lib/scroll';
import { projects, type Project, type DrawingId } from '../data/projects';
import { Drawing, SentinelResults } from './Drawings';

type TextView = 'brief' | 'build' | 'hard';
type FigView = 'built' | 'drawing';

const textViews: { id: TextView; label: string }[] = [
  { id: 'brief', label: 'The brief' },
  { id: 'build', label: 'What I built' },
  { id: 'hard', label: 'The hard part' },
];

const fromHash = () => projects.find((p) => `#${p.id}` === window.location.hash)?.id ?? null;

/** The one open project: a short summary, with the long writing and the drawing a tap away. */
function Case({ project, onClose }: { project: Project; onClose: () => void }) {
  const root = useRef<HTMLElement>(null);
  const [text, setText] = useState<TextView>('brief');
  const [fig, setFig] = useState<FigView>('built');

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from(root.current, { opacity: 0, y: 24, duration: 0.6, ease: 'expo.out' });
    });
    return () => mm.revert();
  }, { scope: root });

  // Trace whichever figure has just been shown. Results charts count as drawings too.
  useGSAP(() => {
    const el = root.current!.querySelector(fig === 'drawing' ? '.fig-a' : '.fig-b')!;
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const els = primeDrawing(el);
      if (els.length) traceInto(gsap.timeline(), els, 0, 1.4);
    });
    return () => mm.revert();
  }, { scope: root, dependencies: [fig], revertOnUpdate: true });

  return (
    <article className="case" id={project.id} ref={root} tabIndex={-1} aria-labelledby={`${project.id}-title`}>
      <header className="case-head">
        <div>
          <p className="case-role mono"><span className="dot" aria-hidden="true" />{project.kind}</p>
          <h3 className="case-title" id={`${project.id}-title`}>{project.name}</h3>
          <p className="case-lede">{project.lede}</p>
        </div>
        <button type="button" className="btn-line case-close" onClick={onClose}>Close <span aria-hidden="true">×</span></button>
      </header>

      <div className="case-body">
        <div className="case-text">
          <div className="seg mono" role="group" aria-label="About this project">
            {textViews.map((v) => (
              <button type="button" key={v.id} aria-pressed={text === v.id} onClick={() => setText(v.id)}>{v.label}</button>
            ))}
          </div>
          <p className="case-copy" aria-live="polite">{project[text]}</p>
          {project.stats && (
            <dl className="case-stats">
              {project.stats.map((s) => (
                <div key={s.label}><dt className="mono">{s.label}</dt><dd>{s.value}</dd></div>
              ))}
            </dl>
          )}
          <p className="case-role mono">{project.role}</p>
          <ul className="stack mono" aria-label="Stack">
            {project.stack.map((s) => <li key={s}>{s}</li>)}
          </ul>
          {project.links.length > 0 && (
            <div className="case-links">
              {project.links.map((l) => (
                <a key={l.href} className="btn-line" href={l.href} target="_blank" rel="noopener noreferrer">
                  {l.label} <span aria-hidden="true">↗</span>
                </a>
              ))}
            </div>
          )}
        </div>

        <div className="case-figure">
          <div className="seg mono" role="group" aria-label="Figure">
            <button type="button" aria-pressed={fig === 'built'} onClick={() => setFig('built')}>{project.poster ? 'As built' : 'As tested'}</button>
            <button type="button" aria-pressed={fig === 'drawing'} onClick={() => setFig('drawing')}>How it works</button>
          </div>
          <figure className="fig fig-a" hidden={fig !== 'drawing'}>
            <Drawing id={project.id} />
            <figcaption className="sr-only">System drawing of {project.name}</figcaption>
          </figure>
          <figure className="fig fig-b" hidden={fig !== 'built'}>
            {project.poster ? (
              <div className="browser">
                <div className="browser-bar mono" aria-hidden="true">
                  <i /><i /><i /><span>{project.poster.url}</span>
                </div>
                <img src={project.poster.src} alt={project.poster.alt} width={1440} height={900} decoding="async" />
              </div>
            ) : (
              <SentinelResults />
            )}
            <figcaption className="sr-only">{project.poster ? `${project.name} as built` : `${project.name} results`}</figcaption>
          </figure>
        </div>
      </div>
    </article>
  );
}

/** Sheet 02: pick a project. Only the chosen one is written out, which keeps the page short. */
export default function Work() {
  const [picked, setPicked] = useState<DrawingId | null>(fromHash);
  const mounted = useRef(false);
  const project = projects.find((p) => p.id === picked);

  useEffect(() => {
    const onHash = () => { const id = fromHash(); if (id) setPicked(id); };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // The page height just changed: re-measure, then bring the chosen project into view.
  useEffect(() => {
    if (!mounted.current && !picked) { mounted.current = true; return; }
    mounted.current = true;
    const frame = requestAnimationFrame(() => {
      getLenis()?.resize();
      ScrollTrigger.refresh();
      if (picked) goTo(`#${picked}`);
    });
    return () => cancelAnimationFrame(frame);
  }, [picked]);

  const close = () => {
    const id = picked;
    setPicked(null);
    history.replaceState(null, '', '#work');
    requestAnimationFrame(() => document.querySelector<HTMLButtonElement>(`[data-pick="${id}"]`)?.focus());
  };

  return (
    <section className="work sheet" id="work" tabIndex={-1} aria-labelledby="work-title">
      <div className="sheet-head mono">
        <span>DWG. AG-02</span><span className="rule" aria-hidden="true" /><span>Selected work</span>
      </div>
      <div className="proc-intro">
        <h2 id="work-title" className="display">Pick a <em>project</em></h2>
        <p>Tap one to see what it does, how I built it and the hard part.</p>
      </div>
      <ul className="picks">
        {projects.map((p) => (
          <li key={p.id}>
            <button type="button" className="pick" data-pick={p.id} aria-expanded={picked === p.id}
              onClick={() => (picked === p.id ? close() : setPicked(p.id))}>
              <span className="pick-media">
                {p.poster
                  ? <img src={p.poster.src} alt="" width={1440} height={900} loading="lazy" decoding="async" />
                  : <span className="pick-stat">{p.stats?.[0].value}<small className="mono">{p.stats?.[0].label}</small></span>}
              </span>
              <span className="pick-name">{p.name}</span>
              <span className="pick-kind mono">{p.kind}</span>
            </button>
          </li>
        ))}
      </ul>
      {project && <Case key={project.id} project={project} onClose={close} />}
    </section>
  );
}
