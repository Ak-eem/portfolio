import { useRef } from 'react';
import { gsap, useGSAP } from '../lib/scroll';

const steps = [
  {
    t: 'Reproduce',
    d: 'On real phones, on real networks: a mid-range Android on patchy 4G, not just the laptop. If I can’t make it fail, I can’t prove it’s fixed.',
  },
  {
    t: 'Instrument',
    d: 'Crash reports, logs and traces on the paths that make money: sign-up, booking, payment, live tracking. The data says where it breaks, not a guess.',
  },
  {
    t: 'Fix the cause',
    d: 'Race conditions, stale state, dropped sockets, slow queries, a provider with no fallback. Fix the root, not the symptom, and ship it carefully.',
  },
  {
    t: 'Hold the line',
    d: 'Tests on the critical paths, alerts that fire before customers notice, and a plain-English note so your team knows exactly what changed.',
  },
];

export default function Procedure() {
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo('.proc-rail i', { scaleX: 0, scaleY: 0 }, {
        scaleX: 1, scaleY: 1, ease: 'none',
        scrollTrigger: { trigger: '.proc-list', start: 'top 75%', end: 'bottom 60%', scrub: true },
      });
      gsap.from('.proc-step', {
        opacity: 0, y: 36, duration: 1, ease: 'expo.out', stagger: 0.12,
        scrollTrigger: { trigger: '.proc-list', start: 'top 78%' },
      });
    });
    return () => mm.revert();
  }, { scope: root });

  return (
    <section className="procedure sheet" id="procedure" ref={root} tabIndex={-1} aria-labelledby="proc-title">
      <div className="sheet-head mono">
        <span>DWG. AG-04</span><span className="rule" aria-hidden="true" /><span>Field procedure</span>
      </div>
      <div className="proc-intro">
        <h2 id="proc-title" className="display">Making apps <em>dependable</em></h2>
        <p>
          Crashes, frozen screens, bookings that don’t confirm, a map that stops moving: all of it is fixable.
          Here is how I make an app dependable, and keep it that way as it grows.
        </p>
      </div>
      <div className="proc-wrap">
        <div className="proc-rail" aria-hidden="true"><i /></div>
        <ol className="proc-list">
          {steps.map((s, i) => (
            <li className="proc-step" key={s.t}>
              <span className="proc-no mono">{String(i + 1).padStart(2, '0')}</span>
              <h3>{s.t}</h3>
              <p>{s.d}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
