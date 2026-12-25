import React, { useEffect, useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import aarthaMarkSvg from '../assets/aartha-mark.svg';
import './Navigation.css';

export type NavTheme = 'dark' | 'light';

interface NavigationProps {
  activeSection: string;
  theme: NavTheme;
  onGetClick: () => void;
}

const NAV_ITEMS = [
  { id: 'products', label: 'Products' },
  { id: 'transaction', label: 'How it works' },
  { id: 'workspace', label: 'Features' },
  { id: 'editions', label: 'Editions' },
  { id: 'download', label: 'Download' },
];

export const Navigation: React.FC<NavigationProps> = ({ activeSection, theme, onGetClick }) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  return (
    <>
      <header
        className={`nav-root ${scrolled ? 'is-scrolled' : ''} theme-${theme}`}
        aria-label="Primary navigation"
      >
        <div className="nav-inner">
          <a href="#hero" className="nav-brand" aria-label="AARTHA Business Suite Home">
            <img
              src={aarthaMarkSvg}
              alt=""
              width={30}
              height={30}
              className="nav-mark"
            />
            <span className="nav-wordmark">AARTHA</span>
          </a>

          <nav className="nav-links" aria-label="Sections">
            {NAV_ITEMS.map((item) => {
              const active = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className={`nav-link ${active ? 'is-active' : ''}`}
                >
                  {item.label}
                  {active && (
                    <motion.span
                      layoutId="nav-active-dot"
                      className="nav-active-indicator"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    />
                  )}
                </a>
              );
            })}
          </nav>

          <div className="nav-actions">
            <button
              id="nav-get-aartha"
              type="button"
              className="nav-cta"
              onClick={onGetClick}
            >
              <span>Get AARTHA</span>
              <ArrowUpRight size={15} strokeWidth={2.2} />
            </button>

            <button
              id="nav-mobile-toggle"
              type="button"
              className="nav-mobile-btn"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((prev) => !prev)}
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            className="nav-drawer"
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="nav-drawer-links">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className={`nav-drawer-link ${activeSection === item.id ? 'is-active' : ''}`}
                  onClick={() => setMobileOpen(false)}
                >
                  {item.label}
                  <ArrowUpRight size={18} strokeWidth={1.7} />
                </a>
              ))}
            </div>
            <button
              type="button"
              className="nav-drawer-cta"
              onClick={() => {
                setMobileOpen(false);
                onGetClick();
              }}
            >
              <span>Get AARTHA</span>
              <ArrowUpRight size={17} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
