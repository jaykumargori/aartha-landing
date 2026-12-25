/* The three AARTHA products: what each one does and where it runs. */
export type ProductId = 'suite' | 'mill' | 'realty';

export interface Product {
  id: ProductId;
  name: string;
  short: string;
  audience: string;
  headline: string;
  story: string;
  points: string[];
}

export const PRODUCTS: Product[] = [
  {
    id: 'suite',
    name: 'AARTHA Business Suite',
    short: 'Business Suite',
    audience: 'Shops, traders and service centres',
    headline: 'Every bill, balanced.',
    story: 'GST billing, stock, service jobs and double-entry accounts move together, from the counter to the cashbook.',
    points: ['GST sales and purchase bills', 'Stock with serial numbers', 'Service centre job cards', 'Accounts, EMI and expenses'],
  },
  {
    id: 'mill',
    name: 'AARTHA Mill',
    short: 'Mill',
    audience: 'Flour, atta and cattle feed mills',
    headline: 'From grain to packed bag.',
    story: 'Buy grain in tonnes, test every lot, run batches and know the real cost of each packed kilogram.',
    points: ['Grain purchase at landed cost', 'Quality lab for every lot', 'Batches, recovery and waste', 'Dispatch by vehicle'],
  },
  {
    id: 'realty',
    name: 'AARTHA Realty',
    short: 'Realty',
    audience: 'Builders and property developers',
    headline: 'From first enquiry to handover.',
    story: 'Follow every lead, unit, booking and instalment while site progress stays in full view.',
    points: ['Leads with follow-up dates', 'Live unit availability', 'Bookings, agreements and dues', 'Site milestones and spend'],
  },
];

/* Public release pages. "latest/download" always serves the newest version. */
const release = (repo: string, file: string) => `https://github.com/jaykumargori/${repo}/releases/latest/download/${file}`;

export const CLOUD_URL = '/app/';

export interface Download {
  label: string;
  detail: string;
  href: string;
}

export const DOWNLOADS: Record<ProductId, Download[]> = {
  suite: [
    { label: 'Windows', detail: '64-bit PC', href: release('aartha-releases', 'AARTHA-Windows-x64.exe') },
    { label: 'Mac', detail: 'Apple chip (M series)', href: release('aartha-releases', 'AARTHA-macOS-arm64.dmg') },
    { label: 'Mac', detail: 'Intel chip', href: release('aartha-releases', 'AARTHA-macOS-x64.dmg') },
  ],
  mill: [
    { label: 'Windows', detail: '64-bit PC', href: release('aartha-mill-releases', 'AARTHA-Mill-Windows-x64.exe') },
    { label: 'Mac', detail: 'Apple chip (M series)', href: release('aartha-mill-releases', 'AARTHA-Mill-macOS-arm64.dmg') },
  ],
  realty: [
    { label: 'Windows', detail: '64-bit PC', href: release('aartha-realty-releases', 'AARTHA-Realty-Windows-x64.exe') },
    { label: 'Mac', detail: 'Apple chip (M series)', href: release('aartha-realty-releases', 'AARTHA-Realty-macOS-arm64.dmg') },
  ],
};
