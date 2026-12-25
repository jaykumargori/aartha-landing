import React, { useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform, useSpring } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  FileText,
  Package,
  BarChart3,
  BookOpen,
  Users,
  ShoppingBag,
  LayoutDashboard,
} from 'lucide-react';
import { MagneticButton } from './MagneticButton';
import { SyncField } from './SyncField';
import heroStudioWebp from '../assets/hero-studio.webp';
import mobileHeroWebp from '../assets/mobile-hero.webp';
import aarthaMarkSvg from '../assets/aartha-mark.svg';
import './HeroScene.css';

interface HeroSceneProps {
  onWatchMotion: () => void;
}

export const HeroScene: React.FC<HeroSceneProps> = ({ onWatchMotion }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const reduced = Boolean(useReducedMotion());
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const [glowPos, setGlowPos] = useState({ x: 50, y: 38 });

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    restDelta: 0.001,
  });

  // Signature scroll transition transforms
  const headlineY = useTransform(smoothProgress, [0, 0.45], [0, -76]);
  const headlineOpacity = useTransform(smoothProgress, [0, 0.36], [1, 0]);

  const stageScale = useTransform(smoothProgress, [0, 0.65], [0.94, 1.04]);
  const stageRotateX = useTransform(smoothProgress, [0, 0.6], [11, 0]);
  const stageRotateY = useTransform(smoothProgress, [0, 0.6], [-4, 0]);
  const stageY = useTransform(smoothProgress, [0, 0.65], [0, -56]);

  // Floating elements converge inward into the dashboard
  const leftCardX = useTransform(smoothProgress, [0, 0.55], [0, 110]);
  const leftCardY = useTransform(smoothProgress, [0, 0.55], [0, 26]);
  const rightCardX = useTransform(smoothProgress, [0, 0.55], [0, -110]);
  const rightCardY = useTransform(smoothProgress, [0, 0.55], [0, 18]);
  const bottomLeftX = useTransform(smoothProgress, [0, 0.55], [0, 90]);
  const bottomRightX = useTransform(smoothProgress, [0, 0.55], [0, -90]);
  const floatOpacity = useTransform(smoothProgress, [0.18, 0.56], [1, 0]);

  // Fades into the dark product journey that follows
  const lightRevealOpacity = useTransform(smoothProgress, [0.58, 0.96], [0, 1]);

  const handlePointerMove = (e: React.MouseEvent<HTMLElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    setPointer({ x: (nx - 0.5) * 2, y: (ny - 0.5) * 2 });
    setGlowPos({ x: nx * 100, y: ny * 100 });
  };

  const handlePointerLeave = () => {
    setPointer({ x: 0, y: 0 });
  };

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="hero-section"
      onMouseMove={handlePointerMove}
      onMouseLeave={handlePointerLeave}
      aria-label="AARTHA Business Suite introduction"
    >
      {/* Background Studio Environment */}
      <div className="hero-bg-layer" aria-hidden="true">
        <picture className="hero-bg-picture">
          <source media="(max-width: 768px)" srcSet={mobileHeroWebp} type="image/webp" />
          <img
            src={heroStudioWebp}
            alt=""
            className="hero-bg-img"
            decoding="async"
            fetchPriority="high"
          />
        </picture>
        <div className="hero-field-frame">
          <SyncField progress={scrollYProgress} still={reduced} />
        </div>
        <div
          className="hero-pointer-glow"
          style={{
            background: `radial-gradient(640px circle at ${glowPos.x}% ${glowPos.y}%, rgba(68, 155, 255, 0.16), transparent 62%)`,
          }}
        />
        <div className="hero-vignette" />
      </div>

      {/* Main Sticky Viewport */}
      <div className="hero-sticky">
        <div className="container hero-content">
          {/* Editorial Headline */}
          <motion.div
            className="hero-copy"
            style={{ y: headlineY, opacity: headlineOpacity }}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
          >
            <h1 className="display-xl hero-title">
              Business,
              <br />
              in perfect sync.
            </h1>
            <p className="lead hero-subtitle">
              From your first invoice to your next big decision. One connected workspace for shops, mills and real estate.
            </p>
            <div className="hero-cta-row">
              <MagneticButton id="hero-explore-btn" href="#products" className="hero-btn-primary">
                <span>Explore AARTHA</span>
                <ArrowRight size={16} strokeWidth={2.2} />
              </MagneticButton>
              <button
                id="hero-watch-btn"
                type="button"
                className="hero-btn-secondary"
                onClick={onWatchMotion}
              >
                <span>Watch it in motion</span>
                <ArrowUpRight size={16} strokeWidth={2} />
              </button>
            </div>
          </motion.div>

          {/* 3D Perspective Product Stage */}
          <div className="hero-stage-perspective">
            <motion.div
              className="hero-stage"
              style={{
                scale: stageScale,
                rotateX: stageRotateX,
                rotateY: stageRotateY,
                y: stageY,
                x: pointer.x * -6,
              }}
              animate={{
                rotateZ: pointer.x * 0.25,
              }}
              transition={{ type: 'spring', stiffness: 120, damping: 24 }}
              initial={{ opacity: 0, y: 42, scale: 0.92 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
            >
              {/* Floating Satellite: GST Invoice */}
              <motion.div
                className="hero-float hero-float-tl"
                style={{
                  x: leftCardX,
                  y: leftCardY,
                  opacity: floatOpacity,
                  transform: `translateZ(52px) translate3d(${pointer.x * 12}px, ${pointer.y * 8}px, 0)`,
                }}
                aria-hidden="true"
              >
                <div className="float-head">
                  <span className="float-icon float-icon-blue">
                    <FileText size={13} />
                  </span>
                  <span className="float-label">GST Invoice</span>
                </div>
                <div className="float-value tabular">₹24,500</div>
                <div className="float-meta">INV-2026-0418 · 12% GST</div>
              </motion.div>

              {/* Floating Satellite: Payment Confirmation */}
              <motion.div
                className="hero-float hero-float-tr"
                style={{
                  x: rightCardX,
                  y: rightCardY,
                  opacity: floatOpacity,
                  transform: `translateZ(64px) translate3d(${pointer.x * -14}px, ${pointer.y * 10}px, 0)`,
                }}
                aria-hidden="true"
              >
                <div className="float-head">
                  <span className="float-icon float-icon-teal">
                    <CheckCircle2 size={13} />
                  </span>
                  <span className="float-label">Payment received</span>
                </div>
                <div className="float-value tabular float-value-teal">+₹24,500</div>
                <div className="float-meta">NEFT · Settled automatically</div>
              </motion.div>

              {/* Floating Satellite: Inventory Movement */}
              <motion.div
                className="hero-float hero-float-bl"
                style={{
                  x: bottomLeftX,
                  opacity: floatOpacity,
                  transform: `translateZ(42px) translate3d(${pointer.x * 10}px, ${pointer.y * -8}px, 0)`,
                }}
                aria-hidden="true"
              >
                <div className="float-head">
                  <span className="float-icon float-icon-amber">
                    <Package size={13} />
                  </span>
                  <span className="float-label">Inventory · SV-40</span>
                </div>
                <div className="float-value tabular">
                  120 <span className="float-arrow">→</span> 115
                </div>
                <div className="float-meta">5 units deducted on invoice</div>
              </motion.div>

              {/* Floating Satellite: Ledger Entry */}
              <motion.div
                className="hero-float hero-float-br"
                style={{
                  x: bottomRightX,
                  opacity: floatOpacity,
                  transform: `translateZ(48px) translate3d(${pointer.x * -10}px, ${pointer.y * -7}px, 0)`,
                }}
                aria-hidden="true"
              >
                <div className="float-head">
                  <span className="float-icon float-icon-blue">
                    <BookOpen size={13} />
                  </span>
                  <span className="float-label">Ledger synced</span>
                </div>
                <div className="float-value tabular">₹8,73,300</div>
                <div className="float-meta">Bank &amp; P&amp;L balanced</div>
              </motion.div>

              {/* Central Authentic AARTHA Application Preview */}
              <div className="hero-app-shell" role="img" aria-label="Interactive preview of the AARTHA Business Suite dashboard showing revenue of ₹12,48,500, expenses of ₹3,75,200, and net surplus of ₹8,73,300">
                {/* Navy Sidebar */}
                <aside className="app-sidebar">
                  <div className="app-sidebar-brand">
                    <img src={aarthaMarkSvg} alt="" width={22} height={22} />
                    <span>AARTHA</span>
                  </div>
                  <div className="app-nav-list">
                    <div className="app-nav-item is-active">
                      <LayoutDashboard size={13} />
                      <span>Overview</span>
                    </div>
                    <div className="app-nav-item">
                      <FileText size={13} />
                      <span>Invoices</span>
                    </div>
                    <div className="app-nav-item">
                      <Package size={13} />
                      <span>Inventory</span>
                    </div>
                    <div className="app-nav-item">
                      <ShoppingBag size={13} />
                      <span>Purchases</span>
                    </div>
                    <div className="app-nav-item">
                      <Users size={13} />
                      <span>Parties</span>
                    </div>
                    <div className="app-nav-item">
                      <BookOpen size={13} />
                      <span>Ledger</span>
                    </div>
                    <div className="app-nav-item">
                      <BarChart3 size={13} />
                      <span>Reports</span>
                    </div>
                  </div>
                  <div className="app-sidebar-footer">
                    <span className="app-fy-label">FY 2026–27 · Q3</span>
                    <span className="app-sync-dot" />
                  </div>
                </aside>

                {/* Crisp White Workspace */}
                <div className="app-main">
                  <div className="app-topbar">
                    <div>
                      <div className="app-page-title">Business Overview</div>
                      <div className="app-page-sub">Kaveri Industrial Supplies · Bengaluru</div>
                    </div>
                    <div className="app-topbar-actions">
                      <span className="app-date-pill">Dec 2026</span>
                      <span className="app-primary-pill">+ New Invoice</span>
                    </div>
                  </div>

                  {/* Metric Row */}
                  <div className="app-kpi-row">
                    <div className="app-kpi">
                      <span className="app-kpi-label">Total Revenue</span>
                      <span className="app-kpi-val tabular">₹12,48,500</span>
                      <span className="app-kpi-delta delta-teal">+14.2% vs Q2</span>
                    </div>
                    <div className="app-kpi">
                      <span className="app-kpi-label">Expenses</span>
                      <span className="app-kpi-val tabular">₹3,75,200</span>
                      <span className="app-kpi-delta delta-muted">30.1% ratio</span>
                    </div>
                    <div className="app-kpi">
                      <span className="app-kpi-label">Net Surplus</span>
                      <span className="app-kpi-val tabular">₹8,73,300</span>
                      <span className="app-kpi-delta delta-teal">Healthy cash flow</span>
                    </div>
                  </div>

                  {/* Lower Split: Chart + Live Ledger */}
                  <div className="app-lower-grid">
                    <div className="app-chart-card">
                      <div className="app-card-head">
                        <span>Revenue vs Cash Flow</span>
                        <span className="app-legend">
                          <i className="leg-dot leg-blue" /> Sales
                          <i className="leg-dot leg-teal" /> Surplus
                        </span>
                      </div>
                      <svg viewBox="0 0 360 118" className="app-mini-svg" aria-hidden="true">
                        <defs>
                          <linearGradient id="heroArea" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#2874C8" stopOpacity="0.18" />
                            <stop offset="100%" stopColor="#2874C8" stopOpacity="0" />
                          </linearGradient>
                        </defs>
                        <line x1="0" y1="28" x2="360" y2="28" stroke="#E7ECF2" strokeDasharray="3 4" />
                        <line x1="0" y1="64" x2="360" y2="64" stroke="#E7ECF2" strokeDasharray="3 4" />
                        <line x1="0" y1="100" x2="360" y2="100" stroke="#E7ECF2" />
                        <path
                          d="M0 92 C48 86, 72 74, 120 68 C168 62, 198 46, 240 40 C288 33, 318 22, 360 14 L360 100 L0 100 Z"
                          fill="url(#heroArea)"
                        />
                        <path
                          d="M0 92 C48 86, 72 74, 120 68 C168 62, 198 46, 240 40 C288 33, 318 22, 360 14"
                          fill="none"
                          stroke="#2874C8"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                        />
                        <path
                          d="M0 98 C52 94, 78 86, 120 82 C168 77, 196 64, 240 58 C286 52, 316 42, 360 34"
                          fill="none"
                          stroke="#178B79"
                          strokeWidth="2"
                          strokeLinecap="round"
                        />
                        <circle cx="360" cy="14" r="3.5" fill="#2874C8" />
                        <circle cx="360" cy="34" r="3.5" fill="#178B79" />
                      </svg>
                    </div>

                    <div className="app-table-card">
                      <div className="app-card-head">
                        <span>Recent Activity</span>
                        <span className="app-link-blue">View ledger</span>
                      </div>
                      <div className="app-mini-rows">
                        <div className="app-mini-row">
                          <span className="amr-title">Kaveri Precision Tools</span>
                          <span className="amr-val tabular">₹24,500</span>
                          <span className="amr-badge badge-teal">Paid</span>
                        </div>
                        <div className="app-mini-row">
                          <span className="amr-title">Deccan Automation</span>
                          <span className="amr-val tabular">₹1,18,000</span>
                          <span className="amr-badge badge-blue">Sent</span>
                        </div>
                        <div className="app-mini-row">
                          <span className="amr-title">Bharat Alloys Ltd.</span>
                          <span className="amr-val tabular">₹1,42,000</span>
                          <span className="amr-badge badge-teal">Booked</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Seamless fade into the product journey */}
      <motion.div
        className="hero-light-exit"
        style={{ opacity: lightRevealOpacity }}
        aria-hidden="true"
      />
    </section>
  );
};
