import { memo, useEffect, useRef, useState } from 'react';
import { scrambleString } from '../utils/scramble';

const DEFAULT_DURATION_MS = 460;
const STEP_INTERVAL_MS = 32;

/**
 * ScrambleText — Efecto ligero de decodificación por duración fija usando rAF.
 * Se ejecuta al montar, al cambiar de texto y cada vez que cambia `signal`.
 */
export const ScrambleText = memo(function ScrambleText({
  text,
  signal = 0,
  duration = DEFAULT_DURATION_MS,
}) {
  const target = String(text ?? '');
  const [display, setDisplay] = useState(target);
  const rafRef = useRef(null);

  const reducedMotion =
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

  useEffect(() => {
    if (!target || reducedMotion) {
      return undefined;
    }

    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
    }

    let startTime = null;
    let lastSwapTime = 0;

    const tick = (now) => {
      if (startTime === null) {
        startTime = now;
      }

      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);

      if (progress >= 1) {
        setDisplay(target);
        rafRef.current = null;
        return;
      }

      if (now - lastSwapTime >= STEP_INTERVAL_MS) {
        lastSwapTime = now;
        const revealedCount = Math.floor(progress * target.length);
        setDisplay(scrambleString(target, revealedCount));
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [target, signal, duration, reducedMotion]);

  if (reducedMotion) {
    return target;
  }

  return display;
});
