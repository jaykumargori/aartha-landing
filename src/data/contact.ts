import { PRODUCTS, type ProductId } from './products';

/* The one place for contact details. */
export const PHONE = { shown: '+91 91379 41505', dial: '+919137941505' };
export const EMAIL = 'aarthacloud@gmail.com';

const nameOf = (product?: ProductId) => PRODUCTS.find((item) => item.id === product)?.name ?? 'AARTHA';

/* Opens WhatsApp with the message ready. The visitor still presses send. */
export const whatsappLink = (product?: ProductId) =>
  `https://wa.me/${PHONE.dial.slice(1)}?text=${encodeURIComponent(`Hello, I would like to know more about ${nameOf(product)} for my business. Please share the details and a demo.`)}`;

export const emailLink = (product?: ProductId) =>
  `mailto:${EMAIL}?subject=${encodeURIComponent(`Enquiry about ${nameOf(product)}`)}&body=${encodeURIComponent(`Hello,\n\nI would like to know more about ${nameOf(product)} for my business.\n\nName:\nBusiness:\nCity:\nPhone:\n`)}`;
