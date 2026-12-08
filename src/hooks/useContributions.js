import { useState, useEffect } from 'react';
import { readCache, writeCache } from '../utils/cache';
import { transformContributions } from '../utils/github';

const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hora
const getCacheKey = (username) => `contributions_cache_v2_${username}`;

function readInitialContributions(username, weeksToShow) {
  if (!username) return null;
  const cached = readCache(getCacheKey(username), CACHE_TTL_MS);
  if (cached && Array.isArray(cached.contributions)) {
    return transformContributions(cached, weeksToShow);
  }
  return null;
}

async function fetchJsonWithSignal(url, signal) {
  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  return response.json();
}

/**
 * Custom Hook para obtener contribuciones reales de GitHub.
 *
 * Orden de fuentes:
 * 1. API pública jogruber.de/v4 (CORS habilitado, rápida)
 * 2. Proxy deno.dev
 * 3. Snapshot estático ./contributions.json generado en GitHub Actions
 */
export function useContributions(username, weeksToShow = 52) {
  const [weeks, setWeeks] = useState(
    () => readInitialContributions(username, weeksToShow)?.weeks ?? []
  );
  const [days, setDays] = useState(
    () => readInitialContributions(username, weeksToShow)?.days ?? []
  );
  const [total, setTotal] = useState(
    () => readInitialContributions(username, weeksToShow)?.total ?? 0
  );
  const [loading, setLoading] = useState(
    () => Boolean(username) && !readInitialContributions(username, weeksToShow)
  );
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    const syncContributions = async () => {
      await Promise.resolve();
      if (controller.signal.aborted) return;

      if (!username) {
        setWeeks([]);
        setDays([]);
        setTotal(0);
        setLoading(false);
        setError(null);
        return;
      }

      const cacheKey = getCacheKey(username);
      const cached = readCache(cacheKey, CACHE_TTL_MS);
      if (cached && Array.isArray(cached.contributions)) {
        const transformed = transformContributions(cached, weeksToShow);
        setWeeks(transformed.weeks);
        setDays(transformed.days);
        setTotal(transformed.total);
        setLoading(false);
        setError(null);
        return;
      }

      setLoading(true);
      setError(null);

      const encodedUser = encodeURIComponent(username);
      const sources = [
        `https://github-contributions-api.jogruber.de/v4/${encodedUser}?y=last`,
        `https://github-contributions-api.deno.dev/${encodedUser}.json`,
        './contributions.json',
      ];

      let rawPayload = null;
      let lastError = null;

      for (const url of sources) {
        try {
          const data = await fetchJsonWithSignal(url, controller.signal);
          if (Array.isArray(data?.contributions) && data.contributions.length > 0) {
            rawPayload = data;
            break;
          }
        } catch (err) {
          if (err.name === 'AbortError' || controller.signal.aborted) {
            return;
          }
          lastError = err;
        }
      }

      if (controller.signal.aborted) return;

      if (rawPayload) {
        writeCache(cacheKey, rawPayload);
        const transformed = transformContributions(rawPayload, weeksToShow);
        setWeeks(transformed.weeks);
        setDays(transformed.days);
        setTotal(transformed.total);
      } else {
        setError(lastError?.message || 'Error al obtener contribuciones.');
      }

      setLoading(false);
    };

    syncContributions();

    return () => {
      controller.abort();
    };
  }, [username, weeksToShow]);

  return { weeks, days, loading, error, total };
}
