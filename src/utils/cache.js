/**
 * cache.js — Utilidades seguras de caché sobre localStorage con TTL.
 */

/**
 * Lee un valor cacheado si existe y no ha expirado.
 *
 * @param {string} key
 * @param {number} ttlMs
 * @returns {any|null}
 */
export function readCache(key, ttlMs) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;

    const parsed = JSON.parse(raw);
    if (
      !parsed ||
      typeof parsed.timestamp !== 'number' ||
      !('data' in parsed)
    ) {
      return null;
    }

    if (Date.now() - parsed.timestamp > ttlMs) {
      return null;
    }

    return parsed.data;
  } catch {
    return null;
  }
}

/**
 * Guarda un valor en localStorage junto a un timestamp.
 *
 * @param {string} key
 * @param {any} data
 */
export function writeCache(key, data) {
  try {
    localStorage.setItem(
      key,
      JSON.stringify({ timestamp: Date.now(), data })
    );
  } catch {
    // localStorage puede estar deshabilitado o lleno — silencio intencional
  }
}

/**
 * Elimina una entrada de caché de localStorage de forma segura.
 *
 * @param {string} key
 */
export function clearCache(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    // silencio intencional
  }
}
