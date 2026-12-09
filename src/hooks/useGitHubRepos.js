import { useState, useEffect, useCallback } from 'react';
import { readCache, writeCache, clearCache } from '../utils/cache';
import { formatGitHubRepos } from '../utils/github';
import { FALLBACK_REPOS } from '../config';

const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutos
const getCacheKey = (username, limit) => `repos_cache_${username}_${limit}`;

function getInitialState(username, limit) {
  if (!username) {
    return { repos: [], loading: false, error: null };
  }
  const cached = readCache(getCacheKey(username, limit), CACHE_TTL_MS);
  if (Array.isArray(cached)) {
    return { repos: cached, loading: false, error: null };
  }
  return { repos: [], loading: true, error: null };
}

/**
 * Custom Hook para obtener repositorios de GitHub con caché TTL, AbortController y respaldo local.
 *
 * @param {string} username - Nombre de usuario de GitHub
 * @param {number} [limit=10] - Máximo de repositorios a retornar
 * @returns {{ repos: Array, loading: boolean, error: string|null, refetch: Function }}
 */
export function useGitHubRepos(username, limit = 10) {
  const [state, setState] = useState(() => getInitialState(username, limit));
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
        setState({ repos: [], loading: false, error: null });
        return;
      }

      const cacheKey = getCacheKey(username, limit);
      const cached = readCache(cacheKey, CACHE_TTL_MS);
      if (Array.isArray(cached)) {
        setState({ repos: cached, loading: false, error: null });
        return;
      }

      setState((prev) => ({ ...prev, loading: true, error: null }));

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
          setState({ repos: formatted, loading: false, error: null });
        }
      } catch (err) {
        if (err.name === 'AbortError' || controller.signal.aborted) {
          return;
        }
        setState({
          repos: FALLBACK_REPOS,
          loading: false,
          error: null,
        });
      }
    };

    syncRepos();

    return () => {
      controller.abort();
    };
  }, [username, limit, reloadKey]);

  return { ...state, refetch };
}
