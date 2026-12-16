/**
 * Lab: self-initiated concept pieces. Each lives in its own folder in Desktop/project/concepts and is copied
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
    slug: 'bloom',
    no: 'L-01',
    title: 'Bloom',
    kind: 'Brand concept · Scroll film',
    line: 'A made-up bottled zobo you pour by scrolling. Then the same bottle travels down the page, changes flavour and lands in a six-pack.',
    tags: ['Art direction', 'AI film', 'Scroll choreography'],
    poster: 'lab/posters/bloom.webp',
  },
  {
    slug: 'current',
    no: 'L-02',
    title: 'Current',
    kind: 'Product concept · Electric ride-hailing',
    line: 'Electric rides across Lagos: a cinematic product site and a working booking prototype, from pickup to arrival, with live battery and route states.',
    tags: ['Product design', 'Interactive prototype', 'Motion'],
    poster: 'lab/posters/current.webp',
  },
  {
    slug: 'mira-film',
    no: 'L-03',
    title: 'Mira, the film',
    kind: 'Launch film · Scroll-driven',
    line: 'A launch film for my own product, told in six scenes. One customer question, from the moment it’s typed to the second it’s answered.',
    tags: ['Storytelling', 'Scroll choreography'],
    poster: 'lab/posters/mira-film.webp',
  },
  {
    slug: 'after-dark',
    no: 'L-04',
    title: 'Lagos After Dark',
    kind: 'Interactive photo essay',
    line: 'Five real photographs of Lagos at night, brought to life in code: water that ripples at your touch, rush hour on demand, rain on Ikorodu Road and a power cut you can trigger.',
    tags: ['Creative coding', 'Canvas', 'Photography'],
    poster: 'lab/posters/after-dark.webp',
  },
];
