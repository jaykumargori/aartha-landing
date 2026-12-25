import React, { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { Journey } from './components/Journey';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { Navigation, type NavTheme } from './components/Navigation';
import type { ProductId } from './data/products';

const loadRest = () => import('./components/RestOfPage');
const RestOfPage = lazy(loadRest);
const ContactModal = lazy(() => import('./components/ContactModal').then((module) => ({ default: module.ContactModal })));

const SECTIONS = ['hero', 'products', 'workspace', 'transaction', 'insights', 'editions', 'questions', 'contact'];
const LIGHT_SECTIONS = new Set(['workspace', 'transaction', 'editions', 'questions']);

export const App: React.FC = () => {
  const [activeSection, setActiveSection] = useState('hero');
  const [navTheme, setNavTheme] = useState<NavTheme>('dark');
  const [playTrigger, setPlayTrigger] = useState(0);
  const [product, setProduct] = useState<ProductId>('suite');
  const [getting, setGetting] = useState<ProductId | null>(null);
  const [opened, setOpened] = useState(false);
  const [showRest, setShowRest] = useState(false);
  const [ready, setReady] = useState(false);
  const onReady = useCallback(() => setReady(true), []);

  // The rest of the page is fetched once the first view has been painted.
  useEffect(() => {
    const start = window.setTimeout(() => setShowRest(true), 350);
    return () => window.clearTimeout(start);
  }, []);

  // Links straight to a section wait until that section exists.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (ready && SECTIONS.includes(id) && id !== 'hero') document.getElementById(id)?.scrollIntoView({ behavior: 'instant', block: 'start' });
  }, [ready]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const seen = entries.filter((entry) => entry.isIntersecting);
        if (!seen.length) return;
        const { id } = seen[seen.length - 1].target;
        setActiveSection(id);
        setNavTheme(LIGHT_SECTIONS.has(id) ? 'light' : 'dark');
      },
      { rootMargin: '-28% 0px -71% 0px' },
    );
    for (const id of SECTIONS) {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, [ready]);

  const scrollTo = async (id: string) => {
    setShowRest(true);
    await loadRest();
    // One moment for the section to appear if it was still loading.
    for (let i = 0; i < 20 && !document.getElementById(id); i++) await new Promise((resolve) => setTimeout(resolve, 30));
    document.getElementById(id)?.scrollIntoView({ block: 'start' });
  };
  const openGet = useCallback((id: ProductId = 'suite') => {
    setOpened(true);
    setGetting(id);
  }, []);
  const explore = (id: ProductId) => {
    setProduct(id);
    void scrollTo('workspace');
  };
  const watch = async () => {
    await scrollTo('transaction');
    window.setTimeout(() => setPlayTrigger((n) => n + 1), 700);
  };

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <Navigation activeSection={activeSection} theme={navTheme} onGetClick={() => openGet()} />
      <main id="main-content">
        <Journey onExplore={explore} onGet={openGet} onWatch={watch} />
        <Suspense fallback={<div className="rest-loading" />}>
          {showRest ? <RestOfPage product={product} onProduct={setProduct} onGet={openGet} playTrigger={playTrigger} onReady={onReady} /> : <div className="rest-loading" />}
        </Suspense>
      </main>
      <FloatingWhatsApp product={product} journey={activeSection === 'hero' || activeSection === 'products'} hidden={activeSection === 'questions' || activeSection === 'contact' || getting !== null} />
      {opened && (
        <Suspense fallback={null}>
          <ContactModal product={getting} onProduct={setGetting} onClose={() => setGetting(null)} />
        </Suspense>
      )}
    </>
  );
};

export default App;
