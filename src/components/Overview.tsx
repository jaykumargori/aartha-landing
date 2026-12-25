import React from 'react';
import { BarChart3, BookOpen, FileText, LayoutDashboard, Package, ShoppingBag, Users, Wallet, Wrench } from 'lucide-react';
import aarthaMarkSvg from '../assets/aartha-mark.svg';

const MENU = [
  [LayoutDashboard, 'Dashboard'],
  [FileText, 'Sales'],
  [ShoppingBag, 'Purchase'],
  [Package, 'Inventory'],
  [Wrench, 'Service'],
  [Users, 'Parties'],
  [Wallet, 'Expenses'],
  [BookOpen, 'Accounts'],
  [BarChart3, 'Reports'],
] as const;
const CARDS = [
  ['Sales', '₹12,48,500', '+14.2% on last month', 'teal'],
  ['Receivables', '₹1,42,800', '4 open invoices', 'blue'],
  ['Cash and bank', '₹8,73,300', '+₹24,500 today', 'teal'],
];
const ROWS = [
  ['INV-0418', 'Kaveri Precision Tools', '₹24,500', 'Paid', 'teal'],
  ['INV-0417', 'Deccan Automation', '₹1,18,000', 'Sent', 'blue'],
  ['INV-0416', 'Sahyadri Engineering', '₹34,200', 'Overdue', 'red'],
];

/* A picture of the Business Suite dashboard. Every size is in em, so the whole
   screen scales with the cube frame around it. */
export const Overview: React.FC = () => (
  <div className="ov" role="img" aria-label="AARTHA Business Suite dashboard with sample data: sales ₹12,48,500, receivables ₹1,42,800, cash and bank ₹8,73,300, a rising sales chart and recent invoices.">
    <div className="ov-side">
      <div className="ov-brand">
        <img src={aarthaMarkSvg} alt="" />
        AARTHA
      </div>
      {MENU.map(([Icon, label], index) => (
        <div key={label} className={`ov-item ${index ? '' : 'is-active'}`}>
          <Icon />
          {label}
        </div>
      ))}
    </div>
    <div className="ov-main">
      <div className="ov-head">
        <div>
          <span className="ov-kicker">BUSINESS OVERVIEW</span>
          <b>Good morning</b>
        </div>
        <span className="ov-new">+ New sale</span>
      </div>
      <div className="ov-cards">
        {CARDS.map(([label, value, note, tone]) => (
          <div key={label}>
            <span>{label}</span>
            <b>{value}</b>
            <small className={`tone-${tone}`}>{note}</small>
          </div>
        ))}
      </div>
      <div className="ov-table">
        {ROWS.map(([number, party, amount, status, tone]) => (
          <div key={number}>
            <b>{number}</b>
            <span>{party}</span>
            <b>{amount}</b>
            <i className={`pill-${tone}`}>{status}</i>
          </div>
        ))}
      </div>
      <div className="ov-chart">
        <span>Sales, last 6 months</span>
        <svg viewBox="0 0 300 60" preserveAspectRatio="none">
          <path d="M0 48C30 48 30 40 60 40S90 43 120 41S150 28 180 27S210 20 240 18S270 8 300 7V60H0Z" fill="#2874C8" fillOpacity=".14" />
          <path d="M0 48C30 48 30 40 60 40S90 43 120 41S150 28 180 27S210 20 240 18S270 8 300 7" fill="none" stroke="#2874C8" strokeWidth="2" vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
    </div>
  </div>
);
