import { useRef } from 'react';
import { gsap, useGSAP, handleAnchor } from '../lib/scroll';
import { site, stats } from '../data/site';

/** The work stands in for a portrait: three real screens, newest on top. */
const shots = [
  { id: 'vanta', src: '/work/vanta-os.webp' },
  { id: 'mbluxe', src: '/work/mbluxe.webp' },
  { id: 'mira', src: '/work/mira.webp' },
];

/**
 * Sheet 00, the cover. The name arrives as an outline, then fills in like ink;
 * a plotter line sweeps the grid once.
 */
export default function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
      tl.from('.hero-grid', { opacity: 0, duration: 1.2, ease: 'none' }, 0)
        .fromTo('.plotter', { yPercent: 0, opacity: 1 }, { yPercent: 100, duration: 1.6, ease: 'power2.inOut' }, 0.15)
        .to('.plotter', { opacity: 0, duration: 0.3 }, 1.6)
        .from('.name-line .outline', { yPercent: 135, duration: 1.1, stagger: 0.1 }, 0.25)
        .fromTo('.name-line .fill', { clipPath: 'inset(-30% 100% -30% 0)' }, { clipPath: 'inset(-30% 0% -30% 0)', duration: 1.4, stagger: 0.12, ease: 'power3.inOut' }, 0.9)
        .from('.hero-fade', { y: 16, opacity: 0, duration: 0.9, stagger: 0.08 }, 1.1);

      // Leaving the cover: the name drifts up and dims; the grid recedes.
      gsap.timeline({
        scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true },
      })
        .to('.hero-name', { yPercent: -18, opacity: 0.25, ease: 'none' }, 0)
        .to('.hero-grid', { scale: 1.08, opacity: 0.4, ease: 'none' }, 0);
    });
    return () => mm.revert();
  }, { scope: root });

  return (
    <section className="hero sheet" id="top" ref={root} tabIndex={-1} aria-labelledby="hero-title">
      <div className="hero-grid" aria-hidden="true" />
      <div className="plotter" aria-hidden="true" />

      <div className="hero-name">
        <h1 id="hero-title" className="sr-only">{site.name}, {site.role}</h1>
        <div className="name-line" aria-hidden="true">
          <span className="outline">{site.first}</span>
          <span className="fill">{site.first}</span>
        </div>
        <div className="name-line is-italic" aria-hidden="true">
          <span className="outline">{site.last}</span>
          <span className="fill">{site.last}</span>
        </div>
      </div>

      <div className="hero-shots hero-fade" aria-hidden="true">
        {shots.map((s, i) => (
          <a key={s.id} href={`#${s.id}`} onClick={handleAnchor} tabIndex={-1} className={`shot shot-${i}`}>
            <img src={s.src} alt="" width={1440} height={900} decoding="async" />
          </a>
        ))}
        <span className="shot-badge mono"><span className="pulse" aria-hidden="true" />Available for projects</span>
      </div>

      <div className="hero-foot">
        <p className="hero-role mono hero-fade"><span className="dot" aria-hidden="true" />Web &amp; app developer · {site.city}</p>
        <p className="hero-lede hero-fade">
          I design and build websites and apps for businesses, from online stores to AI customer service.
          Founder and lead engineer at Mira.
        </p>
        <dl className="hero-stats hero-fade">
          {stats.map((s) => (
            <div key={s.label}><dd>{s.value}</dd><dt className="mono">{s.label}</dt></div>
          ))}
        </dl>
        <div className="hero-actions hero-fade">
          <a className="btn-solid" href="#work" onClick={handleAnchor}>See my work</a>
          {site.whatsapp && (
            <a className="btn-line" href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noopener noreferrer">
              Message me on WhatsApp
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
