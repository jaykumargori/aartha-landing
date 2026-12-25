import React, { useEffect, useRef } from 'react';
import type { MotionValue } from 'framer-motion';
import { whenNear } from '../lib/whenNear';

/* Decorative: the hero reads the same without it. */
export const SyncField: React.FC<{ progress: MotionValue<number>; still: boolean }> = ({ progress, still }) => {
  const hostRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!hostRef.current) return;
    return whenNear(hostRef.current, async (host) => {
      const [{ mountScene }, { createSyncField }] = await Promise.all([import('../lib/gl'), import('../lib/syncField')]);
      return () => mountScene(host, (gl, small) => createSyncField(gl, small, { scroll: () => (still ? 0 : progress.get()), still }), still);
    });
  }, [progress, still]);
  return <div ref={hostRef} className="hero-field" aria-hidden="true" />;
};
