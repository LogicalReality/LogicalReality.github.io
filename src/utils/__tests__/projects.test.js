import { describe, it, expect } from 'vitest';
import {
  filterAndSortProjects,
  getAvailableLanguages,
} from '../../utils/projects';

const MOCK_REPOS = [
  {
    id: 1,
    name: 'gamepad-sleep',
    lang: 'Python',
    stars: 0,
    desc: 'Sin descripción disponible.',
    topics: [],
  },
  {
    id: 2,
    name: 'LogicalReality',
    lang: 'Plain Text',
    stars: 0,
    desc: 'Profile README.md',
    topics: [],
  },
  {
    id: 3,
    name: 'md2kindle',
    lang: 'Python',
    stars: 1,
    desc: 'Pipeline de manga para Kindle',
    topics: ['manga', 'mangadex'],
  },
  {
    id: 4,
    name: 'LogicalReality.github.io',
    lang: 'JavaScript',
    stars: 0,
    desc: 'LogicalReality OS web interface',
    topics: ['react', 'vite'],
  },
  {
    id: 5,
    name: 'PESync',
    lang: 'Python',
    stars: 1,
    desc: 'Backup de emulador',
    topics: [],
  },
];

describe('projects utils', () => {
  describe('getAvailableLanguages', () => {
    it('retorna lenguajes únicos excluyendo repos ocultos', () => {
      const langs = getAvailableLanguages(MOCK_REPOS, ['LogicalReality']);
      expect(langs).toEqual(['JavaScript', 'Python']);
    });

    it('ordena Plain Text al final cuando existe en repos visibles', () => {
      const langs = getAvailableLanguages(MOCK_REPOS, []);
      expect(langs).toEqual(['JavaScript', 'Python', 'Plain Text']);
    });
  });

  describe('filterAndSortProjects', () => {
    const featuredNames = ['md2kindle', 'PESync'];
    const excludeNames = ['LogicalReality'];

    it('excluye repos ocultos y coloca los destacados primero en orden definido', () => {
      const result = filterAndSortProjects(MOCK_REPOS, {
        featuredNames,
        excludeNames,
      });

      expect(result.map((r) => r.name)).toEqual([
        'md2kindle',
        'PESync',
        'gamepad-sleep',
        'LogicalReality.github.io',
      ]);
    });

    it('filtra por lenguaje seleccionado', () => {
      const result = filterAndSortProjects(MOCK_REPOS, {
        language: 'JavaScript',
        featuredNames,
        excludeNames,
      });

      expect(result.map((r) => r.name)).toEqual(['LogicalReality.github.io']);
    });

    it('filtra por destacados únicamente', () => {
      const result = filterAndSortProjects(MOCK_REPOS, {
        featuredOnly: true,
        featuredNames,
        excludeNames,
      });

      expect(result.map((r) => r.name)).toEqual(['md2kindle', 'PESync']);
    });

    it('filtra por búsqueda libre sobre nombre, descripción y topics', () => {
      const byTopic = filterAndSortProjects(MOCK_REPOS, {
        query: 'mangadex',
        featuredNames,
        excludeNames,
      });
      expect(byTopic.map((r) => r.name)).toEqual(['md2kindle']);

      const byDesc = filterAndSortProjects(MOCK_REPOS, {
        query: 'emulador',
        featuredNames,
        excludeNames,
      });
      expect(byDesc.map((r) => r.name)).toEqual(['PESync']);
    });
  });
});
