/**
 * Gentle festive snow inside the section that holds it (it scrolls with the page, it is not an overlay).
 * 1 December to 6 January only. Off when the device asks for less motion, paused when the
 * section is off screen or the tab is hidden, and it carries a visible stop button.
 */
import { useEffect, useRef, useState } from 'react';

export const inSeason = () => { const d = new Date(); return d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 6); };
const reduced = () => typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

type Flake = { x: number; y: number; r: number; vy: number; vx: number; sway: number; phase: number; star: boolean; rot: number; spin: number };

export default function Snow() {
  const ref = useRef<HTMLCanvasElement>(null);
  const show = typeof window !== 'undefined' && inSeason() && !reduced();
  const [on, setOn] = useState(() => { if (!show) return false; try { return localStorage.getItem('snow') !== 'off'; } catch { return true; } });

  useEffect(() => {
    if (!on) return;
    const c = ref.current!; const ctx = c.getContext('2d')!;
    let w = 0, h = 0, raf = 0, last = 0, visible = true;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let flakes: Flake[] = [];
    const make = (top = false): Flake => {
      const star = Math.random() < 0.3;
      return { x: Math.random() * w, y: top ? -10 : Math.random() * h, r: star ? 4 + Math.random() * 4 : 1.5 + Math.random() * 2.5, vy: 18 + Math.random() * 30, vx: -6 + Math.random() * 12, sway: 8 + Math.random() * 16, phase: Math.random() * 6.28, star, rot: Math.random() * 6.28, spin: -0.5 + Math.random() };
    };
    const resize = () => {
      const r = c.getBoundingClientRect(); w = r.width; h = r.height;
      c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const want = Math.round(Math.min(90, (w * h) / 16000));
      flakes = Array.from({ length: want }, () => make());
    };
    const drawStar = (f: Flake) => {
      ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.rot); ctx.beginPath();
      for (let i = 0; i < 6; i++) { ctx.moveTo(0, 0); ctx.lineTo(0, -f.r); ctx.moveTo(0, -f.r * 0.6); ctx.lineTo(f.r * 0.28, -f.r * 0.85); ctx.moveTo(0, -f.r * 0.6); ctx.lineTo(-f.r * 0.28, -f.r * 0.85); ctx.rotate(Math.PI / 3); }
      ctx.stroke(); ctx.restore();
    };
    const frame = (t: number) => {
      const dt = last ? Math.min((t - last) / 1000, 0.05) : 0; last = t;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(150, 182, 214, 0.75)'; ctx.strokeStyle = 'rgba(130, 166, 204, 0.85)'; ctx.lineWidth = 1.2; ctx.lineCap = 'round';
      for (const f of flakes) {
        f.phase += dt; f.y += f.vy * dt; f.x += (f.vx + Math.sin(f.phase) * f.sway) * dt; f.rot += f.spin * dt;
        if (f.y > h + 12) Object.assign(f, make(true));
        if (f.x < -12) f.x = w + 12; else if (f.x > w + 12) f.x = -12;
        if (f.star) drawStar(f); else { ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283); ctx.fill(); }
      }
      raf = requestAnimationFrame(frame);
    };
    const sync = () => { cancelAnimationFrame(raf); if (visible && !document.hidden) { last = 0; raf = requestAnimationFrame(frame); } };
    resize(); sync();
    const ro = new ResizeObserver(resize); ro.observe(c);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); }); io.observe(c);
    document.addEventListener('visibilitychange', sync);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); document.removeEventListener('visibilitychange', sync); };
  }, [on]);

  if (!show) return null;
  const toggle = () => setOn((v) => { try { localStorage.setItem('snow', v ? 'off' : 'on'); } catch { /* storage blocked */ } return !v; });
  return (
    <>
      {on && <canvas ref={ref} className="m-snow" aria-hidden="true" />}
      <button type="button" className="m-snow__toggle" onClick={toggle} aria-pressed={on}>{on ? 'Stop snow' : 'Let it snow'}</button>
    </>
  );
}
