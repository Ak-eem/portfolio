import { Fragment, useRef } from 'react';
import { gsap, useGSAP } from '../lib/scroll';
import Toolchain from './Toolchain';

const before = 'Software should work long after the demo. I build the version that';
const circled = 'still works';
const after = 'on a Friday night, on a bad network, with real customers on the other end.';

const facts = [
  { k: 'Now', v: 'Founder & Lead Engineer, Mira', d: 'An AI customer-service platform: grounded answers, live stock, orders in chat, WhatsApp and web.' },
  { k: 'Practice', v: 'Product, applied AI, real time', d: 'From the database schema to the last pixel of the interface, and the on-call fix after launch.' },
  { k: 'Based', v: 'Lagos · WAT, UTC+1', d: 'Building for networks and phones as they really are, for teams anywhere.' },
];

const spec = [
  { area: 'Languages', tools: 'TypeScript · JavaScript · Python · SQL · HTML · CSS' },
  { area: 'Product engineering', tools: 'React · Next.js · Node.js · Tailwind CSS · Vite' },
  { area: 'Data & backend', tools: 'Supabase · PostgreSQL with row-level security · Firebase · Flask · REST APIs' },
  { area: 'Applied AI', tools: 'Groq · Gemini · OpenRouter · grounded assistants · retrieval · provider failover' },
  { area: 'Real time & automation', tools: 'Socket.IO · WhatsApp Cloud API · Playwright · background daemons · scheduled jobs' },
  { area: 'Data science', tools: 'scikit-learn · pandas · NumPy · Jupyter · Colab · walk-forward validation' },
  { area: 'Interface & motion', tools: 'Mobile-first UI · GSAP · Canvas · Web Speech API · scroll storytelling' },
  { area: 'Ship & operate', tools: 'Vercel · GitHub · GitHub Pages · Paystack · alerts & monitoring' },
];

function Words({ text }: { text: string }) {
  const words = text.split(' ');
  return (
    <>
      {words.map((w, i) => (
        <Fragment key={i}><span className="w">{w}</span>{i < words.length - 1 ? ' ' : ''}</Fragment>
      ))}
    </>
  );
}

export default function Brief() {
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo('.statement .w', { opacity: 0.16 }, {
        opacity: 1, ease: 'none', stagger: 0.1,
        scrollTrigger: { trigger: '.statement', start: 'top 82%', end: 'bottom 45%', scrub: true },
      });
      gsap.fromTo('.circle-mark path', { strokeDashoffset: 1 }, {
        strokeDashoffset: 0, ease: 'power2.inOut',
        scrollTrigger: { trigger: '.statement', start: 'top 55%', end: 'center 40%', scrub: true },
      });
      gsap.from('.fact', {
        y: 28, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.1,
        scrollTrigger: { trigger: '.facts', start: 'top 85%' },
      });
      gsap.from('.spec-row', {
        opacity: 0, x: -12, duration: 0.7, ease: 'power3.out', stagger: 0.06,
        scrollTrigger: { trigger: '.spec', start: 'top 85%' },
      });
    });
    return () => mm.revert();
  }, { scope: root });

  return (
    <section className="brief sheet" id="brief" ref={root} tabIndex={-1} aria-labelledby="brief-title">
      <div className="sheet-head mono">
        <span>DWG. AG-01</span><span className="rule" aria-hidden="true" /><span>Brief</span>
      </div>
      <h2 id="brief-title" className="sr-only">Brief</h2>

      <p className="statement">
        <Words text={before} />{' '}
        <span className="circled">
          <Words text={circled} />
          <svg className="circle-mark" viewBox="0 0 300 100" preserveAspectRatio="none" aria-hidden="true">
            <path pathLength={1} d="M150 8C70 6 10 22 8 50c-2 30 70 44 150 42 80-2 136-16 134-46C290 18 220 4 120 10 96 12 74 16 60 22" />
          </svg>
        </span>{' '}
        <Words text={after} />
      </p>

      <div className="facts">
        {facts.map((f) => (
          <div className="fact" key={f.k}>
            <p className="mono fact-k">{f.k}</p>
            <p className="fact-v">{f.v}</p>
            <p className="fact-d">{f.d}</p>
          </div>
        ))}
      </div>

      <Toolchain />

      <div className="spec">
        <p className="mono spec-title">Spec sheet: in detail</p>
        <dl>
          {spec.map((s, i) => (
            <div className="spec-row" key={s.area}>
              <dt><span className="mono">{String(i + 1).padStart(2, '0')}</span>{s.area}</dt>
              <dd>{s.tools}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
