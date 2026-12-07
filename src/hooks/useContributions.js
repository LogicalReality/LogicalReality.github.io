import { useState, useEffect } from 'react';
import { readCache, writeCache } from '../utils/cache';
import { transformContributions } from '../utils/github';

const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hora
const getCacheKey = (username) => `contributions_cache_${username}`;

function readInitialContributions(username, weeksToShow) {
  if (!username) return null;
  const cached = readCache(getCacheKey(username), CACHE_TTL_MS);
  if (cached && Array.isArray(cached.contributions)) {
    return transformContributions(cached, weeksToShow);
  }
  return null;
}

/**
 * Custom Hook para obtener contribuciones reales de GitHub.
 *
 * Cachea el payload crudo por usuario y aplica transformContributions(raw, weeksToShow)
 * para preservar semanas/días y permitir variar weeksToShow sin invalidar la caché.
 *
 * @param {string} username - Nombre de usuario de GitHub
 * @param {number} [weeksToShow=12] - Cantidad de semanas a mostrar
 * @returns {{ weeks: Array, days: Array, loading: boolean, error: string|null, total: number }}
 */
export function useContributions(username, weeksToShow = 12) {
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

      try {
        const response = await fetch(
          `https://github-contributions-api.deno.dev/${encodeURIComponent(username)}.json`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error(`API respondió con status ${response.status}`);
        }

        const data = await response.json();
        const rawPayload = {
          contributions: Array.isArray(data?.contributions) ? data.contributions : [],
          totalContributions: data?.totalContributions ?? 0,
        };

        writeCache(cacheKey, rawPayload);

        if (!controller.signal.aborted) {
          const transformed = transformContributions(rawPayload, weeksToShow);
          setWeeks(transformed.weeks);
          setDays(transformed.days);
          setTotal(transformed.total);
        }
      } catch (err) {
        if (err.name === 'AbortError' || controller.signal.aborted) {
          return;
        }
        setError(err.message || 'Error al obtener contribuciones.');
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    syncContributions();

    return () => {
      controller.abort();
    };
  }, [username, weeksToShow]);

  return { weeks, days, loading, error, total };
}
