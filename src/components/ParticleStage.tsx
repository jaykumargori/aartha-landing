import React, { useEffect, useRef } from 'react';
import type { MotionValue } from 'framer-motion';
import { whenNear } from '../lib/whenNear';

interface ParticleStageProps {
  /** Scroll position in shapes: 0 is the first shape, 1 the second, and so on. */
  position: MotionValue<number>;
  /** Draws one still picture instead of moving. */
  still?: boolean;
}

export const ParticleStage: React.FC<ParticleStageProps> = ({ position, still = false }) => {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!hostRef.current) return;
    // The shapes are only prepared once the visitor scrolls close to them.
    return whenNear(hostRef.current, async (host) => {
      const [{ mountScene }, { createParticleRenderer }] = await Promise.all([import('../lib/gl'), import('../lib/particleRenderer')]);
      return () => mountScene(
      host,
      (gl, small) => {
        const renderer = createParticleRenderer(gl, small ? 3000 : 7000);
        if (!renderer) return null;
        let shown = position.get();
        let turnX = 0;
        let turnY = 0;
        let wide = true;
        return {
          setShare: renderer.setShare,
          resize(width, height) {
            wide = width > 900;
            renderer.resize(width, height);
          },
          draw(time, gap, pointer) {
            // Ease towards the scroll position so wheel steps look smooth.
            shown += (position.get() - shown) * (still ? 1 : 1 - Math.exp(-gap / 110));
            turnX += (pointer.x * 0.22 - turnX) * 0.05;
            turnY += (pointer.y * 0.1 - turnY) * 0.05;
            renderer.draw({
              position: shown,
              time: still ? 0 : time,
              turnX: (still ? 0.3 : Math.sin(time * 0.32) * 0.34) + turnX,
              turnY: 0.12 + turnY,
              offsetX: wide && !still ? 0.4 : 0,
              offsetY: still ? 0 : wide ? -0.02 : 0.36,
              zoom: wide || still ? 0.92 : 0.58,
              calm: still,
            });
          },
        };
      },
      still,
    );
    });
  }, [position, still]);

  return <div ref={hostRef} className="pj-canvas" aria-hidden="true" />;
};
