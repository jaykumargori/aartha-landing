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

/* For customers who already use AARTHA Cloud. */
export const CLOUD_URL = '/app/';
