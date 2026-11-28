import { useRef } from 'react';
import { gsap, useGSAP, primeDrawing, traceInto } from '../lib/scroll';
import { projects, type Project } from '../data/projects';
import { Drawing, SentinelResults } from './Drawings';

/**
 * One sheet per project. The figure is sticky on wide screens (native, no scroll-jacking):
 * Fig. A, the system drawing, traces itself as you read, then Fig. B, the thing as built, takes over.
 * On phones the two figures simply stack and each traces as it comes into view.
 */
function Case({ project, index }: { project: Project; index: number }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    const el = root.current!;
    const figA = el.querySelector('.fig-a')!;
    const figB = el.querySelector('.fig-b')!;
    const mm = gsap.matchMedia();

    mm.add({
      wide: '(min-width: 1024px) and (prefers-reduced-motion: no-preference)',
      narrow: '(max-width: 1023px) and (prefers-reduced-motion: no-preference)',
    }, (ctx) => {
      const { wide } = ctx.conditions as { wide: boolean; narrow: boolean };
      const aEls = primeDrawing(figA);
      const bEls = project.poster ? [] : primeDrawing(figB);

      gsap.from(el.querySelectorAll('.case-title .ch'), {
        yPercent: 110, duration: 1, ease: 'expo.out', stagger: 0.03,
        scrollTrigger: { trigger: el.querySelector('.case-title'), start: 'top 88%' },
      });
      gsap.from(el.querySelectorAll('.case-block, .case-stats, .case-foot'), {
        y: 30, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.08,
        scrollTrigger: { trigger: el.querySelector('.case-text'), start: 'top 80%' },
      });

      if (wide) {
        gsap.set(figB, { clipPath: 'inset(100% 0 0 0)' });
        gsap.set(el.querySelector('.fig-tag-b'), { opacity: 0.35 });
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: el.querySelector('.case-body'),
            start: 'top 70%',
            end: 'bottom 85%',
            scrub: 0.6,
          },
        });
        traceInto(tl, aEls, 0, 0.5);
        tl.to(figB, { clipPath: 'inset(0% 0 0 0)', duration: 0.18, ease: 'power2.inOut' }, 0.62)
          .to(figA, { opacity: 0.12, duration: 0.18 }, 0.62)
          .to(el.querySelector('.fig-tag-a'), { opacity: 0.35, duration: 0.1 }, 0.62)
          .to(el.querySelector('.fig-tag-b'), { opacity: 1, duration: 0.1 }, 0.62);
        if (bEls.length) traceInto(tl, bEls, 0.72, 0.26);
        tl.to({}, { duration: 0.02 }, 0.98);
      } else {
        const ta = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: { trigger: figA, start: 'top 88%', end: 'bottom 55%', scrub: 0.5 },
        });
        traceInto(ta, aEls, 0, 1);
        if (bEls.length) {
          const tb = gsap.timeline({
            defaults: { ease: 'none' },
            scrollTrigger: { trigger: figB, start: 'top 88%', end: 'bottom 55%', scrub: 0.5 },
          });
          traceInto(tb, bEls, 0, 1);
        }
      }
    });
    return () => mm.revert();
  }, { scope: root });

  const flip = index % 2 === 1;

  return (
    <article className={`case sheet${flip ? ' is-flipped' : ''}`} id={project.id} ref={root} tabIndex={-1} aria-labelledby={`${project.id}-title`}>
      <header className="case-head">
        <div className="sheet-head mono">
          <span>DWG. {project.sheet}</span><span className="rule" aria-hidden="true" /><span>{project.kind}</span>
        </div>
        <h3 className="case-title" id={`${project.id}-title`} aria-label={project.name}>
          {[...project.name].map((c, i) => (
            <span className="ch-mask" key={i} aria-hidden="true"><span className="ch">{c === ' ' ? ' ' : c}</span></span>
          ))}
        </h3>
        <p className="case-lede">{project.lede}</p>
        <p className="case-role mono"><span className="dot" aria-hidden="true" />{project.role}</p>
      </header>

      <div className="case-body">
        <div className="case-text">
          <div className="case-block">
            <h4 className="mono"><span>01</span> The brief</h4>
            <p>{project.brief}</p>
          </div>
          <div className="case-block">
            <h4 className="mono"><span>02</span> What I built</h4>
            <p>{project.build}</p>
          </div>
          <div className="case-block is-hard">
            <h4 className="mono"><span>03</span> The hard part</h4>
            <p>{project.hard}</p>
          </div>
          {project.stats && (
            <dl className="case-stats">
              {project.stats.map((s) => (
                <div key={s.label}><dt className="mono">{s.label}</dt><dd>{s.value}</dd></div>
              ))}
            </dl>
          )}
          <div className="case-foot">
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
        </div>

        <div className="case-figure">
          <div className="fig-tags mono" aria-hidden="true">
            <span className="fig-tag-a">Fig. A · Drawing</span>
            <span className="fig-tag-b">Fig. B · {project.poster ? 'As built' : 'As tested'}</span>
          </div>
          <div className="fig-stage">
            <figure className="fig fig-a">
              <Drawing id={project.id} />
              <figcaption className="sr-only">System drawing of {project.name}</figcaption>
            </figure>
            <figure className="fig fig-b">
              {project.poster ? (
                <div className="browser">
                  <div className="browser-bar mono" aria-hidden="true">
                    <i /><i /><i /><span>{project.poster.url}</span>
                  </div>
                  <img src={project.poster.src} alt={project.poster.alt} width={1440} height={900} loading="lazy" decoding="async" />
                </div>
              ) : (
                <SentinelResults />
              )}
              <figcaption className="sr-only">{project.poster ? `${project.name} as built` : `${project.name} results`}</figcaption>
            </figure>
          </div>
        </div>
      </div>
    </article>
  );
}

export default function Work() {
  return (
    <section className="work" id="work" aria-label="Selected work">
      {projects.map((p, i) => <Case key={p.id} project={p} index={i} />)}
    </section>
  );
}
