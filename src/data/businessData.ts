export const formatINR = (value: number, showDecimals = false): string => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  }).format(value);
};

/* Mathematically consistent sample transaction data */
export const SAMPLE_TRANSACTION = {
  invoiceNo: 'INV-2026-0418',
  date: '22 Dec 2026',
  dueDate: '05 Jan 2027',
  customer: 'Kaveri Precision Tools Pvt. Ltd.',
  customerGstin: '29AABCK4821M1Z5',
  customerCity: 'Bengaluru, Karnataka',
  itemName: 'Precision Servo Valve — SV-40',
  hsn: '8481',
  qty: 5,
  unitPrice: 4375, // 5 * 4375 = 21,875
  taxableValue: 21875,
  cgstRate: 6,
  sgstRate: 6,
  cgst: 1312.5,
  sgst: 1312.5,
  gstTotal: 2625,
  invoiceTotal: 24500, // 21,875 + 2,625 = 24,500 EXACT
  stockBefore: 120,
  stockAfter: 115,
  priorReceivable: 48000,
  receivableWithInvoice: 72500, // 48,000 + 24,500
  priorSales: 1226625, // 12,26,625 + 21,875 = 12,48,500
  salesAfter: 1248500,
  priorExpenses: 375200,
  priorBank: 848800, // 8,48,800 + 24,500 = 8,73,300
  bankAfter: 873300,
  paymentRef: 'NEFT/IN42612228941',
  paymentMode: 'NEFT · HDFC Current A/c',
};

import type { ProductId } from './products';

export type ModuleIcon = 'accounting' | 'invoicing' | 'inventory' | 'sales-purchases' | 'parties' | 'reports' | 'grain' | 'lab' | 'factory' | 'truck' | 'leads' | 'units' | 'site';

export interface ExplorerModule {
  id: string;
  icon?: ModuleIcon;
  index: string;
  title: string;
  shortLabel: string;
  description: string;
  kpis: { label: string; value: string; delta: string; tone: 'blue' | 'teal' | 'amber' | 'neutral' }[];
  columns: string[];
  rows: { cells: string[]; status?: { text: string; tone: 'teal' | 'blue' | 'amber' | 'red' } }[];
  annotation: string;
  chartLabel: string;
  chartPoints: number[];
}

export const EXPLORER_MODULES: ExplorerModule[] = [
  {
    id: 'accounting',
    index: '01',
    title: 'Accounting & Finance',
    shortLabel: 'Accounting',
    description: 'Double-entry ledgers, cashbook and trial balance, posted from every bill you save.',
    kpis: [
      { label: 'Bank & Cash', value: '₹8,73,300', delta: '+₹24,500 today', tone: 'teal' },
      { label: 'Total Receivables', value: '₹1,42,800', delta: '4 open invoices', tone: 'blue' },
      { label: 'Output GST Payable', value: '₹18,450', delta: 'Reconciled', tone: 'neutral' },
    ],
    columns: ['Voucher', 'Account', 'Type', 'Amount', 'Status'],
    rows: [
      { cells: ['JRN-1094', 'Kaveri Precision Tools', 'Receipt', '₹24,500'], status: { text: 'Posted', tone: 'teal' } },
      { cells: ['JRN-1093', 'INV-2026-0418 Sales', 'Invoice', '₹24,500'], status: { text: 'Balanced', tone: 'blue' } },
      { cells: ['JRN-1092', 'Narmada Freight Logistics', 'Expense', '₹12,400'], status: { text: 'Verified', tone: 'teal' } },
      { cells: ['JRN-1091', 'Industrial Power Utility', 'Payable', '₹18,900'], status: { text: 'Due 28 Dec', tone: 'amber' } },
    ],
    annotation: 'Every voucher updates trial balance instantaneously.',
    chartLabel: 'Cash position (last 6 months)',
    chartPoints: [54, 61, 58, 72, 79, 88],
  },
  {
    id: 'invoicing',
    index: '02',
    title: 'Smart Invoicing',
    shortLabel: 'Invoicing',
    description: 'Create GST and non-GST bills with tax split for you and payments tracked to the last rupee.',
    kpis: [
      { label: 'Invoiced (Dec)', value: '₹12,48,500', delta: '+14.2% vs Nov', tone: 'teal' },
      { label: 'Collected', value: '₹11,05,700', delta: '88.6% rate', tone: 'blue' },
      { label: 'Overdue', value: '₹34,200', delta: '2 reminders sent', tone: 'amber' },
    ],
    columns: ['Invoice #', 'Customer', 'Due Date', 'Total', 'Status'],
    rows: [
      { cells: ['INV-2026-0418', 'Kaveri Precision Tools', '05 Jan 2027', '₹24,500'], status: { text: 'Paid', tone: 'teal' } },
      { cells: ['INV-2026-0417', 'Deccan Automation', '02 Jan 2027', '₹1,18,000'], status: { text: 'Sent', tone: 'blue' } },
      { cells: ['INV-2026-0416', 'Sahyadri Engineering', '19 Dec 2026', '₹34,200'], status: { text: 'Overdue', tone: 'red' } },
      { cells: ['INV-2026-0415', 'Vindhya Hydraulics', '29 Dec 2026', '₹76,400'], status: { text: 'Paid', tone: 'teal' } },
    ],
    annotation: 'CGST, SGST, and IGST split automatically from GSTIN.',
    chartLabel: 'Invoice velocity (weekly)',
    chartPoints: [42, 68, 55, 81, 74, 92],
  },
  {
    id: 'inventory',
    index: '03',
    title: 'Inventory Management',
    shortLabel: 'Inventory',
    description: 'Live stock, serial numbers and HSN details, linked to every sale and purchase.',
    kpis: [
      { label: 'Active SKUs', value: '1,248', delta: '14 low stock', tone: 'neutral' },
      { label: 'Stock Valuation', value: '₹19,64,200', delta: 'At purchase cost', tone: 'blue' },
      { label: 'Last Movement', value: 'SV-40 (-5)', delta: '115 units left', tone: 'teal' },
    ],
    columns: ['SKU', 'Item Name', 'In Stock', 'Value', 'Status'],
    rows: [
      { cells: ['SV-40', 'Precision Servo Valve', '115 units', '₹5,03,125'], status: { text: 'Healthy', tone: 'teal' } },
      { cells: ['HB-12', 'Hydraulic Bearing Set', '18 units', '₹64,800'], status: { text: 'Low Stock', tone: 'amber' } },
      { cells: ['CP-88', 'CNC Coupling Flange', '240 units', '₹3,36,000'], status: { text: 'Healthy', tone: 'teal' } },
      { cells: ['MS-09', 'Micro Solenoid Coil', '8 units', '₹22,400'], status: { text: 'Reorder', tone: 'red' } },
    ],
    annotation: 'Every sale deducts stock automatically.',
    chartLabel: 'Stock turnover index',
    chartPoints: [62, 66, 71, 69, 77, 84],
  },
  {
    id: 'sales-purchases',
    index: '04',
    title: 'Sales & Purchases',
    shortLabel: 'Sales & Buy',
    description: 'Quotations, challans, purchase bills and sales bills in one connected flow.',
    kpis: [
      { label: 'Quotations', value: '₹14,82,000', delta: '32 sent', tone: 'teal' },
      { label: 'Purchase Bills', value: '₹3,75,200', delta: '19 recorded', tone: 'neutral' },
      { label: 'Gross Margin', value: '69.9%', delta: 'Within target', tone: 'blue' },
    ],
    columns: ['Document', 'Party', 'Type', 'Value', 'Status'],
    rows: [
      { cells: ['SI-884', 'Kaveri Precision Tools', 'Sale', '₹24,500'], status: { text: 'Invoiced', tone: 'teal' } },
      { cells: ['PI-412', 'Bharat Alloys Ltd.', 'Purchase', '₹1,42,000'], status: { text: 'Received', tone: 'teal' } },
      { cells: ['QT-883', 'Deccan Automation', 'Quote', '₹1,18,000'], status: { text: 'Sent', tone: 'blue' } },
      { cells: ['PI-411', 'Apex Seals India', 'Purchase', '₹58,500'], status: { text: 'Pending', tone: 'amber' } },
    ],
    annotation: 'Stock and balances update as each bill is saved.',
    chartLabel: 'Net trade flow',
    chartPoints: [48, 56, 63, 70, 74, 86],
  },
  {
    id: 'parties',
    index: '05',
    title: 'Customers & Suppliers',
    shortLabel: 'Parties',
    description: 'Party profiles with GSTIN, contact details, history and running balances.',
    kpis: [
      { label: 'Customers', value: '186', delta: '+9 this quarter', tone: 'blue' },
      { label: 'Suppliers', value: '64', delta: 'All verified', tone: 'neutral' },
      { label: 'Receivables', value: '₹1,42,800', delta: '4 open invoices', tone: 'teal' },
    ],
    columns: ['Party Name', 'City', 'Type', 'Balance', 'Status'],
    rows: [
      { cells: ['Kaveri Precision Tools', 'Bengaluru', 'Customer', '₹48,000 Dr'], status: { text: 'Current', tone: 'teal' } },
      { cells: ['Bharat Alloys Ltd.', 'Pune', 'Supplier', '₹1,42,000 Cr'], status: { text: 'Verified', tone: 'blue' } },
      { cells: ['Sahyadri Engineering', 'Chennai', 'Customer', '₹34,200 Dr'], status: { text: 'Follow-up', tone: 'amber' } },
      { cells: ['Vindhya Hydraulics', 'Indore', 'Customer', '₹0'], status: { text: 'Settled', tone: 'teal' } },
    ],
    annotation: 'One view shows every bill, payment and service job.',
    chartLabel: 'Active party retention',
    chartPoints: [78, 80, 83, 85, 89, 94],
  },
  {
    id: 'reports',
    index: '06',
    title: 'Reports & Analytics',
    shortLabel: 'Reports',
    description: 'Business performance, trial balance, GST and HSN summaries, ready to export.',
    kpis: [
      { label: 'Net Revenue', value: '₹12,48,500', delta: 'FY 2026–27 Q3', tone: 'blue' },
      { label: 'Operating Expenses', value: '₹3,75,200', delta: '30.1% of sales', tone: 'neutral' },
      { label: 'Net Surplus', value: '₹8,73,300', delta: '+18.4% YoY', tone: 'teal' },
    ],
    columns: ['Report', 'Period', 'Scope', 'Last Updated', 'Format'],
    rows: [
      { cells: ['Sales & Purchase Summary', 'Q3 FY26–27', 'Company', 'Just now'], status: { text: 'Live', tone: 'teal' } },
      { cells: ['Trial Balance', 'As of 22 Dec', 'Accounts', 'Just now'], status: { text: 'Balanced', tone: 'blue' } },
      { cells: ['GST & HSN Summary', 'Dec 2026', 'Tax', '2 min ago'], status: { text: 'Ready', tone: 'teal' } },
      { cells: ['Customer Balances', 'As of 22 Dec', 'Parties', '5 min ago'], status: { text: 'Updated', tone: 'blue' } },
    ],
    annotation: 'Export any register to a spreadsheet.',
    chartLabel: 'Operating surplus trend',
    chartPoints: [38, 52, 60, 68, 76, 91],
  },
];

/* Mill: 10 tonnes of wheat at ₹22/kg, milled at 98% recovery. */
export const MILL_MODULES: ExplorerModule[] = [
  {
    id: 'mill-purchase', icon: 'grain', index: '01', title: 'Grain Purchase', shortLabel: 'Purchase',
    description: 'Order grain in tonnes. Commission, hamali and freight become part of the landed cost.',
    kpis: [
      { label: 'Grain Received', value: '10,000 kg', delta: 'Wheat · Gujarat', tone: 'teal' },
      { label: 'Landed Cost', value: '₹22.90/kg', delta: 'Base ₹22.00', tone: 'blue' },
      { label: 'Payable', value: '₹1,29,000', delta: 'Due in 15 days', tone: 'amber' },
    ],
    columns: ['Order', 'Supplier', 'Tonnes', 'Total', 'Status'],
    rows: [
      { cells: ['PUR-31', 'Saurashtra Grain Co.', '10 t', '₹2,29,000'], status: { text: 'Received', tone: 'teal' } },
      { cells: ['PUR-30', 'Bhal Wheat Traders', '8 t', '₹1,84,000'], status: { text: 'Part received', tone: 'amber' } },
      { cells: ['PUR-29', 'Narmada Agro', '12 t', '₹2,71,200'], status: { text: 'Paid', tone: 'teal' } },
      { cells: ['PUR-28', 'Kutch Grain Depot', '6 t', '₹1,38,600'], status: { text: 'Ordered', tone: 'blue' } },
    ],
    annotation: 'Every kilogram carries its true landed cost into production.',
    chartLabel: 'Grain received (last 6 weeks)', chartPoints: [48, 62, 55, 74, 68, 86],
  },
  {
    id: 'mill-quality', icon: 'lab', index: '02', title: 'Quality Lab', shortLabel: 'Quality',
    description: 'Test moisture, foreign matter and damage. Only released lots can enter a batch.',
    kpis: [
      { label: 'Lots Tested', value: '24', delta: 'This month', tone: 'neutral' },
      { label: 'Released', value: '22', delta: 'Ready to mill', tone: 'teal' },
      { label: 'On Hold', value: '2', delta: 'Under review', tone: 'amber' },
    ],
    columns: ['Lot', 'Material', 'Moisture', 'Result', 'Status'],
    rows: [
      { cells: ['LOT-118', 'Wheat', '11.0%', 'Pass'], status: { text: 'Released', tone: 'teal' } },
      { cells: ['LOT-117', 'Wheat', '11.4%', 'Pass'], status: { text: 'Released', tone: 'teal' } },
      { cells: ['LOT-116', 'Wheat', '13.2%', 'Deviation'], status: { text: 'On hold', tone: 'amber' } },
      { cells: ['LOT-115', 'Maize', '14.1%', 'Fail'], status: { text: 'Rejected', tone: 'red' } },
    ],
    annotation: 'A failed lot stays out of production until it is reviewed.',
    chartLabel: 'Lots released', chartPoints: [70, 74, 71, 82, 85, 91],
  },
  {
    id: 'mill-production', icon: 'factory', index: '03', title: 'Milling & Batches', shortLabel: 'Milling',
    description: 'Start a run, record packed bags and see recovery, waste and cost per kilogram.',
    kpis: [
      { label: 'Packed Output', value: '6,860 kg', delta: '14 batches', tone: 'teal' },
      { label: 'Recovery', value: '98%', delta: 'Of 7,000 kg input', tone: 'blue' },
      { label: 'Waste', value: '140 kg', delta: '2% of input', tone: 'neutral' },
    ],
    columns: ['Batch', 'Grain', 'Input', 'Output', 'Status'],
    rows: [
      { cells: ['B-114', 'Wheat', '500 kg', '490 kg'], status: { text: 'Completed', tone: 'teal' } },
      { cells: ['B-113', 'Wheat', '500 kg', '490 kg'], status: { text: 'Completed', tone: 'teal' } },
      { cells: ['B-112', 'Wheat', '500 kg', '490 kg'], status: { text: 'Completed', tone: 'teal' } },
      { cells: ['B-115', 'Wheat', '500 kg', '—'], status: { text: 'Running', tone: 'blue' } },
    ],
    annotation: 'Power, wages and grain together give the cost of every bag.',
    chartLabel: 'Packed output (last 6 weeks)', chartPoints: [52, 58, 66, 63, 78, 88],
  },
  {
    id: 'mill-stock', icon: 'inventory', index: '04', title: 'Packed Stock', shortLabel: 'Stock',
    description: 'Grain, packed products and empty bags. Older lots go out first, before they expire.',
    kpis: [
      { label: 'Finished Goods', value: '4,045 kg', delta: 'Atta and feed', tone: 'teal' },
      { label: 'Raw Grain', value: '3,000 kg', delta: 'Wheat', tone: 'blue' },
      { label: 'Low Stock', value: '1 item', delta: 'Below reorder level', tone: 'amber' },
    ],
    columns: ['Item', 'Type', 'Available', 'Value', 'Status'],
    rows: [
      { cells: ['Atta 5 kg', 'Finished', '2,785 kg', '₹76,184'], status: { text: 'Healthy', tone: 'teal' } },
      { cells: ['Cattle Feed 30 kg', 'Finished', '1,260 kg', '₹32,787'], status: { text: 'Healthy', tone: 'teal' } },
      { cells: ['Wheat', 'Raw', '3,000 kg', '₹68,700'], status: { text: 'Healthy', tone: 'teal' } },
      { cells: ['5 kg bags', 'Packing', '880 bags', '₹7,040'], status: { text: 'Low stock', tone: 'amber' } },
    ],
    annotation: 'First to expire is first to leave.',
    chartLabel: 'Stock value', chartPoints: [60, 64, 61, 70, 74, 80],
  },
  {
    id: 'mill-dispatch', icon: 'truck', index: '05', title: 'Dispatch', shortLabel: 'Dispatch',
    description: 'Send each invoice with a vehicle, driver and destination, then mark the gate-out.',
    kpis: [
      { label: 'Delivered', value: '1,850 kg', delta: 'This week', tone: 'teal' },
      { label: 'At the Gate', value: '2', delta: 'Awaiting gate-out', tone: 'amber' },
      { label: 'Vehicles', value: '3', delta: 'Running costs tracked', tone: 'neutral' },
    ],
    columns: ['Invoice', 'Customer', 'Vehicle', 'Weight', 'Status'],
    rows: [
      { cells: ['KD-214', 'Shree Mart', 'GJ-12-4410', '360 kg'], status: { text: 'Delivered', tone: 'teal' } },
      { cells: ['KD-213', 'City Provision', 'GJ-12-4410', '280 kg'], status: { text: 'Delivered', tone: 'teal' } },
      { cells: ['KD-215', 'Annapurna Stores', 'GJ-12-7788', '195 kg'], status: { text: 'Loading', tone: 'amber' } },
      { cells: ['KD-216', 'Farm Feed Depot', 'GJ-12-1200', '600 kg'], status: { text: 'Loading', tone: 'amber' } },
    ],
    annotation: 'Every delivery stays linked to its invoice.',
    chartLabel: 'Dispatched weight', chartPoints: [44, 57, 52, 69, 73, 85],
  },
  {
    id: 'mill-reports', icon: 'reports', index: '06', title: 'Plant & Profit', shortLabel: 'Profit',
    description: 'Daily sales against salaries, EMI and expenses, with the target for the days left.',
    kpis: [
      { label: 'Net Sales', value: '₹3,42,000', delta: 'This month', tone: 'blue' },
      { label: 'Gross Profit', value: '₹95,760', delta: '28% margin', tone: 'teal' },
      { label: 'Daily Target', value: '₹11,500', delta: '6 days left', tone: 'amber' },
    ],
    columns: ['Report', 'Period', 'Covers', 'Updated', 'Status'],
    rows: [
      { cells: ['Profit & Loss', 'Dec 2026', 'Whole mill', 'Just now'], status: { text: 'Live', tone: 'teal' } },
      { cells: ['Stock Value', 'Today', 'All items', 'Just now'], status: { text: 'Live', tone: 'teal' } },
      { cells: ['Top Expenses', 'Dec 2026', 'Costs', '2 min ago'], status: { text: 'Ready', tone: 'blue' } },
      { cells: ['Top Customers', 'Dec 2026', 'Sales', '2 min ago'], status: { text: 'Ready', tone: 'blue' } },
    ],
    annotation: 'Know by noon whether today covers its costs.',
    chartLabel: 'Sales against target', chartPoints: [40, 51, 58, 66, 79, 90],
  },
];

/* Realty: 12 units, of which 4 available, 4 booked, 1 blocked, 2 sold, 1 handed over. */
export const REALTY_MODULES: ExplorerModule[] = [
  {
    id: 'realty-leads', icon: 'leads', index: '01', title: 'Leads & Follow-ups', shortLabel: 'Leads',
    description: 'Capture every enquiry with its source and the next date to call, visit or close.',
    kpis: [
      { label: 'Open Leads', value: '18', delta: '6 new this week', tone: 'blue' },
      { label: 'Site Visits', value: '7', delta: 'Planned', tone: 'teal' },
      { label: 'Overdue', value: '3', delta: 'Follow up today', tone: 'amber' },
    ],
    columns: ['Lead', 'Interested in', 'Source', 'Next step', 'Status'],
    rows: [
      { cells: ['Pooja T.', '2 BHK', 'Hoarding', 'Today'], status: { text: 'Negotiation', tone: 'blue' } },
      { cells: ['Harsh V.', 'Office', 'Website', '26 Dec'], status: { text: 'New', tone: 'teal' } },
      { cells: ['Sneha K.', '3 BHK', 'Referral', '27 Dec'], status: { text: 'Contacted', tone: 'blue' } },
      { cells: ['Dhaval M.', 'Plot', 'Portal', '24 Dec'], status: { text: 'Overdue', tone: 'red' } },
    ],
    annotation: 'No enquiry is forgotten between two calls.',
    chartLabel: 'New enquiries (last 6 weeks)', chartPoints: [38, 49, 57, 54, 72, 84],
  },
  {
    id: 'realty-units', icon: 'units', index: '02', title: 'Unit Inventory', shortLabel: 'Units',
    description: 'Flats, offices and plots with area, facing and price, and what is free right now.',
    kpis: [
      { label: 'Available', value: '4 of 12', delta: 'Ready to book', tone: 'teal' },
      { label: 'Booked', value: '4', delta: 'Agreements open', tone: 'blue' },
      { label: 'Blocked', value: '1', delta: 'On hold for buyer', tone: 'amber' },
    ],
    columns: ['Unit', 'Project', 'Type', 'Area', 'Status'],
    rows: [
      { cells: ['A-101', 'Skyline Residency', '2 BHK', '1,100 sq ft'], status: { text: 'Booked', tone: 'blue' } },
      { cells: ['A-201', 'Skyline Residency', '3 BHK', '1,550 sq ft'], status: { text: 'Available', tone: 'teal' } },
      { cells: ['O-201', 'Riverfront Park', 'Office', '1,700 sq ft'], status: { text: 'Sold', tone: 'teal' } },
      { cells: ['B-201', 'Skyline Residency', '4 BHK', '2,100 sq ft'], status: { text: 'Blocked', tone: 'amber' } },
    ],
    annotation: 'A booked unit cannot be booked twice.',
    chartLabel: 'Units booked', chartPoints: [22, 34, 41, 55, 63, 76],
  },
  {
    id: 'realty-bookings', icon: 'invoicing', index: '03', title: 'Bookings & Agreements', shortLabel: 'Bookings',
    description: 'Book, sign, register and hand over. Each stage is dated and kept with the buyer.',
    kpis: [
      { label: 'Active Bookings', value: '7', delta: '4 this month', tone: 'blue' },
      { label: 'Agreement Value', value: '₹6.42 Cr', delta: 'Across 2 projects', tone: 'teal' },
      { label: 'To Register', value: '2', delta: 'Papers pending', tone: 'amber' },
    ],
    columns: ['Booking', 'Buyer', 'Unit', 'Value', 'Status'],
    rows: [
      { cells: ['BK-07', 'Riya S.', 'O-201', '₹85,00,000'], status: { text: 'Registered', tone: 'teal' } },
      { cells: ['BK-05', 'Omkar Ent.', 'PH-1', '₹2,25,00,000'], status: { text: 'Agreement', tone: 'blue' } },
      { cells: ['BK-04', 'Meera J.', 'B-101', '₹56,10,000'], status: { text: 'Booked', tone: 'blue' } },
      { cells: ['BK-01', 'Riya S.', 'A-101', '₹57,20,000'], status: { text: 'Handed over', tone: 'teal' } },
    ],
    annotation: 'From token to keys, every step in one record.',
    chartLabel: 'Bookings value', chartPoints: [30, 42, 50, 61, 80, 89],
  },
  {
    id: 'realty-payments', icon: 'accounting', index: '04', title: 'Collections & Dues', shortLabel: 'Collections',
    description: 'Record receipts against bookings and see what is due next, buyer by buyer.',
    kpis: [
      { label: 'Collected', value: '₹1.58 Cr', delta: '25% of value', tone: 'teal' },
      { label: 'Outstanding', value: '₹4.84 Cr', delta: '7 active bookings', tone: 'blue' },
      { label: 'Due This Week', value: '₹9,00,000', delta: '1 buyer', tone: 'amber' },
    ],
    columns: ['Receipt', 'Buyer', 'Mode', 'Amount', 'Status'],
    rows: [
      { cells: ['RC-12', 'Riya S.', 'Bank', '₹8,50,000'], status: { text: 'Received', tone: 'teal' } },
      { cells: ['RC-08', 'Meera J.', 'UPI', '₹3,00,000'], status: { text: 'Received', tone: 'teal' } },
      { cells: ['RC-05', 'Amit P.', 'NEFT', '₹8,50,000'], status: { text: 'Received', tone: 'teal' } },
      { cells: ['Next', 'Neha & Karan D.', '—', '₹9,00,000'], status: { text: 'Due 28 Dec', tone: 'amber' } },
    ],
    annotation: 'Balances follow the agreement, not a notebook.',
    chartLabel: 'Collections (last 6 months)', chartPoints: [28, 39, 47, 60, 71, 87],
  },
  {
    id: 'realty-site', icon: 'site', index: '05', title: 'Site Progress', shortLabel: 'Site',
    description: 'Plan milestones, update progress and record what each stage has cost.',
    kpis: [
      { label: 'Progress', value: '46%', delta: 'Average of 3 projects', tone: 'blue' },
      { label: 'Milestones', value: '6', delta: '2 completed', tone: 'teal' },
      { label: 'Running Late', value: '1', delta: 'Needs attention', tone: 'amber' },
    ],
    columns: ['Milestone', 'Project', 'Stage', 'Progress', 'Status'],
    rows: [
      { cells: ['Foundation', 'Skyline Residency', 'Structure', '100%'], status: { text: 'Done', tone: 'teal' } },
      { cells: ['Tower A slab', 'Skyline Residency', 'Structure', '65%'], status: { text: 'On track', tone: 'blue' } },
      { cells: ['Facade', 'Riverfront Park', 'Finishing', '20%'], status: { text: 'Late', tone: 'red' } },
      { cells: ['Layout approval', 'Green Meadows', 'Approval', '40%'], status: { text: 'On track', tone: 'blue' } },
    ],
    annotation: 'Material, spend and progress in the same place.',
    chartLabel: 'Site progress', chartPoints: [18, 29, 38, 46, 58, 69],
  },
  {
    id: 'realty-reports', icon: 'reports', index: '06', title: 'Project Reports', shortLabel: 'Reports',
    description: 'Sales, collections, spend and stock for every project, for any period.',
    kpis: [
      { label: 'Projects', value: '3', delta: '2 ongoing', tone: 'neutral' },
      { label: 'Booked This Month', value: '₹2.84 Cr', delta: '4 bookings', tone: 'teal' },
      { label: 'Net Cash Flow', value: '₹29,07,000', delta: 'This month', tone: 'blue' },
    ],
    columns: ['Report', 'Period', 'Covers', 'Updated', 'Status'],
    rows: [
      { cells: ['Project Performance', 'To date', 'All projects', 'Just now'], status: { text: 'Live', tone: 'teal' } },
      { cells: ['Sales & Collections', 'Dec 2026', 'Buyers', 'Just now'], status: { text: 'Live', tone: 'teal' } },
      { cells: ['Site Store', 'Today', 'Materials', '2 min ago'], status: { text: 'Ready', tone: 'blue' } },
      { cells: ['Expenses', 'Dec 2026', 'Costs', '2 min ago'], status: { text: 'Ready', tone: 'blue' } },
    ],
    annotation: 'See which project pays for itself.',
    chartLabel: 'Net cash flow', chartPoints: [32, 40, 52, 58, 73, 85],
  },
];

export const PRODUCT_MODULES: Record<ProductId, ExplorerModule[]> = {
  suite: EXPLORER_MODULES,
  mill: MILL_MODULES,
  realty: REALTY_MODULES,
};

export type PeriodKey = 'month' | 'quarter' | 'year';

export interface FinancialPoint {
  label: string;
  revenue: number;
  expenses: number;
  cashFlow: number;
  receivables: number;
}

export interface PeriodDataset {
  label: string;
  summary: {
    revenue: number;
    expenses: number;
    netCashFlow: number; // Always revenue - expenses
    receivables: number;
  };
  points: FinancialPoint[];
}

export const FINANCIAL_PERIODS: Record<PeriodKey, PeriodDataset> = {
  quarter: {
    label: 'Q3 FY 2026–27',
    summary: {
      revenue: 1248500,
      expenses: 375200,
      netCashFlow: 873300,
      receivables: 142800,
    },
    points: [
      { label: 'Jul', revenue: 168000, expenses: 54000, cashFlow: 114000, receivables: 31000 },
      { label: 'Aug', revenue: 184500, expenses: 59200, cashFlow: 125300, receivables: 28000 },
      { label: 'Sep', revenue: 196000, expenses: 61500, cashFlow: 134500, receivables: 24500 },
      { label: 'Oct', revenue: 214000, expenses: 64800, cashFlow: 149200, receivables: 22100 },
      { label: 'Nov', revenue: 231000, expenses: 66200, cashFlow: 164800, receivables: 19800 },
      { label: 'Dec', revenue: 255000, expenses: 69500, cashFlow: 185500, receivables: 17400 },
    ],
  },
  month: {
    label: 'December 2026',
    summary: {
      revenue: 255000,
      expenses: 69500,
      netCashFlow: 185500,
      receivables: 48000,
    },
    points: [
      { label: 'W1', revenue: 52000, expenses: 15800, cashFlow: 36200, receivables: 14000 },
      { label: 'W2', revenue: 61500, expenses: 17200, cashFlow: 44300, receivables: 11500 },
      { label: 'W3', revenue: 68000, expenses: 18100, cashFlow: 49900, receivables: 12500 },
      { label: 'W4', revenue: 73500, expenses: 18400, cashFlow: 55100, receivables: 10000 },
    ],
  },
  year: {
    label: 'FY 2026–27 YTD',
    summary: {
      revenue: 2486000,
      expenses: 784500,
      netCashFlow: 1701500,
      receivables: 198400,
    },
    points: [
      { label: 'Apr', revenue: 240000, expenses: 82000, cashFlow: 158000, receivables: 42000 },
      { label: 'Jun', revenue: 295000, expenses: 94000, cashFlow: 201000, receivables: 39000 },
      { label: 'Aug', revenue: 352000, expenses: 111000, cashFlow: 241000, receivables: 36500 },
      { label: 'Oct', revenue: 445000, expenses: 142000, cashFlow: 303000, receivables: 31900 },
      { label: 'Nov', revenue: 524000, expenses: 164500, cashFlow: 359500, receivables: 26000 },
      { label: 'Dec', revenue: 630000, expenses: 191000, cashFlow: 439000, receivables: 23000 },
    ],
  },
};

export interface EditionOption {
  id: ProductId;
  name: string;
  tagline: string;
  summary: string;
  highlights: string[];
  environment: string;
  availability: string;
  metrics: { label: string; value: string }[];
}

export const EDITIONS: EditionOption[] = [
  {
    id: 'suite',
    name: 'Business Suite',
    tagline: 'For shops, traders and service centres',
    summary: 'Billing, stock, service jobs and accounts for everyday business. Keep it on your computer, or use AARTHA Cloud from any browser.',
    highlights: ['GST and non-GST billing', 'Several companies, kept separate', 'Staff logins with permissions', 'Backup and restore'],
    environment: 'Billing to books',
    availability: 'Windows · Mac · Cloud',
    metrics: [
      { label: 'Works', value: 'Offline' },
      { label: 'Storage', value: 'PC or Cloud' },
      { label: 'Phone', value: 'On Cloud' },
    ],
  },
  {
    id: 'mill',
    name: 'Mill',
    tagline: 'For flour, atta and cattle feed mills',
    summary: 'Follow grain from purchase to the delivery vehicle, with quality checks and true cost at every step.',
    highlights: ['Landed cost for every lot', 'Quality checks before milling', 'Recovery and waste by batch', 'Monthly profit and daily target'],
    environment: 'Grain to gate-out',
    availability: 'Windows · Mac',
    metrics: [
      { label: 'Works', value: 'Offline' },
      { label: 'Storage', value: 'Your PC' },
      { label: 'Staff', value: 'Own logins' },
    ],
  },
  {
    id: 'realty',
    name: 'Realty',
    tagline: 'For builders and property developers',
    summary: 'Leads, units, bookings, collections and construction for all your projects, side by side.',
    highlights: ['Follow-ups and site visits', 'Units by project and tower', 'Dues and receipts by buyer', 'RERA number on each project'],
    environment: 'Enquiry to handover',
    availability: 'Windows · Mac',
    metrics: [
      { label: 'Works', value: 'Offline' },
      { label: 'Storage', value: 'Your PC' },
      { label: 'Staff', value: 'Own logins' },
    ],
  },
];
