import { describe, it, expect, vi, afterEach } from 'vitest';
import { calculateAge } from '../../utils/calculateAge';

describe('calculateAge', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('retorna la edad correcta cuando el cumpleaños ya pasó este año', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 2, 15, 12, 0, 0));

    expect(calculateAge('1996-01-26')).toBe(30);
  });

  it('retorna un año menos si el cumpleaños aún no llegó', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 0, 10, 12, 0, 0));

    expect(calculateAge('1996-01-26')).toBe(29);
  });

  it('retorna la edad correcta el día exacto del cumpleaños', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 0, 26, 12, 0, 0));

    expect(calculateAge('1996-01-26')).toBe(30);
  });

  it('respeta los límites exactos de día sin desfase de zona horaria', () => {
    expect(calculateAge('1996-01-26', new Date(2026, 0, 25, 23, 59, 59))).toBe(29);
    expect(calculateAge('1996-01-26', new Date(2026, 0, 26, 0, 0, 1))).toBe(30);
  });

  it('funciona con cualquier fecha de nacimiento válida', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 5, 15, 12, 0, 0));

    expect(calculateAge('2000-12-01')).toBe(25);
    expect(calculateAge('2000-03-01')).toBe(26);
  });

  it('retorna 0 ante fechas inválidas o vacías', () => {
    expect(calculateAge('')).toBe(0);
    expect(calculateAge(null)).toBe(0);
    expect(calculateAge('invalid-date')).toBe(0);
    expect(calculateAge('1996-13-01')).toBe(0);
  });
});
