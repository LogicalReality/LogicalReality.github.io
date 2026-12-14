import { useCallback, useEffect, useState } from 'react';
import { FEATURED_REPOS, PINNED_REPOS_ENDPOINT } from '../config';

function isValidPinnedList(data) {
  return (
    Array.isArray(data) &&
    data.every((item) => typeof item === 'string' && item.trim() !== '')
  );
}

async function fetchPinnedFrom(url, signal) {
  const response = await fetch(url, {
    signal,
    cache: 'no-store',
  });
  if (!response.ok) return null;

  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) return null;

  const data = await response.json();
  return isValidPinnedList(data) ? data : null;
}

/**
 * Custom Hook para obtener en tiempo real los repositorios fijados (Pinned) en GitHub
 * vía Cloudflare Worker, con respaldo en `./pinned.json` y `FEATURED_REPOS`.
 *
 * @returns {{ pinned: string[], refetch: Function }}
 */
export function usePinnedRepos() {
  const [pinned, setPinned] = useState(FEATURED_REPOS);
  const [reloadKey, setReloadKey] = useState(0);

  const refetch = useCallback(() => {
    setReloadKey((prev) => prev + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    const loadPinned = async () => {
      const sources = [PINNED_REPOS_ENDPOINT, './pinned.json'].filter(Boolean);

      for (const url of sources) {
        if (controller.signal.aborted) return;
        try {
          const data = await fetchPinnedFrom(url, controller.signal);
          if (data && !controller.signal.aborted) {
            setPinned(data);
            return;
          }
        } catch (err) {
          if (err.name === 'AbortError' || controller.signal.aborted) {
            return;
          }
          // Continúa con el siguiente respaldo
        }
      }
    };

    loadPinned();

    return () => {
      controller.abort();
    };
  }, [reloadKey]);

  return { pinned, refetch };
}
