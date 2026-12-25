import React, { useRef, useState } from 'react';
import { motion, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, Check } from 'lucide-react';
import { PRODUCTS, type ProductId } from '../data/products';
import { ParticleStage } from './ParticleStage';
import './ProductJourney.css';

interface ProductJourneyProps {
  onExplore: (product: ProductId) => void;
  onGet: (product: ProductId) => void;
}

/* Scroll share -> shape. Each product holds still while its text is read. */
const STOPS = [0, 0.09, 0.2, 0.31, 0.42, 0.53, 0.64, 0.75, 0.87, 1];
const SHAPES = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4];

export const ProductJourney: React.FC<ProductJourneyProps> = ({ onExplore, onGet }) => {
  const reduced = useReducedMotion();
  const trackRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: trackRef, offset: ['start start', 'end end'] });
  const position = useTransform(scrollYProgress, STOPS, SHAPES);
  const markOnly = useMotionValue(4);
  const [step, setStep] = useState(0);
  useMotionValueEvent(position, 'change', (value) => setStep(Math.round(value)));

  const goTo = (index: number) => {
    const track = trackRef.current;
    if (!track) return;
    const top = track.getBoundingClientRect().top + window.scrollY;
    const middle = [0, 0.255, 0.475, 0.695, 1][index];
    window.scrollTo({ top: top + middle * (track.offsetHeight - window.innerHeight), behavior: 'smooth' });
  };

  const product = (item: (typeof PRODUCTS)[number]) => (
    <>
      <p className="pj-audience">{item.audience}</p>
      <h3 className="display-lg pj-title">{item.headline}</h3>
      <p className="pj-name">{item.name}</p>
      <p className="lead pj-story">{item.story}</p>
      <ul className="pj-points">
        {item.points.map((text) => (
          <li key={text}>
            <Check size={16} aria-hidden="true" />
            <span>{text}</span>
          </li>
        ))}
      </ul>
      <div className="pj-actions">
        <button type="button" className="pj-primary" onClick={() => onExplore(item.id)}>
          <span>See {item.short}</span>
          <ArrowRight size={16} strokeWidth={2.2} />
        </button>
        <button type="button" className="pj-secondary" onClick={() => onGet(item.id)}>
          Get it
        </button>
      </div>
    </>
  );

  const intro = (
    <>
      <h2 id="pj-heading" className="display-lg pj-title">
        One AARTHA.
        <br />
        Three kinds of business.
      </h2>
      <p className="lead pj-story">A shop, a mill and a building site run differently. Each gets its own AARTHA, built around how it works.</p>
    </>
  );

  if (reduced)
    return (
      <section id="products" className="pj-section pj-still" aria-labelledby="pj-heading">
        <div className="container">
          <div className="pj-still-top">
            <div>{intro}</div>
            <ParticleStage position={markOnly} still />
          </div>
          <div className="pj-still-grid">
            {PRODUCTS.map((item) => (
              <article key={item.id}>{product(item)}</article>
            ))}
          </div>
        </div>
      </section>
    );

  const panel = (index: number, content: React.ReactNode) => (
    <motion.div
      key={index}
      className="pj-panel"
      initial={false}
      animate={step === index ? { opacity: 1, y: 0, visibility: 'visible' } : { opacity: 0, y: step > index ? -28 : 28, transitionEnd: { visibility: 'hidden' } }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
    >
      {content}
    </motion.div>
  );

  return (
    <section id="products" ref={trackRef} className="pj-section" aria-labelledby="pj-heading">
      <div className="pj-sticky">
        <ParticleStage position={position} />
        <div className={`pj-shade ${step === 0 ? 'is-strong' : ''}`} aria-hidden="true" />
        <div className="container pj-content">
          {panel(0, intro)}
          {PRODUCTS.map((item, index) => panel(index + 1, product(item)))}
          {panel(
            4,
            <>
              <h3 className="display-lg pj-title">Same clarity. Whatever you build.</h3>
              <p className="lead pj-story">One familiar workspace, the same dashboard and the same care for your data in all three.</p>
              <div className="pj-actions">
                <a className="pj-primary" href="#workspace">
                  <span>Look inside</span>
                  <ArrowRight size={16} strokeWidth={2.2} />
                </a>
              </div>
            </>,
          )}
        </div>
        <nav className="pj-rail" aria-label="Products">
          {PRODUCTS.map((item, index) => (
            <button key={item.id} type="button" className={step === index + 1 ? 'is-active' : ''} aria-current={step === index + 1 ? 'step' : undefined} onClick={() => goTo(index + 1)}>
              {item.short}
            </button>
          ))}
        </nav>
      </div>
    </section>
  );
};
