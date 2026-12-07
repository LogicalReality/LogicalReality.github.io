/**
 * Calcula la edad a partir de una fecha de nacimiento sin sesgos de zona horaria.
 *
 * Parseamos 'YYYY-MM-DD' manualmente en componentes locales en lugar de
 * usar `new Date(birthDateString)`, que JavaScript interpreta como UTC
 * y provoca desfasajes de 1 día en husos horarios negativos.
 *
 * @param {string} birthDateString - Fecha en formato 'YYYY-MM-DD'
 * @param {Date} [referenceDate=new Date()] - Fecha de referencia para el cálculo
 * @returns {number} La edad actual en años
 */
export function calculateAge(birthDateString, referenceDate = new Date()) {
  if (!birthDateString) return 0;

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(birthDateString).trim());
  if (!match) return 0;

  const birthYear = Number(match[1]);
  const birthMonth = Number(match[2]);
  const birthDay = Number(match[3]);

  if (birthMonth < 1 || birthMonth > 12 || birthDay < 1 || birthDay > 31) {
    return 0;
  }

  let age = referenceDate.getFullYear() - birthYear;
  const currentMonth = referenceDate.getMonth() + 1;
  const currentDay = referenceDate.getDate();

  if (
    currentMonth < birthMonth ||
    (currentMonth === birthMonth && currentDay < birthDay)
  ) {
    age--;
  }

  return Math.max(0, age);
}
