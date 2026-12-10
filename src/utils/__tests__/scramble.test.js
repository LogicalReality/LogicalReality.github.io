import { describe, it, expect } from 'vitest';
import { scrambleString } from '../../utils/scramble';

describe('scrambleString', () => {
  it('retorna el texto completo cuando revealedCount alcanza la longitud', () => {
    expect(scrambleString('LogicalReality', 14)).toBe('LogicalReality');
    expect(scrambleString('01 / STACK', 20)).toBe('01 / STACK');
  });

  it('conserva el prefijo revelado, espacios y separadores', () => {
    const out = scrambleString('01 / STACK', 2, () => 0);
    expect(out.startsWith('01 / ')).toBe(true);
    expect(out).toHaveLength('01 / STACK'.length);
    expect(out.slice(5)).toBe('aaaaa');
  });

  it('maneja cadenas vacías de forma segura', () => {
    expect(scrambleString('', 0)).toBe('');
    expect(scrambleString(null, 0)).toBe('');
  });
});
