import React, { useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { Navigation, NavTheme } from './components/Navigation';
import { HeroScene } from './components/HeroScene';
import { TransactionStory } from './components/TransactionStory';
import { ProductExplorer } from './components/ProductExplorer';
import { FinancialClarity } from './components/FinancialClarity';
import { EditionSelector } from './components/EditionSelector';
import { BrandReveal } from './components/BrandReveal';
import { GetModal } from './components/GetModal';
import { ProductJourney } from './components/ProductJourney';
import type { ProductId } from './data/products';

const LIGHT_SECTIONS = new Set(['transaction', 'workspace', 'editions']);

export const App: React.FC = () => {
  const [activeSection, setActiveSection] = useState<string>('hero');
  const [navTheme, setNavTheme] = useState<NavTheme>('dark');
  const [playTrigger, setPlayTrigger] = useState(0);
  const [product, setProduct] = useState<ProductId>('suite');
  const [getting, setGetting] = useState<ProductId | null>(null);

  useEffect(() => {
    const ids = ['hero', 'products', 'transaction', 'workspace', 'insights', 'editions', 'download'];
    const sections = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          const id = visible[0].target.id;
          setActiveSection(id);
          setNavTheme(LIGHT_SECTIONS.has(id) ? 'light' : 'dark');
        }
      },
      { rootMargin: '-28% 0px -56% 0px', threshold: [0, 0.25, 0.5, 0.75] }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  const handleWatchMotion = () => {
    const el = document.getElementById('transaction');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    window.setTimeout(() => {
      setPlayTrigger((n) => n + 1);
    }, 550);
  };

  const openGet = (id: ProductId = 'suite') => setGetting(id);
  const explore = (id: ProductId) => {
    setProduct(id);
    document.getElementById('workspace')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <MotionConfig reducedMotion="user">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      <Navigation
        activeSection={activeSection}
        theme={navTheme}
        onGetClick={() => openGet()}
      />

      <main id="main-content">
        <HeroScene onWatchMotion={handleWatchMotion} />
        <ProductJourney onExplore={explore} onGet={openGet} />
        <TransactionStory playTrigger={playTrigger} />
        <ProductExplorer product={product} onProduct={setProduct} />
        <FinancialClarity />
        <EditionSelector onGet={openGet} />
        <BrandReveal onGetClick={() => openGet()} />
      </main>

      <GetModal product={getting} onProduct={setGetting} onClose={() => setGetting(null)} />
    </MotionConfig>
  );
};

export default App;
