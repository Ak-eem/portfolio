import type { ReactNode } from 'react';
import type { DrawingId } from '../data/projects';

/*
 * Hand-authored system drawings, one per case study.
 * Everything with the `dw` class is animated in DOM order:
 *   .dw-line  → strokes trace in (they carry pathLength="1")
 *   .dw-fade  → text and dashed elements fade in
 * Without motion everything is simply visible.
 * All drawings share a 400-unit-wide viewBox so type stays legible from phone to desktop.
 */

const W = 120; // box width
const H = 52;  // box height
const col = (i: number) => i * 140;

function Box({ x, y, title, sub, hot = false }: { x: number; y: number; title: string; sub: string; hot?: boolean }) {
  return (
    <g>
      <path className={`dw dw-line${hot ? ' is-hot' : ''}`} pathLength={1}
        d={`M${x} ${y}h${W}v${H}h${-W}Z`} />
      <text className="dw dw-fade dw-t" x={x + 10} y={y + 22}>{title}</text>
      <text className="dw dw-fade dw-s" x={x + 10} y={y + 39}>{sub}</text>
    </g>
  );
}

/** A connector through a list of points, with an arrowhead that appears once the line arrives. */
function Wire({ pts, label, lx, ly, hot = false }: { pts: [number, number][]; label?: string; lx?: number; ly?: number; hot?: boolean }) {
  const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join('');
  const [x2, y2] = pts[pts.length - 1];
  const [x1, y1] = pts[pts.length - 2];
  const a = Math.atan2(y2 - y1, x2 - x1);
  const s = 5;
  const head = `M${x2 - s * Math.cos(a - 0.5)} ${y2 - s * Math.sin(a - 0.5)}L${x2} ${y2}L${x2 - s * Math.cos(a + 0.5)} ${y2 - s * Math.sin(a + 0.5)}`;
  return (
    <g>
      <path className={`dw dw-line${hot ? ' is-hot' : ''}`} pathLength={1} d={d} />
      <path className={`dw dw-fade dw-head${hot ? ' is-hot' : ''}`} d={head} />
      {label && <text className="dw dw-fade dw-s" x={lx} y={ly}>{label}</text>}
    </g>
  );
}

function Note({ x, y, lines, anchor = 'start' }: { x: number; y: number; lines: string[]; anchor?: 'start' | 'middle' | 'end' }) {
  return (
    <text className="dw dw-fade dw-note" x={x} y={y} textAnchor={anchor}>
      {lines.map((l, i) => <tspan key={l} x={x} dy={i ? 12 : 0}>{l}</tspan>)}
    </text>
  );
}

function Frame({ label, children, h = 330 }: { label: string; children: ReactNode; h?: number }) {
  return (
    <svg className="drawing" viewBox={`-6 -6 412 ${h + 12}`} role="img" aria-label={label}>
      {children}
    </svg>
  );
}

function Mira() {
  return (
    <Frame label="System drawing of Mira: customers on WhatsApp or the web reach a chat API scoped to one business, which reads that business’s catalogue in Postgres and asks Groq or Gemini. Merchants manage data through an admin protected by row-level security; billing runs on Paystack.">
      <path className="dw dw-fade dw-fence" d="M128 26h144v180h-144Z" />
      <text className="dw dw-fade dw-note" x={128} y={18}>TENANT FENCE · business_id</text>
      <Box x={col(0)} y={40} title="CUSTOMER" sub="WhatsApp · web" />
      <Box x={col(1)} y={40} title="CHAT API" sub="one business only" />
      <Box x={col(2)} y={40} title="MODELS" sub="Groq ⇄ Gemini" hot />
      <Wire pts={[[120, 66], [140, 66]]} />
      <Wire pts={[[260, 66], [280, 66]]} />
      <Box x={col(1)} y={140} title="POSTGRES" sub="catalogue · stock" />
      <Box x={col(2)} y={140} title="INSIGHTS" sub="top questions" />
      <Wire pts={[[200, 92], [200, 140]]} />
      <Wire pts={[[260, 166], [280, 166]]} />
      <Box x={col(0)} y={262} title="ADMIN" sub="session + RLS" />
      <Box x={col(2)} y={262} title="PAYSTACK" sub="billing" />
      <Wire pts={[[60, 262], [60, 176], [140, 176]]} />
      <Wire pts={[[120, 288], [280, 288]]} />
      <Note x={286} y={112} lines={['provider down?', 'the other answers.']} />
      <Note x={8} y={120} lines={['never guesses:', 'unknowns go to', 'a human.']} />
    </Frame>
  );
}

function Vanta() {
  return (
    <Frame label="System drawing of Vanta: the Vanta OS interface, with voice in and out, talks over a token-gated Socket.IO link to a Flask core that calls Groq or OpenRouter. Every model-generated command passes a command guard with an allowlist before reaching the workspace or Playwright. A watcher daemon raises alerts back to the UI.">
      <Box x={col(0)} y={40} title="VANTA OS" sub="voice · Socket.IO" />
      <Box x={col(1)} y={40} title="FLASK CORE" sub="chat · task · run" />
      <Box x={col(2)} y={40} title="MODELS" sub="Groq · OpenRouter" />
      <Wire pts={[[120, 66], [140, 66]]} />
      <Wire pts={[[260, 66], [280, 66]]} />
      <Box x={col(1)} y={150} title="COMMAND GUARD" sub="allowlist only" hot />
      <Box x={col(2)} y={150} title="PLAYWRIGHT" sub="browser tasks" />
      <Wire pts={[[200, 92], [200, 150]]} label="untrusted" lx={206} ly={126} />
      <Wire pts={[[260, 176], [280, 176]]} />
      <Box x={col(0)} y={262} title="WATCHER" sub="daemon · alerts" />
      <Box x={col(1)} y={262} title="WORKSPACE" sub="path-checked" />
      <Wire pts={[[200, 202], [200, 262]]} />
      <Wire pts={[[60, 262], [60, 92]]} label="alerts" lx={66} ly={180} />
      <Note x={286} y={226} lines={['✕ rm   ✕ curl', '✕ bash ✕ ../']} />
      <Note x={286} y={278} lines={['each request in', 'its own temp dir.']} />
    </Frame>
  );
}

const pricePath: [number, number][] = [
  [40, 215], [58, 228], [76, 210], [94, 236], [112, 222], [130, 250], [148, 232], [166, 206],
  [184, 216], [202, 186], [220, 198], [238, 160], [256, 172], [274, 138], [292, 115],
];

function Sentinel() {
  const signals = [['TREND', true], ['RSI', false], ['MACD', true], ['BB', false], ['VOL', true]] as const;
  return (
    <Frame label="Triple-barrier labelling: from an entry point, price wanders until it first touches a take-profit barrier at plus two R, a stop-loss at minus one R, or a time limit. The first barrier touched becomes the label. A trade is only taken when three of five signals agree.">
      <text className="dw dw-fade dw-s" x={0} y={8}>ENTRY RULE · 3 OF 5 AGREE</text>
      {signals.map(([s, on], i) => (
        <g key={s}>
          <path className={`dw dw-line${on ? ' is-hot' : ''}`} pathLength={1} d={`M${i * 74} 18h66v24h-66Z`} />
          {on && <path className="dw dw-fade dw-fill" d={`M${i * 74 + 3} 21h60v18h-60Z`} />}
          <text className={`dw dw-fade dw-t${on ? ' on-hot' : ''}`} x={i * 74 + 33} y={34} textAnchor="middle">{s}</text>
        </g>
      ))}
      <path className="dw dw-line" pathLength={1} d="M0 320H400" />
      <path className="dw dw-line" pathLength={1} d="M0 70V320" />
      <path className="dw dw-fade dw-dash" d="M40 115H340" />
      <path className="dw dw-fade dw-dash" d="M40 265H340" />
      <path className="dw dw-fade dw-dash" d="M340 115V265" />
      <text className="dw dw-fade dw-s" x={44} y={106}>TAKE PROFIT · +2R</text>
      <text className="dw dw-fade dw-s" x={44} y={282}>STOP LOSS · −1R</text>
      <text className="dw dw-fade dw-s" x={348} y={186}>TIME</text>
      <text className="dw dw-fade dw-s" x={348} y={199}>LIMIT</text>
      <circle className="dw dw-fade dw-dot" cx={40} cy={215} r={3.5} />
      <text className="dw dw-fade dw-s" x={8} y={204}>ENTRY</text>
      <path className="dw dw-line is-price" pathLength={1}
        d={pricePath.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join('')} />
      <circle className="dw dw-fade dw-ring" cx={292} cy={115} r={7} />
      <Note x={300} y={92} lines={['first touch', 'becomes the label']} />
      <text className="dw dw-fade dw-s" x={400} y={312} textAnchor="end">TIME →</text>
    </Frame>
  );
}

/** Sentinel's Fig. B: the honest result, every experiment inside the noise around 0.5. */
export function SentinelResults() {
  const x = (v: number) => 150 + (v - 0.4) * 1200;
  const rows: { label: string; lo?: number; hi?: number; at?: number; text?: string }[] = [
    { label: '01–03 MORE DATA', lo: 0.44, hi: 0.56 },
    { label: '04 FEATURES', at: 0.514 },
    { label: '05 SENTIMENT', at: 0.488 },
    { label: '06–07 REGIMES', lo: 0.46, hi: 0.51 },
    { label: '08 REPLICATION', text: 'not significant' },
  ];
  return (
    <svg className="drawing" viewBox="-6 -6 412 342" role="img"
      aria-label="AUC by experiment. More data: 0.44 to 0.56. Richer features: 0.514. Sentiment: 0.488. Regime filters: 0.46 to 0.51. Academic replication: not significant. Every result sits inside the noise around 0.50, a coin flip.">
      <path className="dw dw-fade dw-band" d={`M${x(0.49)} 44H${x(0.51)}V292H${x(0.49)}Z`} />
      <path className="dw dw-fade dw-dash is-hot" d={`M${x(0.5)} 44V292`} />
      <text className="dw dw-fade dw-note" x={x(0.5)} y={34} textAnchor="middle">COIN FLIP · 0.50</text>
      <text className="dw dw-fade dw-s" x={0} y={8}>AUC BY EXPERIMENT</text>
      {rows.map((r, i) => {
        const y = 80 + i * 48;
        return (
          <g key={r.label}>
            <text className="dw dw-fade dw-s" x={0} y={y + 4}>{r.label}</text>
            {r.lo !== undefined && r.hi !== undefined && (
              <path className="dw dw-line" pathLength={1}
                d={`M${x(r.lo)} ${y - 6}V${y + 6}M${x(r.lo)} ${y}H${x(r.hi)}M${x(r.hi)} ${y - 6}V${y + 6}`} />
            )}
            {r.at !== undefined && <circle className="dw dw-fade dw-dot" cx={x(r.at)} cy={y} r={4.5} />}
            {r.text && <text className="dw dw-fade dw-note" x={x(0.45)} y={y + 4}>{r.text}</text>}
          </g>
        );
      })}
      <path className="dw dw-line" pathLength={1} d="M150 300H390" />
      {[0.4, 0.45, 0.5, 0.55, 0.6].map((v) => (
        <g key={v}>
          <path className="dw dw-fade dw-tick" d={`M${x(v)} 300v5`} />
          <text className="dw dw-fade dw-s" x={x(v)} y={320} textAnchor="middle">{v.toFixed(2)}</text>
        </g>
      ))}
    </svg>
  );
}

function Luxe() {
  return (
    <Frame label="Wireframe of the MB Luxé storefront: an announcement bar for Lagos dispatch and nationwide shipping, navigation, an editorial hero with Shop now and WhatsApp buttons, and a product grid.">
      <path className="dw dw-line" pathLength={1} d="M0 0H400V320H0Z" />
      <path className="dw dw-line" pathLength={1} d="M0 20H400" />
      {[12, 24, 36].map((cx) => <circle key={cx} className="dw dw-fade dw-dot" cx={cx} cy={10} r={2.5} />)}
      <path className="dw dw-fade dw-fill" d="M0 20H400V32H0Z" />
      <path className="dw dw-line" pathLength={1} d="M0 56H400" />
      <path className="dw dw-line" pathLength={1} d="M14 44H40M50 44H80" />
      <path className="dw dw-line" pathLength={1} d="M160 38H240V50H160Z" />
      <path className="dw dw-line is-hot" pathLength={1} d="M344 37H388V51H344Z" />
      <path className="dw dw-line" pathLength={1} d="M120 92H280M140 112H260" />
      <path className="dw dw-line" pathLength={1} d="M150 130H250" />
      <path className="dw dw-line" pathLength={1} d="M138 146H196V164H138Z" />
      <path className="dw dw-line is-hot" pathLength={1} d="M204 146H262V164H204Z" />
      <text className="dw dw-fade dw-s" x={167} y={159} textAnchor="middle">SHOP</text>
      <text className="dw dw-fade dw-s on-hot-text" x={233} y={159} textAnchor="middle">WHATSAPP</text>
      {[0, 1, 2].map((i) => {
        const x0 = 14 + i * 128;
        return (
          <g key={i}>
            <path className="dw dw-line" pathLength={1} d={`M${x0} 190h116v84h-116Z`} />
            <path className="dw dw-line dw-faint" pathLength={1} d={`M${x0} 190l116 84M${x0 + 116} 190l-116 84`} />
            <path className="dw dw-line" pathLength={1} d={`M${x0} 286h80M${x0} 298h44`} />
          </g>
        );
      })}
      <Note x={276} y={136} lines={['← one tap to', '   WhatsApp']} />
      <Note x={8} y={72} lines={['↑ Lagos dispatch +', '  nationwide']} />
    </Frame>
  );
}

function Teb() {
  return (
    <Frame h={250} label="System diagram of the TEB Solar site: solar panels feed an inverter, which charges a battery that powers the home; a load calculator leads to a WhatsApp quote.">
      <Box x={col(0)} y={20} title="Panels" sub="catch the sun" />
      <Box x={col(1)} y={20} title="Inverter" sub="makes it usable" />
      <Box x={col(2)} y={20} title="Battery" sub="keeps it for night" />
      <Wire pts={[[120, 46], [140, 46]]} />
      <Wire pts={[[260, 46], [280, 46]]} />
      <Wire pts={[[340, 72], [340, 150]]} hot />
      <Box x={col(0)} y={150} title="Calculator" sub="appliances → kW" />
      <Box x={col(1)} y={150} title="WhatsApp" sub="quote, pre-written" hot />
      <Box x={col(2)} y={150} title="Home" sub="lights stay on" />
      <Wire pts={[[120, 176], [140, 176]]} hot />
      <Note x={0} y={118} lines={['what the visitor learns']} />
      <Note x={0} y={236} lines={['what the visitor does →  one tap to the owner']} />
    </Frame>
  );
}

function Hop() {
  return (
    <Frame h={250} label="System diagram of Hop: a trip or a day of stops goes into Hop's Lagos model of real roads, hourly traffic and 2026 fares, with live traffic when a key is set. It answers when to leave, reroutes around a jam, and decides whether to ride or rent a car for the day.">
      <Box x={col(0)} y={20} title="Your trip" sub="or a day of stops" />
      <Box x={col(1)} y={20} title="Lagos model" sub="roads · hours · fares" />
      <Box x={col(2)} y={20} title="Live traffic" sub="when a key is set" />
      <Wire pts={[[120, 46], [140, 46]]} />
      <Wire pts={[[280, 46], [260, 46]]} />
      <Wire pts={[[200, 72], [200, 110], [60, 110], [60, 150]]} hot />
      <Wire pts={[[200, 110], [200, 150]]} />
      <Wire pts={[[200, 110], [340, 110], [340, 150]]} hot />
      <Box x={col(0)} y={150} title="When to leave" sub="the hour that wins" hot />
      <Box x={col(1)} y={150} title="Reroute" sub="jam ahead → go round" />
      <Box x={col(2)} y={150} title="Ride or rent" sub="the day, costed 4 ways" hot />
      <Note x={0} y={236} lines={['what maps leave open →  the two calls Hop makes']} />
    </Frame>
  );
}

export function Drawing({ id }: { id: DrawingId }) {
  switch (id) {
    case 'mira': return <Mira />;
    case 'hop': return <Hop />;
    case 'vanta': return <Vanta />;
    case 'sentinel': return <Sentinel />;
    case 'mbluxe': return <Luxe />;
    case 'teb': return <Teb />;
  }
}
