import React, { useEffect, useRef } from 'react';
import type { MotionValue } from 'framer-motion';
import { createParticleRenderer } from '../lib/particleRenderer';

interface ParticleStageProps {
  /** Scroll position in shapes: 0 is the first shape, 1 the second, and so on. */
  position: MotionValue<number>;
  /** Draws one still picture instead of moving. */
  still?: boolean;
}

export const ParticleStage: React.FC<ParticleStageProps> = ({ position, still = false }) => {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    // The canvas is made here so a fresh one is used after every unmount.
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    host.appendChild(canvas);
    const small = window.matchMedia('(max-width: 900px)').matches;
    const renderer = createParticleRenderer(canvas, small ? 3600 : 9000);
    if (!renderer) {
      canvas.remove();
      host.classList.add('is-flat');
      return;
    }

    let frame = 0;
    let visible = false;
    let share = 1;
    let slow = 0;
    let last = 0;
    let shown = position.get();
    let pointerX = 0;
    let pointerY = 0;
    let turnX = 0;
    let turnY = 0;
    let wide = true;

    const draw = (now: number) => {
      const time = now / 1000;
      const gap = Math.min(100, now - last || 16);
      last = now;
      // Ease towards the scroll position so wheel steps look smooth.
      shown += (position.get() - shown) * (still ? 1 : 1 - Math.exp(-gap / 110));
      turnX += (pointerX * 0.22 - turnX) * 0.05;
      turnY += (pointerY * 0.1 - turnY) * 0.05;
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
      if (still) return;
      // Weak graphics: draw fewer copies rather than stutter.
      slow = gap > 34 ? slow + 1 : Math.max(0, slow - 0.5);
      if (slow > 24 && share > 0.35) {
        share -= 0.2;
        slow = 0;
        renderer.setShare(share);
      }
      frame = visible ? requestAnimationFrame(draw) : 0;
    };
    const wake = () => {
      if (frame || !visible) return;
      last = 0;
      frame = requestAnimationFrame((now) => {
        frame = 0;
        draw(now);
      });
    };

    const sized = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      wide = width > 900;
      renderer.resize(width, height, Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.75));
      if (still) requestAnimationFrame(draw);
    });
    sized.observe(host);
    // Nothing is drawn while the section is off screen.
    const watched = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      wake();
    });
    watched.observe(host);
    const point = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      pointerX = (event.clientX / window.innerWidth - 0.5) * 2;
      pointerY = (event.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', point, { passive: true });

    return () => {
      visible = false;
      cancelAnimationFrame(frame);
      sized.disconnect();
      watched.disconnect();
      window.removeEventListener('pointermove', point);
      renderer.dispose();
      canvas.remove();
    };
  }, [position, still]);

  return <div ref={hostRef} className="pj-canvas" aria-hidden="true" />;
};
