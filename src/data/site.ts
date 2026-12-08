/**
 * Everything personal lives here, so updating contact details never means touching a component.
 * Leave `email` or `whatsapp` empty to hide that button.
 */
export const site = {
  name: 'Akeem Ganikale',
  first: 'Akeem',
  last: 'Ganikale',
  role: 'Founder & Lead Engineer, Mira',
  city: 'Lagos, Nigeria',
  coords: '6.5244° N  3.3792° E',
  github: 'https://github.com/Ak-eem',
  /** e.g. 'hello@yourdomain.com' */
  email: 'akeemganikale10@gmail.com',
  /** International format without "+" or spaces, e.g. '2348012345678' */
  whatsapp: '2348020821800',
};

/** The sheets of the drawing set, in page order. Drives the header indicator and the index menu. */
/** Hero stats: keep every number true and checkable. */
export const stats = [
  { value: '8', label: 'Projects built in 2026' },
  { value: '1', label: 'Live AI product (Mira)' },
  { value: '2', label: 'Client sites (MB Luxé, TEB Solar)' },
];

export const sheets = [
  { id: 'top', no: '00', label: 'Cover' },
  { id: 'brief', no: '01', label: 'Brief' },
  { id: 'work', no: '02', label: 'Work' },
  { id: 'lab', no: '03', label: 'Lab' },
  { id: 'procedure', no: '04', label: 'Procedure' },
  { id: 'security', no: '05', label: 'Security' },
  { id: 'contact', no: '06', label: 'Contact' },
] as const;

export const lastSheet = sheets[sheets.length - 1].no;
