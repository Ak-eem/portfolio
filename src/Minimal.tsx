/**
 * The minimal portfolio: a calm frame so the work is the loudest thing on the page.
 * Same data as the drawing-set version (src/data), so every claim stays traceable.
 */
import { useEffect } from 'react';
import Lenis from 'lenis';
import { site, stats } from './data/site';
import { projects, type Project } from './data/projects';
import { lab } from './data/lab';
import { toolchain } from './data/stack';
import Snow from './Snow';
import { Countdown, useOfferLeft, shortLeft } from './Countdown';

const wa = site.whatsapp ? `https://wa.me/${site.whatsapp}?text=${encodeURIComponent('Hi Akeem, I saw your portfolio and I have a project in mind.')}` : '';
const isExternal = (href: string) => /^https?:/.test(href);

/* Three projects get the full treatment, so nobody has to scroll through six big ones:
   a client redesign, my own product, and the award winner. The rest sit in a compact row. */
const byId = (id: string) => projects.find((p) => p.id === id)!;
const FEATURED = ['mbluxe', 'mira', 'hop'].map(byId);
const MORE = ['teb', 'vanta', 'sentinel'].map(byId);

const SERVICES = [
  { title: 'Website redesigns', line: 'A site that looks like your business, loads fast on a phone and turns visitors into messages.', proof: 'MB Luxé, TEB Solar' },
  { title: 'Web apps and AI tools', line: 'From the interface to the database: dashboards, booking flows and assistants that answer from your own data.', proof: 'Mira, Hop' },
  { title: 'WhatsApp-first ordering', line: 'Carts, quotes and orders that land in WhatsApp, where your customers already are.', proof: 'MB Luxé, TEB Solar, Mira' },
  { title: 'Security testing', line: 'I test your site or app the way an attacker would, with Kali Linux, then help you fix what I find.', proof: 'See the audit of my own platform below' },
];

/* December 2026 offer: the same price and terms Akeem quotes clients on WhatsApp */
const OFFER_INCLUDES = [
  'Your own design, built with your photos and prices',
  'A WhatsApp order button on every product',
  'Fast and easy to use on phones',
  'Your address, opening hours and directions',
  'Live on your own web address',
];
const waOffer = site.whatsapp ? `https://wa.me/${site.whatsapp}?text=${encodeURIComponent('Hi Akeem, I saw your December website offer and I’m interested.')}` : '';

/* The same tools list as the dark design (src/data/stack.ts), so the two never drift apart */
const TOOLS = toolchain.flat();

/* Security testing: what I check, and an audit of my own platform (the same facts as the dark design's Security section) */
const CHECKS = [
  { t: 'Sign-in and sessions', d: 'Who gets in, how long they stay signed in, and what happens after they leave.' },
  { t: 'Access to records', d: 'Whether one user can reach another user’s data by changing an ID or a link.' },
  { t: 'Separation between businesses', d: 'Where several customers share one system, each stays fenced off.' },
  { t: 'Injection', d: 'Whether typed input can become database queries, commands or AI instructions.' },
  { t: 'Payments and orders', d: 'Whether a price, a status or a step in the flow can be skipped or altered.' },
];
const FINDINGS = [
  { t: 'Prompt injection', d: 'Resisted' },
  { t: 'Cross-business data exposure', d: 'Resisted' },
  { t: 'SQL injection', d: 'Mitigated with parameterised queries' },
];

/* A small card for the rest: picture, name, one line, the links, and the case study folded */
function SmallCard({ p }: { p: Project }) {
  const live = p.links[0];
  return (
    <article className="m-more__card reveal">
      <a className="m-more__media" href={live ? live.href : `#more-case-${p.id}`} {...(live && isExternal(live.href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})} aria-label={`${p.name}: ${live ? live.label : 'read the case study'}`}>
        {p.poster
          ? <img src={p.poster.src} alt={p.poster.alt} width={1440} height={900} loading="lazy" decoding="async" />
          : <span className="m-more__fig" aria-hidden="true"><b>{p.stats?.[0]?.value}</b>{p.stats?.[0]?.label}</span>}
      </a>
      <p className="m-meta">{p.kind}</p>
      <h3>{p.name}</h3>
      <p className="m-more__lede">{p.lede}</p>
      {live && <a className="m-link" href={live.href} {...(isExternal(live.href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{live.label}</a>}
      <details className="m-case" id={`more-case-${p.id}`}>
        <summary>Read the case study</summary>
        <div className="m-case__body">
          <h4>The brief</h4><p>{p.brief}</p>
          <h4>How it’s built</h4><p>{p.build}</p>
          <h4>The hard part</h4><p>{p.hard}</p>
          <p className="m-case__stack">{p.stack.join(', ')}</p>
        </div>
      </details>
    </article>
  );
}

function Card({ p, i }: { p: Project; i: number }) {
  const live = p.links[0];
  return (
    <article className="m-work__item reveal" id={`work-${p.id}`}>
      <a className="m-work__media" href={live ? live.href : `#case-${p.id}`} {...(live && isExternal(live.href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})} aria-label={`${p.name}: ${live ? live.label : 'read the case study'}`}>
        {p.poster
          ? <img src={p.poster.src} alt={p.poster.alt} width={1440} height={900} loading={i < 2 ? 'eager' : 'lazy'} decoding="async" />
          : <div className="m-work__figures" aria-hidden="true">{(p.stats || []).map((s) => <span key={s.label}><b>{s.value}</b>{s.label}</span>)}</div>}
      </a>
      <div className="m-work__text">
        <p className="m-meta"><span>{String(i + 1).padStart(2, '0')}</span><span>{p.kind}</span></p>
        <h3>{p.name}</h3>
        <p className="m-work__lede">{p.lede}</p>
        <div className="m-work__links">
          {p.links.map((l) => (
            <a key={l.href} className="m-link" href={l.href} {...(isExternal(l.href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{l.label}</a>
          ))}
        </div>
        <details className="m-case" id={`case-${p.id}`}>
          <summary>Read the case study</summary>
          <div className="m-case__body">
            <p className="m-meta">{p.role}</p>
            <h4>The brief</h4><p>{p.brief}</p>
            <h4>How it’s built</h4><p>{p.build}</p>
            <h4>The hard part</h4><p>{p.hard}</p>
            {p.stats && <dl className="m-case__stats">{p.stats.map((s) => <div key={s.label}><dt>{s.value}</dt><dd>{s.label}</dd></div>)}</dl>}
            <p className="m-case__stack">{p.stack.join(', ')}</p>
          </div>
        </details>
      </div>
    </article>
  );
}

export default function Minimal() {
  const ms = useOfferLeft();
  const offerOn = ms > 0;
  useEffect(() => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Smooth wheel scrolling on mouse and trackpad; phones keep their own native scrolling
    let lenis: Lenis | null = null, raf = 0;
    if (!reduce && matchMedia('(pointer: fine)').matches) {
      lenis = new Lenis({ lerp: 0.11, anchors: { offset: -72 } });
      const loop = (t: number) => { lenis!.raf(t); raf = requestAnimationFrame(loop); };
      raf = requestAnimationFrame(loop);
    }
    // Sections fade up once as they arrive; visible by default without scripting
    const els = document.querySelectorAll('.reveal');
    document.documentElement.classList.add('js-reveal');
    const io = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    els.forEach((el) => io.observe(el));
    return () => { io.disconnect(); cancelAnimationFrame(raf); lenis?.destroy(); };
  }, []);

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      {offerOn && <p className="m-strip"><span>December offer: a business website for <b>₦100,000</b></span><span className="m-strip__left">{shortLeft(ms)}</span><a href="#offer">See the offer</a></p>}
      <header className="m-head">
        <a className="m-name" href="#top">{site.first} {site.last}</a>
        <nav className="m-nav" aria-label="Sections">
          <a href="#work">Work</a>{offerOn && <a href="#offer">Offer</a>}<a href="#security">Security</a><a href="#lab">Lab</a><a href="#about">About</a>
        </nav>
        <a className="m-btn m-btn--small" href="#contact">Hire me</a>
      </header>

      <main id="main">
        <section className="m-hero" id="top" aria-labelledby="m-hero-title">
          <Snow />
          <p className="m-meta reveal">{site.city}</p>
          <h1 id="m-hero-title" className="reveal">I design and build websites and products for businesses in Nigeria.</h1>
          <p className="m-hero__line reveal">Founder of Mira, an AI front desk for businesses. Team leader on Hop, 1st place in the Claude Builder Club challenge at Miva, 2026.</p>
          <div className="m-hero__actions reveal">
            <a className="m-btn" href="#work">See my work</a>
            {wa && <a className="m-btn m-btn--quiet" href={wa} target="_blank" rel="noopener noreferrer">Message me on WhatsApp</a>}
          </div>
          <dl className="m-stats reveal">
            {stats.map((s) => <div key={s.label}><dt>{s.value}</dt><dd>{s.label}</dd></div>)}
          </dl>
        </section>

        {offerOn && (
        <section className="m-section m-offer" id="offer" aria-labelledby="m-offer-title">
          <div className="m-section__head reveal">
            <h2 id="m-offer-title">December offer</h2>
            <p>For small businesses that want a proper website before the new year.</p>
          </div>
          <div className="m-offer__grid">
            <div className="m-offer__price reveal">
              <p className="m-offer__label">A full business website</p>
              <p className="m-offer__amount">₦100,000</p>
              <p className="m-offer__was">Usually ₦200,000 to ₦300,000.</p>
              <Countdown ms={ms} />
              <p className="m-offer__alt">Just starting out? A one-page site with your 10 best items is ₦80,000.</p>
              {waOffer && <a className="m-btn m-offer__cta" href={waOffer} target="_blank" rel="noopener noreferrer">Ask about the December price</a>}
            </div>
            <div className="m-offer__details reveal">
              <h3>What you get</h3>
              <ul className="m-offer__list">{OFFER_INCLUDES.map((t) => <li key={t}>{t}</li>)}</ul>
              <h3>How payment works</h3>
              <p>Half to start, half when the site goes live. Your web address costs about ₦10,000 to ₦20,000 a year and is registered in your name, so you own it. After launch, changes and updates are a small monthly maintenance fee.</p>
            </div>
          </div>
        </section>
        )}

        <section className="m-section" id="work" aria-labelledby="m-work-title">
          <div className="m-section__head reveal">
            <h2 id="m-work-title">Selected work</h2>
            <p>Three projects in depth. Every one links to the real thing.</p>
          </div>
          <div className="m-work">{FEATURED.map((p, i) => <Card key={p.id} p={p} i={i} />)}</div>
          <div className="m-more">
            <h3 className="m-more__title reveal">More work</h3>
            <div className="m-more__grid">{MORE.map((p) => <SmallCard key={p.id} p={p} />)}</div>
          </div>
        </section>

        <section className="m-section m-services" aria-labelledby="m-services-title">
          <div className="m-section__head reveal"><h2 id="m-services-title">What I can do for you</h2></div>
          <ol className="m-services__list">
            {SERVICES.map((s, i) => (
              <li key={s.title} className="reveal">
                <span className="m-services__n">{String(i + 1).padStart(2, '0')}</span>
                <h3>{s.title}</h3>
                <p>{s.line}</p>
                <p className="m-meta">{s.proof.startsWith('See') ? s.proof : `Like ${s.proof}`}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="m-section m-sec" id="security" aria-labelledby="m-sec-title">
          <div className="m-section__head reveal">
            <h2 id="m-sec-title">Security testing</h2>
            <p>I test the places where customer data meets shared systems, the way an attacker would, using Kali Linux and adversarial scenarios.</p>
          </div>
          <div className="m-sec__grid">
            <ol className="m-sec__checks">
              {CHECKS.map((c) => <li key={c.t} className="reveal"><h3>{c.t}</h3><p>{c.d}</p></li>)}
            </ol>
            <div className="m-sec__report reveal">
              <p className="m-sec__label">Audit of my own production platform</p>
              <dl>{FINDINGS.map((f) => <div key={f.t}><dt>{f.t}</dt><dd>{f.d}</dd></div>)}</dl>
              <p className="m-sec__note">These findings are from my own system, not client engagements.</p>
            </div>
          </div>
        </section>

        <section className="m-section" id="lab" aria-labelledby="m-lab-title">
          <div className="m-section__head reveal">
            <h2 id="m-lab-title">Lab</h2>
            <p>Concept pieces where I try out motion and storytelling. Each one is a working build.</p>
          </div>
          <ul className="m-lab">
            {lab.map((l) => (
              <li key={l.slug} className="reveal">
                <a className="m-lab__card" href={`lab/${l.slug}/index.html`} target="_blank" rel="noopener noreferrer">
                  <span className="m-lab__media"><img src={l.poster} alt="" width={1440} height={900} loading="lazy" decoding="async" /></span>
                  <span className="m-lab__title">{l.title}</span>
                  <span className="m-lab__line">{l.line}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section className="m-section m-about" id="about" aria-labelledby="m-about-title">
          <div className="m-section__head reveal"><h2 id="m-about-title">About</h2></div>
          <div className="m-about__body reveal">
            <p className="m-about__lead">I’m {site.first}, founder and lead engineer of Mira, in {site.city.split(',')[0]}. I work end to end: the interface people touch, the server behind it, and the WhatsApp flow customers already use.</p>
            <p>I build safe by default. Shared databases are fenced with row-level security, AI output is treated as untrusted input, and numbers on my pages are ones you can check.</p>
            <p className="m-meta">Tools I use</p>
            <ul className="m-tools">{TOOLS.map((t) => (
              <li key={t.name}>
                {t.path ? <svg viewBox="0 0 24 24" aria-hidden="true"><path d={t.path} /></svg> : null}
                {t.name}
              </li>
            ))}</ul>
          </div>
        </section>

        <section className="m-contact" id="contact" aria-labelledby="m-contact-title">
          <h2 id="m-contact-title" className="reveal">Have a project? Let’s talk.</h2>
          <div className="m-contact__links reveal">
            {site.email && <a className="m-contact__email" href={`mailto:${site.email}`}>{site.email}</a>}
            {wa && <a className="m-btn" href={wa} target="_blank" rel="noopener noreferrer">Message me on WhatsApp</a>}
          </div>
        </section>
      </main>

      <footer className="m-foot">
        <span>© 2026 {site.name}, {site.city}</span>
        <a href={site.github} target="_blank" rel="noopener noreferrer">GitHub</a>
      </footer>
    </>
  );
}
