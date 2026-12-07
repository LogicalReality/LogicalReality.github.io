import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { readCache, writeCache, clearCache } from '../../utils/cache';

describe('cache utils', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('guarda y lee un valor válido dentro del TTL', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 0, 1, 12, 0, 0));

    writeCache('test_key', { count: 42 });
    expect(readCache('test_key', 60_000)).toEqual({ count: 42 });
  });

  it('retorna null cuando la entrada ha expirado por TTL', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 0, 1, 12, 0, 0));

    writeCache('expiring_key', ['a', 'b']);

    vi.advanceTimersByTime(60_001);
    expect(readCache('expiring_key', 60_000)).toBeNull();
  });

  it('retorna null cuando la clave no existe o contiene JSON corrupto', () => {
    expect(readCache('missing_key', 60_000)).toBeNull();

    localStorage.setItem('broken_key', '{not-valid-json');
    expect(readCache('broken_key', 60_000)).toBeNull();

    localStorage.setItem('incomplete_key', JSON.stringify({ data: 123 }));
    expect(readCache('incomplete_key', 60_000)).toBeNull();
  });

  it('elimina una entrada con clearCache', () => {
    writeCache('removable_key', 'valor');
    expect(readCache('removable_key', 60_000)).toBe('valor');

    clearCache('removable_key');
    expect(readCache('removable_key', 60_000)).toBeNull();
  });
});
