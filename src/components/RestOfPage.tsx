import React, { useEffect } from 'react';
import { MotionConfig } from 'framer-motion';
import type { ProductId } from '../data/products';
import { BrandReveal } from './BrandReveal';
import { EditionSelector } from './EditionSelector';
import { FinancialClarity } from './FinancialClarity';
import { ProductExplorer } from './ProductExplorer';
import { Questions } from './Questions';
import { TransactionStory } from './TransactionStory';

interface RestOfPageProps {
  product: ProductId;
  onProduct: (product: ProductId) => void;
  onGet: (product?: ProductId) => void;
  playTrigger: number;
  onReady: () => void;
}

/* Everything below the first scene. It loads on its own once the top is on screen.
   Order: look inside, see it work, see the results, choose, ask, get in touch. */
const RestOfPage: React.FC<RestOfPageProps> = ({ product, onProduct, onGet, playTrigger, onReady }) => {
  useEffect(onReady, [onReady]);
  return (
    <MotionConfig reducedMotion="user">
      <ProductExplorer product={product} onProduct={onProduct} />
      <TransactionStory playTrigger={playTrigger} />
      <FinancialClarity />
      <EditionSelector onGet={onGet} />
      <Questions />
      <BrandReveal />
    </MotionConfig>
  );
};

export default RestOfPage;
