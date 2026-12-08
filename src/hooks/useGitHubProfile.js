import { useState, useEffect } from 'react';
import { readCache, writeCache } from '../utils/cache';

const CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutos
const getCacheKey = (username) => `profile_cache_${username}`;

function getInitialState(username) {
  if (!username) {
    return { profile: null, loading: false, error: null };
  }
  const cached = readCache(getCacheKey(username), CACHE_TTL_MS);
  if (cached && typeof cached === 'object') {
    return { profile: cached, loading: false, error: null };
  }
  return { profile: null, loading: true, error: null };
}

/**
 * Custom Hook para obtener el perfil público de GitHub (bio, nombre, ubicación)
 * con caché TTL y AbortController.
 */
export function useGitHubProfile(username) {
  const [state, setState] = useState(() => getInitialState(username));

  useEffect(() => {
    const controller = new AbortController();

    const syncProfile = async () => {
      await Promise.resolve();
      if (controller.signal.aborted) return;

      if (!username) {
        setState({ profile: null, loading: false, error: null });
        return;
      }

      const cacheKey = getCacheKey(username);
      const cached = readCache(cacheKey, CACHE_TTL_MS);
      if (cached && typeof cached === 'object') {
        setState({ profile: cached, loading: false, error: null });
        return;
      }

      setState((prev) => ({ ...prev, loading: true, error: null }));

      try {
        const response = await fetch(
          `https://api.github.com/users/${encodeURIComponent(username)}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error(`GitHub API respondió con status ${response.status}`);
        }

        const data = await response.json();
        const normalized = {
          bio: typeof data.bio === 'string' ? data.bio.trim() : '',
          name: typeof data.name === 'string' ? data.name.trim() : '',
          location: typeof data.location === 'string' ? data.location.trim() : '',
          publicRepos:
            typeof data.public_repos === 'number' ? data.public_repos : null,
        };

        writeCache(cacheKey, normalized);
        if (!controller.signal.aborted) {
          setState({ profile: normalized, loading: false, error: null });
        }
      } catch (err) {
        if (err.name === 'AbortError' || controller.signal.aborted) {
          return;
        }
        setState((prev) => ({
          ...prev,
          loading: false,
          error: err.message || 'Error al cargar perfil.',
        }));
      }
    };

    syncProfile();

    return () => {
      controller.abort();
    };
  }, [username]);

  return state;
}
