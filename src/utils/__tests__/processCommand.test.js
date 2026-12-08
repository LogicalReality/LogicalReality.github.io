import { describe, it, expect } from 'vitest';
import { autocompleteCommand, processCommand } from '../../utils/processCommand';

describe('processCommand', () => {
  const sampleRepos = [
    {
      id: 1,
      name: 'md2kindle',
      lang: 'Python',
      stars: 2,
      desc: 'Manga pipeline',
      topics: ['manga'],
    },
    {
      id: 2,
      name: 'LogicalReality.github.io',
      lang: 'JavaScript',
      stars: 1,
      desc: 'Portfolio',
      topics: ['react'],
    },
    {
      id: 3,
      name: 'LogicalReality',
      lang: 'Plain Text',
      stars: 0,
      desc: 'Profile README',
      topics: [],
    },
  ];

  const context = {
    age: 30,
    projectCount: 2,
    lang: 'es',
    themeId: 'emerald',
    repos: sampleRepos,
  };

  describe('comando: help', () => {
    it('retorna la lista de comandos en español e inglés', () => {
      const es = processCommand('help', context);
      expect(es.response).toContain('about');
      expect(es.response).toContain('neofetch');
      expect(es.response).toContain('skills');
      expect(es.response).toContain('theme');
      expect(es.response).toContain('lang');
      expect(es.response).not.toContain('whoami');
      expect(es.action).toBeNull();

      const en = processCommand('help', { ...context, lang: 'en' });
      expect(en.response).toContain('Available commands:');
      expect(en.response).toContain('neofetch');
    });
  });

  describe('comando: about', () => {
    it('incluye nombre, username, edad y bio según idioma', () => {
      const es = processCommand('about', context);
      expect(es.response).toContain('Carlos');
      expect(es.response).toContain('LogicalReality');
      expect(es.response).toContain('30');
      expect(es.action).toBeNull();

      const en = processCommand('about', { ...context, lang: 'en' });
      expect(en.response).toContain('User: Carlos (@LogicalReality)');
      expect(en.response).toContain('Age: 30');
    });
  });

  describe('comando: neofetch', () => {
    it('retorna resumen del sistema con stack, tema e idioma', () => {
      const result = processCommand('neofetch', context);

      expect(result.response).toContain('LogicalReality OS');
      expect(result.response).toContain('React 19');
      expect(result.response).toContain('Emerald');
      expect(result.response).toContain('ES');
      expect(result.response).toContain('2');
      expect(result.action).toBeNull();
    });
  });

  describe('comando: skills', () => {
    it('lista categorías de habilidades en ambos idiomas', () => {
      const es = processCommand('skills', context);
      expect(es.response).toContain('Lenguajes');
      expect(es.response).toContain('Python');
      expect(es.response).toContain('React 19');

      const en = processCommand('skills', { ...context, lang: 'en' });
      expect(en.response).toContain('Languages');
      expect(en.response).toContain('Automation & Cloud');
    });
  });

  describe('comando: projects', () => {
    it('muestra repos visibles excluyendo el repo especial de perfil y filtra por lenguaje', () => {
      const all = processCommand('projects', context);
      expect(all.response).toContain('2');
      expect(all.response).toContain('/md2kindle');
      expect(all.response).not.toContain('/LogicalReality (');

      const py = processCommand('projects python', context);
      expect(py.response).toContain('1');
      expect(py.response).toContain('/md2kindle');
      expect(py.response).not.toContain('LogicalReality.github.io');

      const missing = processCommand('projects rust', { ...context, lang: 'en' });
      expect(missing.response).toContain('No repositories found');
    });

    it('usa projectCount como respaldo cuando repos está vacío', () => {
      const result = processCommand('projects', { ...context, repos: [] });
      expect(result.response).toContain('2');
    });
  });

  describe('comando: theme', () => {
    it('lista temas cuando se ejecuta sin argumento', () => {
      const result = processCommand('theme', context);
      expect(result.response).toContain('emerald');
      expect(result.response).toContain('cyan');
      expect(result.action).toBeNull();
    });

    it('emite acción setTheme para un tema válido y error para uno inválido', () => {
      const valid = processCommand('theme cyan', context);
      expect(valid.action).toBe('setTheme');
      expect(valid.payload).toBe('cyan');

      const invalid = processCommand('theme neonpink', context);
      expect(invalid.action).toBeNull();
      expect(invalid.isError).toBe(true);
    });
  });

  describe('comando: lang', () => {
    it('muestra idioma activo sin argumento y cambia con es/en', () => {
      const info = processCommand('lang', context);
      expect(info.response).toContain('es');
      expect(info.action).toBeNull();

      const switchEn = processCommand('lang en', context);
      expect(switchEn.action).toBe('setLang');
      expect(switchEn.payload).toBe('en');

      const invalid = processCommand('lang fr', context);
      expect(invalid.action).toBeNull();
      expect(invalid.isError).toBe(true);
    });
  });

  describe('comandos: contact, github, clear, noop, unknown', () => {
    it('procesa contact, github, clear, vacío y desconocido correctamente', () => {
      const contactRes = processCommand('contact', context).response;
      expect(contactRes).toContain('@carloschacnv');
      expect(contactRes).toContain('carlos26ch@gmail.com');
      expect(contactRes).toContain('https://www.linkedin.com/in/carlos-chacon-ops/');

      const gh = processCommand('github', context);
      expect(gh.response).toContain('github.com/LogicalReality');
      expect(gh.action).toBe('openGitHub');

      const li = processCommand('whoareyou', context);
      expect(li.response).toContain('https://www.linkedin.com/in/carlos-chacon-ops/');
      expect(li.action).toBe('openLinkedIn');

      expect(processCommand('clear', context)).toEqual({
        response: null,
        action: 'clear',
      });

      expect(processCommand('', context)).toEqual({
        response: null,
        action: 'noop',
      });
      expect(processCommand('   ', context)).toEqual({
        response: null,
        action: 'noop',
      });

      const unknown = processCommand('hackear_nasa', context);
      expect(unknown.response).toContain('hackear_nasa');
      expect(unknown.isError).toBe(true);
      expect(unknown.action).toBeNull();
    });
  });

  describe('comando: surprise (easter egg)', () => {
    it('retorna resultados variados según random y marca isEaster', () => {
      const first = processCommand('surprise', { ...context, random: () => 0 });
      const third = processCommand('fortune', { ...context, random: () => 0.45 });

      expect(first.isEaster).toBe(true);
      expect(first.response).toContain('AREPA-ENGINE');
      expect(third.isEaster).toBe(true);
      expect(third.action).toBe('setTheme');
      expect(third.payload).toBeTruthy();
    });
  });
});

describe('autocompleteCommand', () => {
  it('completa coincidencia única de comando', () => {
    expect(autocompleteCommand('neo')).toEqual({
      completed: 'neofetch',
      suggestions: ['neofetch'],
    });
    expect(autocompleteCommand('proj')).toEqual({
      completed: 'projects',
      suggestions: ['projects'],
    });
    expect(autocompleteCommand('who')).toEqual({
      completed: 'whoareyou',
      suggestions: ['whoareyou'],
    });
  });

  it('retorna sugerencias y prefijo común cuando hay múltiples coincidencias', () => {
    const res = autocompleteCommand('c');
    expect(res.completed).toBe('c');
    expect(res.suggestions).toEqual(['contact', 'clear']);
  });

  it('completa subargumentos para theme y lang', () => {
    expect(autocompleteCommand('theme c')).toEqual({
      completed: 'theme cyan',
      suggestions: ['cyan'],
    });

    const themeAll = autocompleteCommand('theme ');
    expect(themeAll.suggestions).toEqual(['emerald', 'cyan', 'amber', 'ice']);

    expect(autocompleteCommand('lang ')).toEqual({
      completed: 'lang e',
      suggestions: ['es', 'en'],
    });

    expect(autocompleteCommand('lang en')).toEqual({
      completed: 'lang en',
      suggestions: ['en'],
    });
  });
});
