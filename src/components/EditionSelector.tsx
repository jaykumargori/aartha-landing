import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Check, Factory, Building2, ShieldCheck, Store } from 'lucide-react';
import { EDITIONS } from '../data/businessData';
import type { ProductId } from '../data/products';
import aarthaMarkSvg from '../assets/aartha-mark.svg';
import './EditionSelector.css';

const ICONS = { suite: <Store size={15} />, mill: <Factory size={15} />, realty: <Building2 size={15} /> };

export const EditionSelector: React.FC<{ onGet: (product: ProductId) => void }> = ({ onGet }) => {
  const [selectedId, setSelectedId] = useState<ProductId>('suite');
  const active = EDITIONS.find((e) => e.id === selectedId) ?? EDITIONS[0];

  return (
    <section id="editions" className="ed-section" aria-labelledby="ed-heading">
      <div className="container">
        <div className="ed-top">
          <div>
            <h2 id="ed-heading" className="display-md ed-title">
              Built for how you operate.
            </h2>
            <p className="lead ed-subtitle">
              Three editions, one familiar way of working.
            </p>
          </div>

          <div className="ed-switch" role="tablist" aria-label="AARTHA editions">
            {EDITIONS.map((ed) => {
              const isSelected = ed.id === selectedId;
              return (
                <button
                  key={ed.id}
                  id={`ed-tab-${ed.id}`}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={`ed-tab ${isSelected ? 'is-active' : ''}`}
                  onClick={() => setSelectedId(ed.id)}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="ed-active-pill"
                      className="ed-tab-pill"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    />
                  )}
                  <span className="ed-tab-text">{ed.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={active.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            className="ed-panel"
          >
            <div className="ed-panel-left">
              <div className="ed-env-tag">
                {ICONS[active.id]}
                <span>{active.availability}</span>
              </div>
              <h3 className="ed-panel-title">{active.name}</h3>
              <p className="ed-panel-tagline">{active.tagline}</p>
              <p className="ed-panel-summary">{active.summary}</p>

              <ul className="ed-list">
                {active.highlights.map((item) => (
                  <li key={item}>
                    <Check size={16} className="ed-check" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <button type="button" className="ed-get" onClick={() => onGet(active.id)}>
                <span>Ask about {active.name}</span>
                <ArrowRight size={16} strokeWidth={2.2} />
              </button>
            </div>

            <div className="ed-panel-right">
              <div className="ed-preview-card">
                <div className="ed-preview-head">
                  <img src={aarthaMarkSvg} alt="" width={26} height={26} />
                  <div>
                    <div className="ed-preview-name">AARTHA · {active.name}</div>
                    <div className="ed-preview-sub">{active.environment}</div>
                  </div>
                  <ShieldCheck size={18} className="ed-shield" />
                </div>

                <div className="ed-preview-metrics">
                  {active.metrics.map((m) => (
                    <div key={m.label} className="ed-pm-cell">
                      <span className="ed-pm-label">{m.label}</span>
                      <span className="ed-pm-val tabular">{m.value}</span>
                    </div>
                  ))}
                </div>

                <div className="ed-note">
                  Works without internet on your own computer. Your company data stays with you.
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
};
