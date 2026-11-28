import { useRef } from 'react';
import { gsap, useGSAP } from '../lib/scroll';
import { site } from '../data/site';

export default function Contact() {
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from('.contact-line > span', {
        yPercent: 105, duration: 1.1, ease: 'expo.out', stagger: 0.08,
        scrollTrigger: { trigger: '.contact-title', start: 'top 85%' },
      });
      gsap.from('.contact-actions > *', {
        y: 20, opacity: 0, duration: 0.8, ease: 'expo.out', stagger: 0.08,
        scrollTrigger: { trigger: '.contact-actions', start: 'top 92%' },
      });
    });
    return () => mm.revert();
  }, { scope: root });

  const wa = site.whatsapp
    ? `https://wa.me/${site.whatsapp}?text=${encodeURIComponent('Hi Akeem, I saw your portfolio.')}`
    : '';

  return (
    <section className="contact sheet" id="contact" ref={root} tabIndex={-1} aria-labelledby="contact-title">
      <div className="sheet-head mono">
        <span>DWG. AG-08</span><span className="rule" aria-hidden="true" /><span>Contact</span>
      </div>
      <h2 className="contact-title display" id="contact-title">
        <span className="contact-line"><span>Let’s build</span></span>
        <span className="contact-line"><span>the version</span></span>
        <span className="contact-line"><span>that <em>holds up.</em></span></span>
      </h2>
      <div className="contact-row">
        <p className="contact-copy">
          Launching something new, or making a live product faster and more reliable? Tell me what you’re
          working on, and I’ll tell you plainly what it takes.
        </p>
        <div className="contact-actions">
          {site.email && (
            <a className="btn-solid" href={`mailto:${site.email}`}>Email me <span aria-hidden="true">→</span></a>
          )}
          {wa && (
            <a className={site.email ? 'btn-line' : 'btn-solid'} href={wa} target="_blank" rel="noopener noreferrer">
              WhatsApp <span aria-hidden="true">↗</span>
            </a>
          )}
          <a className={site.email || wa ? 'btn-line' : 'btn-solid'} href={site.github} target="_blank" rel="noopener noreferrer">
            GitHub <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
    </section>
  );
}
