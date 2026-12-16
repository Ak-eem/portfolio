import { useRef } from 'react';
import { gsap, useGSAP } from '../lib/scroll';
import { lab } from '../data/lab';

export default function Lab() {
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.utils.toArray<HTMLElement>('.lab-card').forEach((card) => {
        gsap.fromTo(card.querySelector('.lab-media'), { clipPath: 'inset(12% 8% 12% 8%)' }, {
          clipPath: 'inset(0% 0% 0% 0%)', ease: 'none',
          scrollTrigger: { trigger: card, start: 'top 92%', end: 'top 45%', scrub: true },
        });
        gsap.fromTo(card.querySelector('.lab-media img'), { scale: 1.18 }, {
          scale: 1, ease: 'none',
          scrollTrigger: { trigger: card, start: 'top bottom', end: 'bottom top', scrub: true },
        });
      });
    });
    return () => mm.revert();
  }, { scope: root });

  return (
    <section className="lab sheet" id="lab" ref={root} tabIndex={-1} aria-labelledby="lab-title">
      <div className="sheet-head mono">
        <span>DWG. AG-03</span><span className="rule" aria-hidden="true" /><span>Lab · self-initiated</span>
      </div>
      <div className="lab-intro">
        <h2 id="lab-title" className="display">Lab</h2>
        <p>
          Concept pieces where I explore product design, motion and storytelling.
          Each one is a working build. Open it on your phone.
        </p>
      </div>

      <ol className="lab-grid">
        {lab.map((p, i) => (
          <li className={`lab-card${i === 0 || (i === lab.length - 1 && i % 2 === 1) ? ' is-lead' : ''}`} key={p.slug}>
            <a href={`lab/${p.slug}/index.html`} target="_blank" rel="noopener" aria-label={`${p.title}: ${p.kind}. Opens in a new tab.`}>
              <div className="lab-media">
                <img src={p.poster} alt="" width={1440} height={900} loading="lazy" decoding="async" />
                <span className="lab-open mono" aria-hidden="true">Open ↗</span>
              </div>
              <div className="lab-meta">
                <p className="mono lab-no">{p.no} · {p.kind}</p>
                <h3>{p.title}</h3>
                <p className="lab-line">{p.line}</p>
                <ul className="mono lab-tags">{p.tags.map((t) => <li key={t}>{t}</li>)}</ul>
              </div>
            </a>
          </li>
        ))}
      </ol>
    </section>
  );
}
