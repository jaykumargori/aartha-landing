import React, { useEffect, useRef } from 'react';
import type { Cloud } from '../lib/shapes';

interface ParticleStageProps {
  /** Where the scroll is, in shapes: 0 logo, 1 dashboard, 2 wheat, 3 skyline. */
  position: () => number;
  still?: boolean;
  /** Reports how many pixels one unit of the scene measures, for the page layout. */
  onUnit?: (pixels: number) => void;
}

const prepare = (count: number) =>
  new Promise<Cloud[]>((resolve) => {
    const here = () => import('../lib/shapes').then(({ buildClouds }) => resolve(buildClouds(count)));
    try {
      const worker = new Worker(new URL('../lib/shapes.worker.ts', import.meta.url), { type: 'module' });
      worker.onmessage = (event: MessageEvent<Cloud[]>) => {
        resolve(event.data);
        worker.terminate();
      };
      worker.onerror = () => {
        worker.terminate();
        void here();
      };
      worker.postMessage(count);
    } catch {
      void here();
    }
  });

export const ParticleStage: React.FC<ParticleStageProps> = ({ position, still = false, onUnit }) => {
  const hostRef = useRef<HTMLDivElement>(null);
  const live = useRef({ position, onUnit });
  live.current = { position, onUnit };

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let gone = false;
    let stop: (() => void) | undefined;
    const small = window.matchMedia('(max-width: 900px)').matches;

    const start = async () => {
      const [{ mountScene }, { createParticleRenderer }, clouds] = await Promise.all([import('../lib/gl'), import('../lib/particleRenderer'), prepare(small ? 2600 : 6500)]);
      if (gone) return;
      stop = await mountScene(
        host,
        async (gl) => {
          const renderer = await createParticleRenderer(gl, clouds);
          if (!renderer) return null;
          let shown = live.current.position();
          let turnX = 0;
          let turnY = 0;
          let zoom = 1;
          let wide = true;
          return {
            setShare: renderer.setShare,
            resize(width, height) {
              wide = width > 900;
              zoom = wide ? Math.min(0.94, width / height / 1.78) : Math.min(0.58, (width * 0.2875) / (height * 0.2554));
              renderer.resize(width, height);
              // 2.35 is the lens and 4.6 the camera distance in the scene.
              live.current.onUnit?.((zoom * 2.35 * height) / 4.6 / 2);
            },
            draw(time, gap, pointer) {
              // Ease towards the scroll position so wheel steps look smooth.
              shown += (live.current.position() - shown) * (still ? 1 : 1 - Math.exp(-gap / 110));
              // The dashboard faces the visitor; the other shapes sway.
              const sway = Math.min(1, Math.abs(shown - 1) * 1.6);
              turnX += (pointer.x * 0.22 - turnX) * 0.05;
              turnY += (pointer.y * 0.1 - turnY) * 0.05;
              renderer.draw({
                position: shown,
                arrive: still ? 1 : Math.min(1, time / 2.2),
                time: still ? 0 : time,
                turnX: ((still ? 0.35 : Math.sin(time * 0.42) * 0.42) + turnX) * sway,
                turnY: (0.12 + turnY) * sway,
                offsetX: wide && !still ? 0.4 : 0,
                offsetY: still ? 0 : wide ? 0 : 0.36,
                zoom: still ? 0.94 : zoom,
                calm: still,
              });
            },
          };
        },
        small,
        still,
      );
      if (gone) stop();
    };
    // The headline is painted first, then the scene is prepared.
    const wait = window.setTimeout(() => void start(), 60);
    return () => {
      gone = true;
      window.clearTimeout(wait);
      stop?.();
    };
  }, [still]);

  return <div ref={hostRef} className="jn-canvas" aria-hidden="true" />;
};
