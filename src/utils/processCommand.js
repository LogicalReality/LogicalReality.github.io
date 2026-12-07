import {
  PROFILE,
  SOCIAL_LINKS,
  SKILLS,
  FEATURED_REPOS,
  HIDDEN_REPOS,
  THEMES,
} from '../config';
import { TRANSLATIONS } from '../i18n/translations';
import { filterAndSortProjects } from './projects';

export const AVAILABLE_COMMANDS = [
  'help',
  'about',
  'whoami',
  'neofetch',
  'skills',
  'projects',
  'contact',
  'theme',
  'lang',
  'github',
  'clear',
];

function longestCommonPrefix(values) {
  if (!values.length) return '';
  let prefix = values[0];
  for (let i = 1; i < values.length; i++) {
    while (!values[i].startsWith(prefix) && prefix.length > 0) {
      prefix = prefix.slice(0, -1);
    }
  }
  return prefix;
}

/**
 * Autocompleta comandos y subargumentos (theme <id>, lang <es|en>).
 *
 * @param {string} input
 * @returns {{ completed: string, suggestions: string[] }}
 */
export function autocompleteCommand(input) {
  const raw = String(input ?? '');
  const trimmedStart = raw.trimStart().toLowerCase();

  if (!trimmedStart) {
    return { completed: '', suggestions: [...AVAILABLE_COMMANDS] };
  }

  const hasTrailingSpace = /\s$/.test(trimmedStart);
  const parts = trimmedStart.trim().split(/\s+/);

  if (parts.length === 1 && !hasTrailingSpace) {
    const partial = parts[0];
    const matches = AVAILABLE_COMMANDS.filter((cmd) => cmd.startsWith(partial));
    if (matches.length === 1) {
      return { completed: matches[0], suggestions: matches };
    }
    if (matches.length > 1) {
      return {
        completed: longestCommonPrefix(matches) || raw,
        suggestions: matches,
      };
    }
    return { completed: raw, suggestions: [] };
  }

  const cmd = parts[0];
  const argPartial = hasTrailingSpace ? '' : parts.slice(1).join(' ');

  let argOptions = [];
  if (cmd === 'theme') {
    argOptions = Object.keys(THEMES);
  } else if (cmd === 'lang') {
    argOptions = ['es', 'en'];
  }

  if (!argOptions.length) {
    return { completed: raw, suggestions: [] };
  }

  const matches = argOptions.filter((opt) => opt.startsWith(argPartial));
  if (matches.length === 1) {
    return { completed: `${cmd} ${matches[0]}`, suggestions: matches };
  }
  if (matches.length > 1) {
    const prefix = longestCommonPrefix(matches);
    return {
      completed: prefix ? `${cmd} ${prefix}` : `${cmd} `,
      suggestions: matches,
    };
  }

  return { completed: raw, suggestions: [] };
}

/**
 * Procesa un comando de la terminal y retorna el descriptor de respuesta/acción.
 *
 * @param {string} cmd - El comando ingresado por el usuario
 * @param {Object} context - Datos que los comandos necesitan
 * @param {number} [context.age=0]
 * @param {number} [context.projectCount=0]
 * @param {'es'|'en'} [context.lang='es']
 * @param {string} [context.themeId='emerald']
 * @param {Array} [context.repos=[]]
 * @returns {{ response: string|null, action: string|null, payload?: string, isError?: boolean }}
 */
export function processCommand(cmd, context = {}) {
  const {
    age = 0,
    projectCount = 0,
    lang = 'es',
    themeId = 'emerald',
    repos = [],
  } = context;

  const isEn = lang === 'en';
  const locale = isEn ? 'en' : 'es';
  const trimmed = String(cmd ?? '').trim();

  if (!trimmed) {
    return {
      response: null,
      action: 'noop',
    };
  }

  const [command, ...args] = trimmed.toLowerCase().split(/\s+/);
  const arg = args.join(' ');
  const visibleRepos = filterAndSortProjects(repos, {
    featuredNames: FEATURED_REPOS,
    excludeNames: HIDDEN_REPOS,
  });
  const totalProjects = repos.length > 0 ? visibleRepos.length : projectCount;

  switch (command) {
    case 'help':
      return {
        response: isEn
          ? [
              'Available commands:',
              '  about / whoami     Profile & bio summary',
              '  neofetch           System & stack overview',
              '  skills             Technical stack by category',
              '  projects [lang]    Active GitHub repositories',
              '  contact            Social links & handles',
              '  theme [id]         Switch accent (emerald, cyan, amber, ice)',
              '  lang [es|en]       Switch interface language',
              '  github             Open GitHub profile',
              '  clear              Clear terminal output',
            ].join('\n')
          : [
              'Comandos disponibles: whoami, projects, contact, clear, github, about, neofetch, skills, theme, lang',
              '  about / whoami     Perfil y bio resumida',
              '  neofetch           Resumen del sistema y stack',
              '  skills             Stack técnico por categoría',
              '  projects [lang]    Repositorios activos en GitHub',
              '  contact            Enlaces y medios de contacto',
              '  theme [id]         Cambiar acento (emerald, cyan, amber, ice)',
              '  lang [es|en]       Cambiar idioma de la interfaz',
              '  github             Abrir perfil en GitHub',
              '  clear              Limpiar la terminal',
            ].join('\n'),
        action: null,
      };

    case 'about':
    case 'whoami':
      return {
        response: isEn
          ? `User: ${PROFILE.name} (@${PROFILE.username}) | Age: ${age} | Location: ${PROFILE.location}\n${PROFILE.bio.en}`
          : `Usuario: ${PROFILE.name} (@${PROFILE.username}) | Edad: ${age} | Ubicación: ${PROFILE.location}\n${PROFILE.bio.es}`,
        action: null,
      };

    case 'neofetch': {
      const themeName = THEMES[themeId]?.name ?? themeId;
      return {
        response: [
          `OS      LogicalReality OS`,
          `User    ${PROFILE.name} (@${PROFILE.username})`,
          `Host    GitHub Pages`,
          `Stack   React 19 · Vite 8 · Tailwind 4`,
          `Langs   Python · JavaScript`,
          `Theme   ${themeName} (${THEMES[themeId]?.hex ?? '#00FF91'})`,
          `Locale  ${locale.toUpperCase()}`,
          `Repos   ${totalProjects}`,
        ].join('\n'),
        action: null,
      };
    }

    case 'skills': {
      const categoryLabels = TRANSLATIONS[locale].skills.categories;
      const lines = SKILLS.map(
        (group) => `• ${categoryLabels[group.id]}: ${group.items.join(', ')}`
      );
      return {
        response: lines.join('\n'),
        action: null,
      };
    }

    case 'projects': {
      if (repos.length === 0) {
        return {
          response: isEn
            ? `Showing ${totalProjects} active repositories from GitHub.`
            : `Mostrando ${totalProjects} repositorios activos desde GitHub.`,
          action: null,
        };
      }

      const matching = filterAndSortProjects(repos, {
        language: arg || 'all',
        featuredNames: FEATURED_REPOS,
        excludeNames: HIDDEN_REPOS,
      });

      if (arg && matching.length === 0) {
        return {
          response: isEn
            ? `No repositories found for language "${arg}".`
            : `No se encontraron repositorios para el lenguaje "${arg}".`,
          action: null,
        };
      }

      const header = arg
        ? isEn
          ? `${matching.length} repositories matching "${arg}":`
          : `${matching.length} repositorios en "${arg}":`
        : isEn
          ? `Showing ${matching.length} active repositories from GitHub:`
          : `Mostrando ${matching.length} repositorios activos desde GitHub:`;

      const list = matching
        .slice(0, 6)
        .map((repo) => `  /${repo.name} (${repo.lang}) ★ ${repo.stars}`)
        .join('\n');

      return {
        response: `${header}\n${list}`,
        action: null,
      };
    }

    case 'contact': {
      const channels = [
        `GitHub: ${PROFILE.githubUrl}`,
        `X (Twitter): ${SOCIAL_LINKS.x.handle} (${SOCIAL_LINKS.x.url})`,
      ];
      if (SOCIAL_LINKS.email) {
        channels.push(`Email: ${SOCIAL_LINKS.email.handle}`);
      }
      if (SOCIAL_LINKS.linkedin) {
        channels.push(`LinkedIn: ${SOCIAL_LINKS.linkedin.url}`);
      }
      return {
        response: channels.join('\n'),
        action: null,
      };
    }

    case 'theme': {
      const validIds = Object.keys(THEMES);
      if (!arg) {
        return {
          response: isEn
            ? `Active theme: ${themeId}. Available: ${validIds.join(', ')}. Usage: theme <id>`
            : `Tema activo: ${themeId}. Disponibles: ${validIds.join(', ')}. Uso: theme <id>`,
          action: null,
        };
      }
      if (!Object.hasOwn(THEMES, arg)) {
        return {
          response: isEn
            ? `Error: unknown theme '${arg}'. Available: ${validIds.join(', ')}.`
            : `Error: tema desconocido '${arg}'. Disponibles: ${validIds.join(', ')}.`,
          action: null,
          isError: true,
        };
      }
      return {
        response: isEn
          ? `Accent theme switched to ${THEMES[arg].name}.`
          : `Tema de acento cambiado a ${THEMES[arg].name}.`,
        action: 'setTheme',
        payload: arg,
      };
    }

    case 'lang': {
      if (!arg) {
        return {
          response: isEn
            ? `Active language: ${locale}. Available: es, en. Usage: lang <es|en>`
            : `Idioma activo: ${locale}. Disponibles: es, en. Uso: lang <es|en>`,
          action: null,
        };
      }
      if (arg !== 'es' && arg !== 'en') {
        return {
          response: isEn
            ? `Error: unsupported language '${arg}'. Use 'es' or 'en'.`
            : `Error: idioma no soportado '${arg}'. Usa 'es' o 'en'.`,
          action: null,
          isError: true,
        };
      }
      return {
        response:
          arg === 'en'
            ? 'Interface language switched to English.'
            : 'Idioma de la interfaz cambiado a español.',
        action: 'setLang',
        payload: arg,
      };
    }

    case 'github':
      return {
        response: isEn
          ? `Opening ${PROFILE.githubUrl} ...`
          : `Redirigiendo a ${PROFILE.githubUrl} ...`,
        action: 'openGitHub',
      };

    case 'clear':
      return {
        response: null,
        action: 'clear',
      };

    default:
      return {
        response: isEn
          ? `Error: '${command}' is not a recognized command. Type 'help'.`
          : `Error: '${command}' no es un comando interno. Escribe 'help'.`,
        action: null,
        isError: true,
      };
  }
}
