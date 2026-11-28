/**
 * Lab: self-initiated concept pieces. Each lives in its own folder on the Desktop and is copied
 * into public/lab/<slug>/ by `npm run sync:lab`, so it deploys alongside the portfolio.
 */
export interface LabPiece {
  slug: string;
  no: string;
  title: string;
  kind: string;
  line: string;
  tags: string[];
  poster: string;
}

export const lab: LabPiece[] = [
  {
    slug: 'current',
    no: 'L-01',
    title: 'Current',
    kind: 'Product concept · Electric ride-hailing',
    line: 'Electric rides across Lagos: a cinematic product site and a working booking prototype, from pickup to arrival, with live battery and route states.',
    tags: ['Product design', 'Interactive prototype', 'Motion'],
    poster: '/lab/posters/current.webp',
  },
  {
    slug: 'mira-film',
    no: 'L-02',
    title: 'Mira, the film',
    kind: 'Launch film · Scroll-driven',
    line: 'A launch film for my own product, told in six scenes. One customer question, from the moment it’s typed to the second it’s answered.',
    tags: ['Storytelling', 'Scroll choreography'],
    poster: '/lab/posters/mira-film.webp',
  },
  {
    slug: 'after-dark',
    no: 'L-03',
    title: 'Lagos After Dark',
    kind: 'Interactive photo essay',
    line: 'One real photograph of Third Mainland Bridge, and a whole Lagos night passing over it in code: rush hour on demand, rain off the lagoon, a power cut you can trigger, then sunrise.',
    tags: ['Creative coding', 'Canvas', 'Photography'],
    poster: '/lab/posters/after-dark.webp',
  },
];
