/**
 * Everything personal lives here, so updating contact details never means touching a
 * component.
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
export const sheets = [
  { id: 'top', no: '00', label: 'Cover' },
  { id: 'brief', no: '01', label: 'Brief' },
  { id: 'mira', no: '02', label: 'Mira' },
  { id: 'vanta', no: '03', label: 'Vanta' },
  { id: 'sentinel', no: '04', label: 'Sentinel' },
  { id: 'mbluxe', no: '05', label: 'MB Luxé' },
  { id: 'lab', no: '06', label: 'Lab' },
  { id: 'procedure', no: '07', label: 'Procedure' },
  { id: 'contact', no: '08', label: 'Contact' },
  { id: 'security', no: '09', label: 'Security' },
] as const;

export const lastSheet = sheets[sheets.length - 1].no;
