import { describe, it, expect } from 'vitest';
import {
  formatGitHubRepos,
  transformContributions,
  LEVEL_MAP,
} from '../../utils/github';

describe('github utils', () => {
  describe('formatGitHubRepos', () => {
    it('normaliza repositorios completos y aplica valores por defecto en campos nulos', () => {
      const raw = [
        {
          id: 1,
          name: 'md2kindle',
          language: 'Python',
          stargazers_count: 5,
          forks_count: 2,
          description: 'Manga to Kindle',
          html_url: 'https://github.com/LogicalReality/md2kindle',
          homepage: 'https://md2kindle-dashboard.pages.dev/',
          topics: ['manga', 'python'],
          pushed_at: '2026-05-25T04:38:07Z',
          fork: false,
        },
        {
          id: 2,
          name: 'gamepad-sleep',
          language: null,
          stargazers_count: undefined,
          forks_count: undefined,
          description: null,
          html_url: 'https://github.com/LogicalReality/gamepad-sleep',
          homepage: null,
          topics: null,
          updated_at: '2026-11-25T03:02:08Z',
          fork: true,
        },
      ];

      expect(formatGitHubRepos(raw)).toEqual([
        {
          id: 1,
          name: 'md2kindle',
          lang: 'Python',
          stars: 5,
          forks: 2,
          desc: 'Manga to Kindle',
          url: 'https://github.com/LogicalReality/md2kindle',
          homepage: 'https://md2kindle-dashboard.pages.dev/',
          topics: ['manga', 'python'],
          updatedAt: '2026-05-25T04:38:07Z',
          isFork: false,
        },
        {
          id: 2,
          name: 'gamepad-sleep',
          lang: 'Plain Text',
          stars: 0,
          forks: 0,
          desc: 'Sin descripción disponible.',
          url: 'https://github.com/LogicalReality/gamepad-sleep',
          homepage: '',
          topics: [],
          updatedAt: '2026-11-25T03:02:08Z',
          isFork: true,
        },
      ]);
    });

    it('retorna arreglo vacío si recibe un valor no iterable', () => {
      expect(formatGitHubRepos(null)).toEqual([]);
      expect(formatGitHubRepos(undefined)).toEqual([]);
    });
  });

  describe('transformContributions', () => {
    it('recorta por weeksToShow, conserva estructura semanal y mapea niveles', () => {
      const levels = Object.keys(LEVEL_MAP);
      const makeWeek = (weekIndex) =>
        Array.from({ length: 7 }, (_, dayIndex) => ({
          date: `2026-01-${String(weekIndex * 7 + dayIndex + 1).padStart(2, '0')}`,
          contributionCount: dayIndex,
          contributionLevel: levels[dayIndex % levels.length],
        }));

      const raw = {
        totalContributions: 123,
        contributions: [makeWeek(0), makeWeek(1), makeWeek(2)],
      };

      const result = transformContributions(raw, 2);

      expect(result.total).toBe(123);
      expect(result.weeks).toHaveLength(2);
      expect(result.weeks[0]).toHaveLength(7);
      expect(result.days).toHaveLength(14);
      expect(result.weeks[0][0]).toEqual({
        date: '2026-01-08',
        count: 0,
        level: 0,
      });
      expect(result.weeks[0][4]).toEqual({
        date: '2026-01-12',
        count: 4,
        level: 4,
      });
    });

    it('agrupa arreglos planos (formato jogruber.de v4) en semanas y toma total.lastYear', () => {
      const flat = {
        total: { lastYear: 42 },
        contributions: Array.from({ length: 14 }, (_, idx) => ({
          date: `2026-02-${String(idx + 1).padStart(2, '0')}`,
          count: idx === 0 ? 3 : 1,
          level: idx === 0 ? 3 : 1,
        })),
      };

      const result = transformContributions(flat, 12);

      expect(result.total).toBe(42);
      expect(result.days).toHaveLength(14);
      expect(result.weeks.length).toBeGreaterThanOrEqual(2);
      expect(result.days[0]).toEqual({
        date: '2026-02-01',
        count: 3,
        level: 3,
      });
    });

    it('maneja payloads vacíos sin lanzar errores', () => {
      expect(transformContributions({}, 12)).toEqual({
        weeks: [],
        days: [],
        total: 0,
      });
      expect(transformContributions(null, 12)).toEqual({
        weeks: [],
        days: [],
        total: 0,
      });
    });
  });
});
