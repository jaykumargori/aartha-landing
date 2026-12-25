import React from 'react';
import { motion } from 'framer-motion';
import { Mail, Phone } from 'lucide-react';
import { EMAIL, emailLink, PHONE, whatsappLink } from '../data/contact';
import { WhatsAppIcon } from './WhatsAppIcon';
import brandRevealWebp from '../assets/brand-reveal.webp';
import { CLOUD_URL } from '../data/products';
import aarthaLogoDarkSvg from '../assets/aartha-logo-dark.svg';
import aarthaMarkSvg from '../assets/aartha-mark.svg';
import './BrandReveal.css';

export const BrandReveal: React.FC = () => {
  return (
    <section id="contact" className="br-section" aria-labelledby="br-heading">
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
          <p className="lead br-subtitle">Tell us about your business. We will show you the AARTHA made for it.</p>

          <div className="br-cta-row">
            <a className="br-btn-whatsapp" href={whatsappLink()} target="_blank" rel="noopener noreferrer">
              <WhatsAppIcon size={20} />
              <span>Chat on WhatsApp</span>
            </a>
            <a className="br-btn-secondary" href={`tel:${PHONE.dial}`}>
              <Phone size={17} aria-hidden="true" />
              <span>{PHONE.shown}</span>
            </a>
            <a className="br-btn-secondary" href={emailLink()}>
              <Mail size={17} aria-hidden="true" />
              <span>{EMAIL}</span>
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
            <a href="#questions">Questions</a>
            <a href="#workspace">Features</a>
            <a href={CLOUD_URL}>Cloud sign-in</a>
          </div>
        </div>
      </footer>
    </section>
  );
};
