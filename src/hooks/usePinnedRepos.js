import { useEffect, useState } from 'react';
import { FEATURED_REPOS } from '../config';

/**
 * Custom Hook para obtener automáticamente los repositorios fijados (Pinned) en GitHub
 * desde `./pinned.json` generado en GitHub Actions, con respaldo en `FEATURED_REPOS`.
 *
 * @returns {string[]}
 */
export function usePinnedRepos() {
  const [pinned, setPinned] = useState(FEATURED_REPOS);

  useEffect(() => {
    const controller = new AbortController();

    const loadPinned = async () => {
      try {
        const response = await fetch('./pinned.json', {
          signal: controller.signal,
        });
        if (!response.ok) return;

        const contentType = response.headers.get('content-type') || '';
        if (!contentType.includes('application/json')) return;

        const data = await response.json();
        if (
          !controller.signal.aborted &&
          Array.isArray(data) &&
          data.every((item) => typeof item === 'string' && item.trim() !== '')
        ) {
          setPinned(data);
        }
      } catch {
        // Mantiene FEATURED_REPOS como respaldo en dev/preview sin pinned.json
      }
    };

    loadPinned();

    return () => {
      controller.abort();
    };
  }, []);

  return pinned;
}
