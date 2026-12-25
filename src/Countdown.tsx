/**
 * Countdown to the end of the December offer: 31 December, 23:59:59 Lagos time (UTC+1).
 * useOfferEnd() tells the page whether the offer is still running, so the strip and the
 * section disappear on their own once it ends.
 */
import { useEffect, useState } from 'react';
import Counter from './Counter';

const endFor = (now: Date) => Date.UTC(now.getUTCFullYear(), 11, 31, 22, 59, 59); // 23:59:59 WAT
const left = () => endFor(new Date()) - Date.now();

export function useOfferLeft() {
  const [ms, setMs] = useState(left);
  useEffect(() => { const id = setInterval(() => setMs(left()), 1000); return () => clearInterval(id); }, []);
  return ms;
}

const parts = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
};

/* The big one, in the offer card */
export function Countdown({ ms }: { ms: number }) {
  const p = parts(ms);
  const cells: [number, string][] = [[p.d, p.d === 1 ? 'day' : 'days'], [p.h, 'hours'], [p.m, 'minutes'], [p.s, 'seconds']];
  return (
    <div className="m-count" role="timer" aria-live="off" aria-label={`Offer ends in ${p.d} days, ${p.h} hours and ${p.m} minutes`}>
      <p className="m-count__label">Offer ends in</p>
      <div className="m-count__cells">
        {cells.map(([v, l]) => <span key={l}><b><Counter value={v} minDigits={2} direction="down" fontSize="inherit" duration={0.6} fade={0.2} /></b>{l}</span>)}
      </div>
    </div>
  );
}

/* The short one, in the strip at the top */
export function shortLeft(ms: number) {
  const p = parts(ms);
  return p.d > 0 ? `${p.d}d ${p.h}h left` : `${p.h}h ${p.m}m left`;
}
