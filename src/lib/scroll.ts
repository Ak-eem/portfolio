import type { MouseEvent } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import type Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, useGSAP);

let lenis: Lenis | null = null;
export const setLenis = (instance: Lenis | null) => { lenis = instance; };
export const getLenis = () => lenis;

/** Height of the fixed header, so anchors land just beneath it. */
export const headerHeight = () =>
  document.querySelector<HTMLElement>('.site-header')?.offsetHeight ?? 64;

export function goTo(hash: string) {
  const target = hash === '#top' ? null : document.querySelector<HTMLElement>(hash);
  if (hash !== '#top' && !target) return;
  if (lenis) {
    lenis.scrollTo(target ?? 0, { offset: target ? -headerHeight() + 1 : 0, duration: 1.4 });
  } else {
    const y = target ? target.getBoundingClientRect().top + window.scrollY - headerHeight() + 1 : 0;
    window.scrollTo({ top: y, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }
  target?.focus({ preventScroll: true });
  history.replaceState(null, '', hash);
}

/** Every in-page link goes through here so the header offset is always respected. */
export function handleAnchor(e: MouseEvent<HTMLAnchorElement>) {
  const hash = e.currentTarget.getAttribute('href');
  if (!hash || !hash.startsWith('#')) return;
  e.preventDefault();
  goTo(hash);
}

/**
 * Prepare a drawing for tracing: strokes collapse to nothing, labels hide.
 * Returns the elements in DOM order so a timeline can bring them back one after another.
 */
export function primeDrawing(root: Element) {
  const els = gsap.utils.toArray<SVGElement>(root.querySelectorAll('.dw'));
  const lines = els.filter((el) => el.classList.contains('dw-line'));
  const fades = els.filter((el) => !el.classList.contains('dw-line'));
  if (lines.length) gsap.set(lines, { strokeDasharray: 1, strokeDashoffset: 1 });
  if (fades.length) gsap.set(fades, { opacity: 0 });
  return els;
}

/** Add a "trace the drawing" sequence to a timeline, spread across `duration`. */
export function traceInto(tl: gsap.core.Timeline, els: SVGElement[], at: number, duration: number) {
  const step = duration / Math.max(els.length, 1);
  els.forEach((el, i) => {
    const t = at + i * step;
    if (el.classList.contains('dw-line')) {
      tl.to(el, { strokeDashoffset: 0, duration: step * 3, ease: 'power1.inOut' }, t);
    } else {
      tl.to(el, { opacity: 1, duration: step * 2, ease: 'none' }, t);
    }
  });
}

export { gsap, ScrollTrigger, useGSAP };
