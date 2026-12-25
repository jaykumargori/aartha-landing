import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Play } from 'lucide-react';
import { PRODUCTS, type ProductId } from '../data/products';
import { Overview } from './Overview';
import { ParticleStage } from './ParticleStage';
import './Journey.css';

interface JourneyProps {
  onExplore: (product: ProductId) => void;
  onGet: (product: ProductId) => void;
  onWatch: () => void;
}

/* Scroll share -> shape. Each shape holds still while its text is read. */
const STOPS: [number, number][] = [[0, 0], [0.05, 0], [0.25, 1], [0.42, 1], [0.56, 2], [0.7, 2], [0.84, 3], [1, 3]];
const MIDDLES = [0, 0.335, 0.63, 0.93];
const shapeAt = (share: number) => {
  for (let i = 1; i < STOPS.length; i++) {
    const [from, a] = STOPS[i - 1];
    const [to, b] = STOPS[i];
    if (share <= to) return a + ((b - a) * (share - from)) / (to - from || 1);
  }
  return STOPS[STOPS.length - 1][1];
};
const calmQuery = '(prefers-reduced-motion: reduce)';

export const Journey: React.FC<JourneyProps> = ({ onExplore, onGet, onWatch }) => {
  const trackRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const position = useRef(0);
  const [step, setStep] = useState(0);
  const [settled, setSettled] = useState(false);
  const [calm, setCalm] = useState(() => window.matchMedia(calmQuery).matches);

  useEffect(() => {
    const query = window.matchMedia(calmQuery);
    const change = () => setCalm(query.matches);
    query.addEventListener('change', change);
    return () => query.removeEventListener('change', change);
  }, []);

  // Scrolling only moves one number. React is told when a new step begins.
  useEffect(() => {
    if (calm) return;
    let start = 0;
    let length = 1;
    const measure = () => {
      const track = trackRef.current;
      if (!track) return;
      start = track.offsetTop;
      length = Math.max(1, track.offsetHeight - window.innerHeight);
      scroll();
    };
    const scroll = () => {
      const at = shapeAt(Math.max(0, Math.min(1, (window.scrollY - start) / length)));
      position.current = at;
      setStep(Math.round(at));
      setSettled(Math.abs(at - 1) < 0.12);
    };
    measure();
    window.addEventListener('scroll', scroll, { passive: true });
    window.addEventListener('resize', measure);
    return () => {
      window.removeEventListener('scroll', scroll);
      window.removeEventListener('resize', measure);
    };
  }, [calm]);

  const readPosition = useCallback(() => position.current, []);
  const onUnit = useCallback((pixels: number) => stickyRef.current?.style.setProperty('--unit', pixels.toFixed(1) + 'px'), []);
  const goTo = (index: number) => {
    const track = trackRef.current;
    if (track) window.scrollTo({ top: track.offsetTop + MIDDLES[index] * (track.offsetHeight - window.innerHeight), behavior: 'smooth' });
  };

  const hero = (
    <>
      <h1 id="jn-heading" className="jn-headline">
        Business,
        <br />
        in perfect sync.
      </h1>
      <p className="lead jn-story">From your first invoice to your next big decision. One connected workspace for shops, mills and real estate.</p>
      <div className="jn-actions">
        <button type="button" className="jn-primary" onClick={() => (calm ? onExplore('suite') : goTo(1))}>
          <span>Explore AARTHA</span>
          <ArrowRight size={16} strokeWidth={2.2} />
        </button>
        <button type="button" className="jn-secondary" onClick={onWatch}>
          <Play size={14} />
          <span>See it work</span>
        </button>
      </div>
    </>
  );
  const about = (item: (typeof PRODUCTS)[number]) => (
    <>
      <p className="jn-audience">{item.audience}</p>
      <h2 className="jn-title">{item.headline}</h2>
      <p className="jn-name">{item.name}</p>
      <p className="lead jn-story">{item.story}</p>
      <ul className="jn-points">
        {item.points.map((text) => (
          <li key={text}>
            <Check size={16} aria-hidden="true" />
            <span>{text}</span>
          </li>
        ))}
      </ul>
      <div className="jn-actions">
        <button type="button" className="jn-primary" onClick={() => onExplore(item.id)}>
          <span>See {item.short}</span>
          <ArrowRight size={16} strokeWidth={2.2} />
        </button>
        <button type="button" className="jn-secondary" onClick={() => onGet(item.id)}>
          Ask about {item.short}
        </button>
      </div>
    </>
  );

  // Less motion asked for: the same content, standing still.
  if (calm)
    return (
      <>
        <section id="hero" className="jn-still" aria-labelledby="jn-heading">
          <div className="container jn-still-hero">
            <div>{hero}</div>
            <ParticleStage position={readPosition} still />
          </div>
        </section>
        <section id="products" className="jn-still" aria-label="Products">
          <div className="container">
            <div className="jn-still-overview">
              <Overview />
            </div>
            <div className="jn-still-grid">
              {PRODUCTS.map((item) => (
                <article key={item.id}>{about(item)}</article>
              ))}
            </div>
          </div>
        </section>
      </>
    );

  return (
    <section id="hero" ref={trackRef} className="jn-track" aria-labelledby="jn-heading">
      {/* Menu link target and scroll marker for the product part of the journey. */}
      <div id="products" className="jn-anchor" aria-hidden="true" />
      <div ref={stickyRef} className="jn-sticky">
        <ParticleStage position={readPosition} onUnit={onUnit} />
        <div className="jn-shade" aria-hidden="true" />
        <div className={`jn-screen ${settled ? 'is-shown' : ''}`}>
          <Overview />
        </div>
        <div className="container jn-content">
          {[hero, ...PRODUCTS.map(about)].map((content, index) => (
            <div key={index} className={`jn-panel ${step === index ? 'is-shown' : step > index ? 'is-past' : ''}`}>
              {content}
            </div>
          ))}
        </div>
        <nav className="jn-rail" aria-label="Products">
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
