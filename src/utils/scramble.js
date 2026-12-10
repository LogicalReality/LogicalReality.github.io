export const SCRAMBLE_CHARS = 'abcdefghijklmnopqrstuvwxyz0123456789_$#@';

/**
 * Genera una cadena parcialmente revelada manteniendo espacios y separadores estables.
 *
 * @param {string} target
 * @param {number} revealedCount
 * @param {() => number} [random=Math.random]
 * @returns {string}
 */
export function scrambleString(target, revealedCount, random = Math.random) {
  const source = String(target ?? '');
  if (!source || revealedCount >= source.length) {
    return source;
  }

  let output = '';
  for (let i = 0; i < source.length; i++) {
    const ch = source[i];
    if (i < revealedCount || ch === ' ' || ch === '/' || ch === '@') {
      output += ch;
    } else {
      const idx = Math.floor(random() * SCRAMBLE_CHARS.length);
      output += SCRAMBLE_CHARS[idx];
    }
  }
  return output;
}
