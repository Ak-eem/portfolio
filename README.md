# Akeem Ganikale: The Drawing Set

Portfolio of Akeem Ganikale, founder & lead engineer of [Mira](https://miraapp.com.ng).
Built with **React, TypeScript and Vite**; motion with GSAP ScrollTrigger and Lenis. Type: Newsreader, Instrument Sans and IBM Plex Mono, all self-hosted.

## The concept

The site is presented as an engineer's set of drawings, drafted at night: near-black drafting paper, chalk line work, and one Lagos-streetlight orange for markups. Each section is a numbered sheet:

| Sheet | Section | What happens |
|---|---|---|
| 00 | Cover | The name traces in as an outline, then fills; a plotter line sweeps the grid. On desktop, a coordinate readout follows the cursor. |
| 01 | Brief | The statement lights up word by word; a hand-drawn circle marks the point. A looping toolchain of the tech I build with, and a detailed spec sheet. |
| 02–05 | Mira, Vanta, Sentinel, MB Luxé | **Fig. A** is a system drawing that traces itself as you read; it hands over to **Fig. B**, the product as built (or, for Sentinel, the results as tested). |
| 06 | Lab | Self-initiated concept pieces (see below). |
| 07 | Field procedure | How I take a failing app to "it just works". |
| 08 | Contact | |

Every claim in the case studies is traceable to the live product or the project itself. Keep it that way when editing. The portfolio deliberately links to live products and demos, never to source code.

## Run locally

```bash
npm install
npm run dev
```

`npm run build` type-checks and builds to `dist/`; `npm run preview` serves the build.

## Lab pieces and hosted demos

These live in their own folders in `Desktop/project` and are copied into the portfolio by `npm run sync:lab`:

| Folder in `project` | Published at | What it is |
|---|---|---|
| `concepts/bloom-zobo/site` | `/lab/bloom/index.html` | **Bloom**, a zobo brand concept you pour by scrolling |
| `concepts/current-ev/site` | `/lab/current/index.html` | **Current**, a scroll film of an electric hypercar, with a working booking prototype |
| `concepts/mira-film` | `/lab/mira-film/index.html` | **Mira, the film**, a scroll-driven launch film |
| `concepts/lagos-after-dark/site` | `/lab/after-dark/index.html` | **Lagos After Dark**, one danfo's last trip of the night as a scroll film, then real photographs |
| `apps/vanta-os` | `/work/vanta-os/index.html` | **Vanta OS**, the interface preview for Vanta |
| `clients/mb-luxe-collection` | `/work/mb-luxe/index.html` | **MB Luxé** redesign, copied in **demo mode** (built-in catalogue, no live database) |

Run `npm run sync:lab` after editing any of them. Set `LAB_DIR` if the folders live somewhere else.

## Where things live

- `src/data/site.ts`: name, role, **contact details (add your email / WhatsApp here)**, sheet list
- `src/data/projects.ts`: case-study copy, stats, links and screenshots
- `src/data/lab.ts`: Lab cards
- `src/data/stack.ts`: the toolchain loop (icons from Simple Icons, CC0)
- `src/components/Drawings.tsx`: the hand-authored SVG system drawings
- `src/components/*`: one component per sheet
- `src/lib/scroll.ts`: GSAP/Lenis setup, anchor handling, the "trace a drawing" helpers
- `src/styles.css`: all styling (mobile-first)
- `public/work/*.webp`: product screenshots; `public/lab/posters/*.webp`: Lab posters; `public/og-image.png`: share image

## Performance & accessibility notes

- Only `transform`, `opacity`, `clip-path` and SVG stroke offsets animate.
- Sticky figures use native `position: sticky`, not scroll-jacking pins.
- Smooth scrolling (Lenis) is enabled for mouse/trackpad only; phones keep native momentum scrolling.
- The paper grain and header blur are desktop-only.
- With `prefers-reduced-motion`, nothing animates and every drawing is shown complete.
- See `ACCESSIBILITY.md` for the review checklist.
