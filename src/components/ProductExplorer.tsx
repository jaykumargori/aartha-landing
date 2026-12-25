import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen,
  FileText,
  Package,
  ShoppingBag,
  Users,
  BarChart3,
  Sparkles,
  Wheat,
  FlaskConical,
  Factory,
  Truck,
  Target,
  Building2,
  HardHat,
} from 'lucide-react';
import { PRODUCT_MODULES } from '../data/businessData';
import { PRODUCTS, type ProductId } from '../data/products';
import aarthaMarkSvg from '../assets/aartha-mark.svg';
import './ProductExplorer.css';

const MODULE_ICONS: Record<string, React.ReactNode> = {
  accounting: <BookOpen size={15} />,
  invoicing: <FileText size={15} />,
  inventory: <Package size={15} />,
  'sales-purchases': <ShoppingBag size={15} />,
  parties: <Users size={15} />,
  reports: <BarChart3 size={15} />,
  grain: <Wheat size={15} />,
  lab: <FlaskConical size={15} />,
  factory: <Factory size={15} />,
  truck: <Truck size={15} />,
  leads: <Target size={15} />,
  units: <Building2 size={15} />,
  site: <HardHat size={15} />,
};

const buildSmoothPath = (pts: number[], w: number, h: number): string => {
  const stepX = w / (pts.length - 1);
  const coords = pts.map((v, i) => ({
    x: i * stepX,
    y: h - (v / 100) * (h - 20) - 10,
  }));
  return coords
    .map((c, i) => {
      if (i === 0) return `M ${c.x} ${c.y}`;
      const prev = coords[i - 1];
      const cx = (prev.x + c.x) / 2;
      return `C ${cx} ${prev.y}, ${cx} ${c.y}, ${c.x} ${c.y}`;
    })
    .join(' ');
};

interface ProductExplorerProps {
  product: ProductId;
  onProduct: (product: ProductId) => void;
}

export const ProductExplorer: React.FC<ProductExplorerProps> = ({ product, onProduct }) => {
  const [chosen, setChosen] = useState({ product, index: 0 });
  const modules = PRODUCT_MODULES[product];
  // Each product opens at its first module.
  const activeIndex = chosen.product === product ? chosen.index : 0;
  const active = modules[activeIndex];
  const setActiveIndex = (index: number) => setChosen({ product, index });

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault();
      setActiveIndex((activeIndex + 1) % modules.length);
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      e.preventDefault();
      setActiveIndex((activeIndex - 1 + modules.length) % modules.length);
    }
  };

  const linePath = buildSmoothPath(active.chartPoints, 420, 88);
  const areaPath = `${linePath} L 420 88 L 0 88 Z`;

  return (
    <section
      id="workspace"
      className="exp-section"
      aria-labelledby="exp-heading"
    >
      <div className="container">
        <div className="exp-header">
          <h2 id="exp-heading" className="display-lg exp-title">
            One workspace.
            <br />
            Your entire business.
          </h2>
          <p className="lead exp-subtitle">
            Pick your business and look around.
          </p>
          <div className="ed-switch exp-products" role="tablist" aria-label="AARTHA products">
            {PRODUCTS.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={item.id === product}
                className={`ed-tab ${item.id === product ? 'is-active' : ''}`}
                onClick={() => onProduct(item.id)}
              >
                {item.id === product && (
                  <motion.span layoutId="exp-product-pill" className="ed-tab-pill" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />
                )}
                <span className="ed-tab-text">{item.short}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Mobile Horizontal Tabs */}
        <div className="exp-mobile-tabs" role="tablist" aria-label="Business modules">
          {modules.map((mod, idx) => (
            <button
              key={mod.id}
              type="button"
              role="tab"
              aria-selected={idx === activeIndex}
              className={`exp-mobile-tab ${idx === activeIndex ? 'is-active' : ''}`}
              onClick={() => setActiveIndex(idx)}
            >
              <span className="tabular">{mod.index}</span> {mod.shortLabel}
            </button>
          ))}
        </div>

        <div className="exp-grid">
          {/* Left Editorial Module Navigator */}
          <div
            className="exp-nav"
            role="tablist"
            aria-label="Product modules"
            aria-orientation="vertical"
            onKeyDown={handleKeyDown}
          >
            {modules.map((mod, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={mod.id}
                  id={`exp-tab-${mod.id}`}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`exp-nav-item ${isActive ? 'is-active' : ''}`}
                  onClick={() => setActiveIndex(idx)}
                >
                  {isActive && (
                    <motion.span
                      layoutId="exp-active-line"
                      className="exp-nav-indicator"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    />
                  )}
                  <div className="exp-nav-top">
                    <span className="exp-nav-idx tabular">{mod.index}</span>
                    <span className="exp-nav-title">{mod.title}</span>
                  </div>
                  <p className="exp-nav-desc">{mod.description}</p>
                </button>
              );
            })}
          </div>

          {/* Right Expansive Interactive Product Interface */}
          <div className="exp-stage">
            <div className="exp-app-frame">
              {/* Mini Navy Rail */}
              <aside className="exp-app-rail" aria-hidden="true">
                <div className="exp-rail-logo">
                  <img src={aarthaMarkSvg} alt="" width={24} height={24} />
                </div>
                <div className="exp-rail-icons">
                  {modules.map((mod, idx) => (
                    <button
                      key={mod.id}
                      type="button"
                      tabIndex={-1}
                      className={`exp-rail-btn ${idx === activeIndex ? 'is-active' : ''}`}
                      onClick={() => setActiveIndex(idx)}
                      aria-label={mod.title}
                    >
                      {MODULE_ICONS[mod.icon ?? mod.id]}
                    </button>
                  ))}
                </div>
              </aside>

              {/* Dynamic Workspace Body */}
              <div className="exp-app-body">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={active.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
                    className="exp-module-view"
                  >
                    <div className="exp-mod-head">
                      <div>
                        <div className="exp-mod-eyebrow tabular">MODULE {active.index}</div>
                        <h3 className="exp-mod-title">{active.title}</h3>
                      </div>
                      <span className="exp-mod-badge">Sample data</span>
                    </div>

                    {/* KPI Strip */}
                    <div className="exp-kpi-strip">
                      {active.kpis.map((kpi) => (
                        <div key={kpi.label} className="exp-kpi-cell">
                          <span className="exp-kpi-label">{kpi.label}</span>
                          <span className="exp-kpi-val tabular">{kpi.value}</span>
                          <span className={`exp-kpi-delta tone-${kpi.tone}`}>{kpi.delta}</span>
                        </div>
                      ))}
                    </div>

                    {/* Table */}
                    <div className="exp-table-wrap">
                      <table className="exp-table">
                        <thead>
                          <tr>
                            {active.columns.map((col) => (
                              <th key={col}>{col}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {active.rows.map((row, rIdx) => (
                            <tr key={rIdx}>
                              {row.cells.map((cell, cIdx) => (
                                <td
                                  key={cIdx}
                                  className={cIdx === 0 || cIdx === 3 ? 'tabular exp-cell-strong' : ''}
                                >
                                  {cell}
                                </td>
                              ))}
                              {row.status && (
                                <td>
                                  <span className={`exp-pill pill-${row.status.tone}`}>
                                    {row.status.text}
                                  </span>
                                </td>
                              )}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* Contextual Chart & Annotation */}
                    <div className="exp-bottom-row">
                      <div className="exp-chart-box">
                        <div className="exp-chart-head">{active.chartLabel}</div>
                        <svg viewBox="0 0 420 88" className="exp-chart-svg" aria-hidden="true">
                          <defs>
                            <linearGradient id={`expGrad-${active.id}`} x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#2874C8" stopOpacity="0.2" />
                              <stop offset="100%" stopColor="#2874C8" stopOpacity="0" />
                            </linearGradient>
                          </defs>
                          <motion.path
                            d={areaPath}
                            fill={`url(#expGrad-${active.id})`}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.45 }}
                          />
                          <motion.path
                            d={linePath}
                            fill="none"
                            stroke="#2874C8"
                            strokeWidth="2.4"
                            strokeLinecap="round"
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                          />
                        </svg>
                      </div>

                      <div className="exp-annotation">
                        <Sparkles size={14} className="exp-ann-icon" />
                        <span>{active.annotation}</span>
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
