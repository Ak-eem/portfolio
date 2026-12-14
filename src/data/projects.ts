/**
 * Case studies. Every claim here is traceable to the live product or the public repository;
 * keep it that way when editing, because a reviewer can (and will) click through.
 */
export type DrawingId = 'mira' | 'hop' | 'vanta' | 'sentinel' | 'mbluxe' | 'teb';

export interface Project {
  id: DrawingId;
  name: string;
  kind: string;
  role: string;
  lede: string;
  brief: string;
  build: string;
  hard: string;
  stats?: { value: string; label: string }[];
  stack: string[];
  links: { label: string; href: string }[];
  /** Fig. B: a screenshot of the real thing. Sentinel draws its results instead. */
  poster?: { src: string; url: string; alt: string };
}

export const projects: Project[] = [
  {
    id: 'mira',
    name: 'Mira',
    kind: 'AI customer service · SaaS',
    role: 'Founder & lead engineer',
    lede: 'An AI front desk for any business. It answers customers in seconds, from that business’s own data, day and night.',
    brief:
      'Businesses lose sales in the gap between a customer’s question and a reply. Mira closes it. A fashion store, a clinic or a school loads its products, prices, stock and policies, and Mira answers on WhatsApp and on the website. When it doesn’t know, it says so and hands off to a person. It never guesses.',
    build:
      'Next.js App Router and TypeScript on Supabase Postgres. Each business gets its own grounded assistant, a live catalogue with stock-aware answers, orders taken in chat that wait for staff confirmation, and an insights dashboard showing what customers ask most. It installs with one line of code or connects through the WhatsApp Cloud API, with billing on Paystack.',
    hard:
      'Two problems define it. Tenancy: every business shares one database, so row-level security fences off the admin side and the public chat path is scoped by business_id on every query. Resilience: model providers go down, so responses fail over between Groq and Gemini instead of leaving a customer hanging.',
    stack: ['Next.js 16', 'TypeScript', 'Supabase', 'Postgres RLS', 'Groq', 'Gemini', 'WhatsApp Cloud API', 'Paystack', 'Vercel'],
    links: [
      { label: 'miraapp.com.ng', href: 'https://miraapp.com.ng' },
      { label: 'Live demo', href: 'https://mira-eight-tau.vercel.app/' },
    ],
    poster: { src: 'work/mira.webp', url: 'miraapp.com.ng', alt: 'Mira’s homepage: “Every customer question, answered with confidence.”' },
  },
  {
    id: 'hop',
    name: 'Hop',
    kind: 'Lagos commute planner · 1st place, Claude Builder Club',
    role: 'Engineering · team 3code · Dec 2026',
    lede: 'Maps show you the road. Hop makes the call for Lagos commuters: the hour that saves you the jam, and whether one car for the day beats paying for every ride.',
    brief:
      'Google Maps already gives Lagos BRT, danfo and keke directions, so Hop doesn’t compete on routes. It answers the two questions maps leave open: when to leave, and ride or rent. It won 1st place in the Claude Builder Club’s Project Submission Challenge at Miva Open University in December 2026.',
    build:
      'A React 19 and Vite app on MapLibre with Hop’s own map style, and an API of Vercel Functions. Plan your day costs up to eight stops four ways: public transport, ride-hail for every trip, one rented car, and a car with a driver. Arrive by finds the latest safe time to leave, Flying in plans the way on from the airport, and a live trip replays the drive and reroutes you around a jam that appears ahead.',
    hard:
      'Being honest with no live traffic feed. Google’s live traffic needs a billing card, and TomTom and HERE have no real-time traffic for Nigeria, so Hop runs on a simulated Lagos model, labels it, and switches to live readings the moment a key is set. The routes are real roads from OpenStreetMap, the prices are 2026 market rates, and the model’s verdict is published even when it isn’t flattering: public transport usually wins on cost, and renting only beats ride-hail on busy days.',
    stats: [
      { value: '1st', label: 'Claude Builder Club challenge, Miva Open University' },
      { value: '1,711', label: 'real Lagos road routes from OpenStreetMap' },
      { value: '4', label: 'ways each day is costed' },
    ],
    stack: ['React 19', 'TypeScript', 'Vite', 'Tailwind v4', 'MapLibre', 'OpenStreetMap / OSRM', 'Vercel Functions'],
    links: [
      { label: 'Try the demo', href: 'https://hop-umber-tau.vercel.app/app' },
      { label: 'Source on GitHub', href: 'https://github.com/3codedevs/Hop' },
    ],
    poster: { src: 'work/hop.jpg', url: 'hop-umber-tau.vercel.app/app', alt: 'Hop’s demo app: a “Where to?” planner with Leave at or Arrive by, Plan your day, Flying in and Driver days, beside Hop’s own map of Lagos.' },
  },
  {
    id: 'vanta',
    name: 'Vanta',
    kind: 'AI operating system · In development',
    role: 'Design & engineering · in progress',
    lede: 'A personal AI operating system. Think Jarvis: one assistant that watches your work, runs tasks safely and talks back.',
    brief:
      'Most AI assistants live in a chat box and forget you the moment the tab closes. Vanta is built to stay on. It watches projects and news feeds, runs work inside its own workspace, and answers by text or by voice. The core is in active development, and the interface is ready to try.',
    build:
      'A Python and Flask core that talks to the interface over Socket.IO, with chat, task and orchestrate modes. A long-running watcher daemon raises alerts, Playwright handles browser tasks and keyword retrieval supplies context, with models on Groq and OpenRouter. The new interface adds a living voice orb, speech in and out, and live panels for watchers, tasks and the command guard.',
    hard:
      'An assistant that can act has to be safe by default, so the model is treated as untrusted input. Generated commands run against an allowlist with shell=False, and rm, curl, bash and PowerShell are rejected outright. Writes that try to leave the workspace through absolute paths, ../ or unsafe symlinks are blocked. Each request stages in its own temp directory, and access is token-gated with a staged lockout.',
    stack: ['Python', 'Flask', 'Socket.IO', 'Playwright', 'Groq', 'OpenRouter', 'Web Speech API', 'Canvas'],
    links: [{ label: 'Try the interface', href: 'work/vanta-os/index.html' }],
    poster: { src: 'work/vanta-os.webp', url: 'Vanta OS · preview', alt: 'Vanta OS: a glowing particle orb above “Good evening, Akeem.”, suggested commands, a command bar, and system panels for core, watchers, tasks and the command guard.' },
  },
  {
    id: 'sentinel',
    name: 'Sentinel',
    kind: 'Quant research · Machine learning',
    role: 'Research & engineering',
    lede: 'A BTC trading system built to answer one question honestly: is there a real edge here, or just a good-looking backtest?',
    brief:
      'Most trading bots are sold on backtests nobody checks. Sentinel is rule-based and risk-first. It only trades when three of five signals agree (trend, RSI, MACD, Bollinger Bands and volume), risks exactly 1% per position, and enforces a hard stop-loss and a daily loss circuit breaker.',
    build:
      'A Python research pipeline on real MT5 market data with trading costs included. Labels come from the triple-barrier method, the model is a HistGradientBoosting classifier, and results are judged by walk-forward validation, not one flattering backtest.',
    hard:
      'I ran nine experiments looking for a predictive edge: more history, richer features, market sentiment, regime filters and a replication of published research. None showed a reliable edge, so the ML filter ships switched off until the data proves otherwise. The disciplined rule-based baseline made +5.86% net over two years and was profitable in two of three walk-forward windows: real results, reported straight.',
    stats: [
      { value: '+5.86%', label: 'net over 2 years, costs included' },
      { value: '9', label: 'experiments run to find an edge' },
      { value: '1%', label: 'risk per trade, hard-capped' },
    ],
    stack: ['Python', 'scikit-learn', 'pandas', 'MT5 data', 'Walk-forward validation'],
    links: [],
  },
  {
    id: 'mbluxe',
    name: 'MB Luxé',
    kind: 'Client work · E-commerce',
    role: 'Design & build · 2026 redesign',
    lede: 'A storefront for a Lagos fashion label: shoes and bags, a cart that checks out on WhatsApp, and a catalogue the owner updates from a phone.',
    brief:
      'MB Luxé Collection sells shoes and bags across Nigeria, and its customers already live on WhatsApp. So the store doesn’t force a checkout they don’t trust. It builds the order for them and hands it to WhatsApp, ready to send.',
    build:
      'A hand-built storefront with colour swatches and quantities, a cart that becomes a formatted WhatsApp order, a swipeable “this week’s edit”, and a password-protected admin mode for adding and editing products, synced across devices with Firebase. Mira’s chat widget is embedded for customer questions. The redesign rebuilt the interface around editorial typography and product photography, and dropped heavy effects so it stays light on phones.',
    hard:
      'Keeping it simple enough to run without me. A small brand needs a store that’s cheap to host and that the owner can update alone, so there’s no framework and no build step. It’s plain HTML, CSS and JavaScript, with Firebase used only where it earns its place: keeping the catalogue in sync.',
    stack: ['HTML', 'CSS', 'JavaScript', 'Firebase', 'WhatsApp ordering', 'Mira widget', 'Vercel'],
    links: [{ label: 'View the redesign', href: 'work/mb-luxe/index.html' }],
    poster: { src: 'work/mbluxe.webp', url: 'MB Luxé Collection · 2026 redesign', alt: 'MB Luxé storefront redesign: “Shoes & bags for the discerning woman”, beside a photo of a woman holding a coral tote.' },
  },
  {
    id: 'teb',
    name: 'TEB Solar',
    kind: 'Client work · Local business site',
    role: 'Design & build · 2026',
    lede: 'A site for a solar installer in Onitsha, built for one job: get people to message him on WhatsApp, with a load calculator and a day of sun on the page.',
    brief:
      'TEB Solar supplies panels, inverters and lithium batteries, installs them and comes back to fix them. His customers find him through phones and word of mouth, not search ads, so the site has to answer “what do I need, and how do I reach him?” quickly. Every page leads to a WhatsApp message with the quote request already written.',
    build:
      'A React and Vite site with an energy-flow walkthrough (panels, inverter, battery, home) in plain words, a load calculator where visitors switch on their appliances and see the system size they need, a gallery of his real installations, and an FAQ. A sun arc in the hero follows the time of day. Quote and repair buttons open WhatsApp with the message ready to send.',
    hard:
      'It had to look like his business, not a template, and still be fast on a phone with weak data. So the type and colour come from the product itself (solar yellow, inverter-screen readouts, red cable), the photos are his own, and animation is limited to places that explain something, like the flow and the calculator.',
    stack: ['React', 'Vite', 'GSAP', 'Motion', 'WhatsApp quotes', 'Vercel'],
    links: [{ label: 'teb-solar.vercel.app', href: 'https://teb-solar.vercel.app' }],
    poster: { src: 'work/teb-solar.webp', url: 'teb-solar.vercel.app', alt: 'TEB Solar homepage: “Solar power for your home” on a solar-yellow page, with a sun arc and a photo of an inverter and lithium battery on a wall.' },
  },
];
