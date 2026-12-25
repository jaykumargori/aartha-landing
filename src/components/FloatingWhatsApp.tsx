import React from 'react';
import { whatsappLink } from '../data/contact';
import type { ProductId } from '../data/products';
import { WhatsAppIcon } from './WhatsAppIcon';
import './FloatingWhatsApp.css';

interface FloatingWhatsAppProps {
  product: ProductId;
  /** The first scene has its own buttons along the bottom on phones. */
  journey: boolean;
  /** Not needed where the contact details are already shown. */
  hidden: boolean;
}

export const FloatingWhatsApp: React.FC<FloatingWhatsAppProps> = ({ product, journey, hidden }) => (
  <a
    className={`wa-float ${journey ? 'in-journey' : ''} ${hidden ? 'is-hidden' : ''}`}
    href={whatsappLink(journey ? undefined : product)}
    target="_blank"
    rel="noopener noreferrer"
    aria-label="Chat with AARTHA on WhatsApp"
  >
    <WhatsAppIcon size={28} />
  </a>
);
