import React, { useEffect, useRef } from 'react';
import type { MotionValue } from 'framer-motion';
import { mountScene } from '../lib/gl';
import { createSyncField } from '../lib/syncField';

/* Decorative: the hero reads the same without it. */
export const SyncField: React.FC<{ progress: MotionValue<number>; still: boolean }> = ({ progress, still }) => {
  const hostRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!hostRef.current) return;
    return mountScene(hostRef.current, (gl, small) => createSyncField(gl, small, { scroll: () => (still ? 0 : progress.get()), still }), still);
  }, [progress, still]);
  return <div ref={hostRef} className="hero-field" aria-hidden="true" />;
};
