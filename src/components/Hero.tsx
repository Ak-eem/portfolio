import { useEffect, useRef } from 'react';
import { gsap, useGSAP, handleAnchor } from '../lib/scroll';
import { site, lastSheet } from '../data/site';

/**
 * Sheet 00, the cover. The name arrives as an outline, then fills in like ink;
 * a plotter line sweeps the grid once. On a mouse, a coordinate readout follows the pointer.
 */
export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const readout = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
      tl.from('.hero-grid', { opacity: 0, duration: 1.2, ease: 'none' }, 0)
        .from('.reg', { scale: 0, opacity: 0, duration: 0.8, stagger: 0.06 }, 0.1)
        .fromTo('.plotter', { yPercent: 0, opacity: 1 }, { yPercent: 100, duration: 1.6, ease: 'power2.inOut' }, 0.15)
        .to('.plotter', { opacity: 0, duration: 0.3 }, 1.6)
        .from('.name-line .outline', { yPercent: 105, duration: 1.1, stagger: 0.1 }, 0.25)
        .fromTo('.name-line .fill', { clipPath: 'inset(-30% 100% -30% 0)' }, { clipPath: 'inset(-30% 0% -30% 0)', duration: 1.4, stagger: 0.12, ease: 'power3.inOut' }, 0.9)
        .from('.dim-line', { scaleX: 0, duration: 1, ease: 'power3.inOut' }, 0.6)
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

  // Pointer readout: transform-only, batched to animation frames, fine pointers only.
  useEffect(() => {
    const el = root.current!;
    const r = readout.current!;
    if (!matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return;
    let frame = 0;
    let x = 0;
    let y = 0;
    const paint = () => {
      frame = 0;
      r.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      r.dataset.x = String(Math.round(x)).padStart(4, '0');
      r.dataset.y = String(Math.round(y)).padStart(4, '0');
    };
    const move = (e: PointerEvent) => {
      const b = el.getBoundingClientRect();
      x = e.clientX - b.left;
      y = e.clientY - b.top;
      el.classList.add('is-pointing');
      if (!frame) frame = requestAnimationFrame(paint);
    };
    const leave = () => el.classList.remove('is-pointing');
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section className="hero sheet" id="top" ref={root} tabIndex={-1} aria-labelledby="hero-title">
      <div className="hero-grid" aria-hidden="true" />
      <div className="plotter" aria-hidden="true" />
      <span className="reg reg-tl" aria-hidden="true" />
      <span className="reg reg-tr" aria-hidden="true" />
      <span className="reg reg-bl" aria-hidden="true" />
      <span className="reg reg-br" aria-hidden="true" />
      <div className="readout mono" ref={readout} aria-hidden="true" />

      <div className="hero-top mono hero-fade">
        <span>DWG. AG-00 — Cover sheet</span>
        <span className="hide-sm">{site.coords}</span>
      </div>

      <div className="hero-name">
        <div className="dim-line mono" aria-hidden="true"><span>1 : 1</span></div>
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

      <div className="hero-foot">
        <div className="hero-statement">
          <p className="hero-role mono hero-fade"><span className="dot" aria-hidden="true" />Founder &amp; Lead Engineer at Mira</p>
          <p className="hero-lede hero-fade">
            I design and build software people depend on: AI products, real-time systems and the interfaces on top.
            Built to stay fast and reliable when real customers show up.
          </p>
          <a className="scroll-cue mono hero-fade" href="#brief" onClick={handleAnchor}>
            <span className="cue-line" aria-hidden="true" /> Begin · 00 / {lastSheet}
          </a>
        </div>

        <dl className="title-block mono hero-fade">
          <div><dt>Drawn by</dt><dd>{site.name}</dd></div>
          <div><dt>Role</dt><dd>Founder &amp; Lead Engineer, Mira</dd></div>
          <div><dt>Based</dt><dd>{site.city}</dd></div>
          <div><dt>Practice</dt><dd>Product · Applied AI · Real time</dd></div>
          <div className="tb-status"><dt>Status</dt><dd><span className="pulse" aria-hidden="true" />Open to new work</dd></div>
        </dl>
      </div>
    </section>
  );
}
