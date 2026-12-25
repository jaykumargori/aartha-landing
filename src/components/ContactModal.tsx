import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Phone, X } from 'lucide-react';
import { EMAIL, emailLink, PHONE, whatsappLink } from '../data/contact';
import { CLOUD_URL, PRODUCTS, type ProductId } from '../data/products';
import { WhatsAppIcon } from './WhatsAppIcon';
import './EditionSelector.css';
import './ContactModal.css';

interface ContactModalProps {
  /** The product the visitor asks about, or null while closed. */
  product: ProductId | null;
  onProduct: (product: ProductId) => void;
  onClose: () => void;
}

export const ContactModal: React.FC<ContactModalProps> = ({ product, onProduct, onClose }) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  const open = product !== null;

  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    cardRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeRef.current();
      if (event.key !== 'Tab' || !cardRef.current) return;
      // Keep the keyboard inside the dialog.
      const items = cardRef.current.querySelectorAll<HTMLElement>('a,button');
      const edge = event.shiftKey ? items[0] : items[items.length - 1];
      if (document.activeElement === edge || document.activeElement === cardRef.current) {
        event.preventDefault();
        (event.shiftKey ? items[items.length - 1] : items[0]).focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      opener?.focus({ preventScroll: true });
    };
  }, [open]);

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          className="modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
        >
          <motion.div
            ref={cardRef}
            className="modal-card get-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
            tabIndex={-1}
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="modal-head">
              <h3 id="modal-title" className="modal-title">
                Talk to us about {PRODUCTS.find((item) => item.id === product)?.short}
              </h3>
              <button type="button" className="modal-close" aria-label="Close" onClick={onClose}>
                <X size={18} />
              </button>
            </div>
            <div className="ed-switch get-products" role="group" aria-label="Choose a product">
              {PRODUCTS.map((item) => (
                <button key={item.id} type="button" aria-pressed={item.id === product} className={`ed-tab ${item.id === product ? 'is-active' : ''}`} onClick={() => onProduct(item.id)}>
                  {item.id === product && <span className="ed-tab-pill" />}
                  <span className="ed-tab-text">{item.short}</span>
                </button>
              ))}
            </div>
            <div className="get-list">
              <a className="get-link is-whatsapp" href={whatsappLink(product)} target="_blank" rel="noopener noreferrer">
                <WhatsAppIcon size={24} />
                <span>
                  <b>Chat on WhatsApp</b>
                  <small>Your message is ready to send</small>
                </span>
              </a>
              <a className="get-link" href={`tel:${PHONE.dial}`}>
                <Phone size={20} aria-hidden="true" />
                <span>
                  <b>{PHONE.shown}</b>
                  <small>Call us</small>
                </span>
              </a>
              <a className="get-link" href={emailLink(product)}>
                <Mail size={20} aria-hidden="true" />
                <span>
                  <b>{EMAIL}</b>
                  <small>Write to us</small>
                </span>
              </a>
            </div>
            <p className="get-note">
              Already use AARTHA Cloud? <a href={CLOUD_URL}>Sign in</a>
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
