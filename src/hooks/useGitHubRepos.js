import { useState, useEffect, useCallback } from 'react';
import { readCache, writeCache, clearCache } from '../utils/cache';
import { formatGitHubRepos } from '../utils/github';

const CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutos
const getCacheKey = (username, limit) => `repos_cache_${username}_${limit}`;

/**
 * Custom Hook para obtener repositorios de GitHub con caché TTL y AbortController.
 *
 * @param {string} username - Nombre de usuario de GitHub
 * @param {number} [limit=10] - Máximo de repositorios a retornar
 * @returns {{ repos: Array, loading: boolean, error: string|null, refetch: Function }}
 */
export function useGitHubRepos(username, limit = 10) {
  const [repos, setRepos] = useState(() => {
    if (!username) return [];
    const cached = readCache(getCacheKey(username, limit), CACHE_TTL_MS);
    return Array.isArray(cached) ? cached : [];
  });
  const [loading, setLoading] = useState(() => {
    if (!username) return false;
    const cached = readCache(getCacheKey(username, limit), CACHE_TTL_MS);
    return !Array.isArray(cached);
  });
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  const refetch = useCallback(() => {
    if (!username) return;
    clearCache(getCacheKey(username, limit));
    setReloadKey((prev) => prev + 1);
  }, [username, limit]);

  useEffect(() => {
    const controller = new AbortController();

    const syncRepos = async () => {
      await Promise.resolve();
      if (controller.signal.aborted) return;

      if (!username) {
        setRepos([]);
        setLoading(false);
        setError(null);
        return;
      }

      const cacheKey = getCacheKey(username, limit);
      const cached = readCache(cacheKey, CACHE_TTL_MS);
      if (Array.isArray(cached)) {
        setRepos(cached);
        setLoading(false);
        setError(null);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const response = await fetch(
          `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=${limit}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error(`GitHub API respondió con status ${response.status}`);
        }

        const data = await response.json();
        const formatted = formatGitHubRepos(data);

        writeCache(cacheKey, formatted);
        if (!controller.signal.aborted) {
          setRepos(formatted);
        }
      } catch (err) {
        if (err.name === 'AbortError' || controller.signal.aborted) {
          return;
        }
        setError(err.message || 'Error al cargar repositorios.');
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    syncRepos();

    return () => {
      controller.abort();
    };
  }, [username, limit, reloadKey]);

  return { repos, loading, error, refetch };
}
