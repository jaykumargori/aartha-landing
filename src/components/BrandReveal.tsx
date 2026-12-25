import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { MagneticButton } from './MagneticButton';
import brandRevealWebp from '../assets/brand-reveal.webp';
import { CLOUD_URL } from '../data/products';
import aarthaLogoDarkSvg from '../assets/aartha-logo-dark.svg';
import aarthaMarkSvg from '../assets/aartha-mark.svg';
import './BrandReveal.css';

interface BrandRevealProps {
  onGetClick: () => void;
}

export const BrandReveal: React.FC<BrandRevealProps> = ({ onGetClick }) => {
  return (
    <section id="download" className="br-section" aria-labelledby="br-heading">
      <div className="br-bg-wrap" aria-hidden="true">
        <img
          src={brandRevealWebp}
          alt=""
          className="br-bg-img"
          decoding="async"
        />
        <div className="br-bg-overlay" />
      </div>

      <div className="container br-content">
        <motion.div
          className="br-logo-lockup"
          initial={{ opacity: 0, scale: 0.96, y: 16 }}
          whileInView={{ opacity: 1, scale: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
        >
          <img
            src={aarthaLogoDarkSvg}
            alt="AARTHA Business Suite — Clarity, Control, Growth"
            className="br-official-logo"
          />
        </motion.div>

        <motion.div
          className="br-copy"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.75, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
        >
          <h2 id="br-heading" className="display-xl br-title">
            Make business
            <br />
            feel effortless.
          </h2>
          <p className="lead br-subtitle">One workspace. Complete clarity.</p>

          <div className="br-cta-row">
            <MagneticButton
              id="br-get-btn"
              className="br-btn-primary"
              onClick={onGetClick}
            >
              <span>Get AARTHA</span>
              <ArrowRight size={16} strokeWidth={2.2} />
            </MagneticButton>
            <a id="br-editions-link" href="#editions" className="br-btn-secondary">
              Explore editions
            </a>
          </div>
        </motion.div>
      </div>

      <footer className="br-footer" aria-label="Footer">
        <div className="container br-footer-inner">
          <div className="br-footer-brand">
            <img src={aarthaMarkSvg} alt="" width={22} height={22} />
            <span>© 2026 AARTHA</span>
          </div>

          <div className="br-footer-links">
            <a href="#products">Products</a>
            <a href="#editions">Editions</a>
            <button type="button" onClick={onGetClick}>Download</button>
            <a href={CLOUD_URL}>Cloud sign-in</a>
          </div>
        </div>
      </footer>
    </section>
  );
};
