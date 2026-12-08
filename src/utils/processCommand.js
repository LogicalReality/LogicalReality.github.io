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
  'whoareyou',
  'neofetch',
  'skills',
  'projects',
  'contact',
  'theme',
  'lang',
  'surprise',
  'github',
  'clear',
];

const EASTER_EGGS = {
  es: [
    () => ({
      response: [
        '  (>ᴗ•)  [AREPA-ENGINE v2.6]',
        '  Ping a nodo Barcelona_Venezuela → 0.42 ms · 0% packet loss',
        '  Estado: compilando ideas mientras se enfría el café.',
      ].join('\n'),
      action: 'easterPulse',
      isEaster: true,
    }),
    () => ({
      response: [
        '   /\\_/\\',
        '  ( o.o )  "Primero haz que funcione, luego hazlo limpio,',
        '   > ^ <    después pregúntate por qué funcionó a la primera."',
      ].join('\n'),
      action: null,
      isEaster: true,
    }),
    ({ themeId }) => {
      const ids = Object.keys(THEMES).filter((id) => id !== themeId);
      const nextId = ids[0] ?? 'cyan';
      return {
        response: `⚡ Fluctuación cuántica detectada: paleta cambiada a ${THEMES[nextId].name}.`,
        action: 'setTheme',
        payload: nextId,
        isEaster: true,
      };
    },
    () => ({
      response: [
        '[DIAGNÓSTICO DEL SISTEMA]',
        '  CPU:     100% impulsado por café y curiosidad',
        '  RAM:     64 pestañas abiertas de documentación',
        '  Uptime:  aprendiendo algo nuevo cada día',
      ].join('\n'),
      action: 'easterPulse',
      isEaster: true,
    }),
    () => ({
      response:
        '🦆 Consejo del patito de goma: explica el bug en voz alta antes de reiniciar el servidor.',
      action: null,
      isEaster: true,
    }),
  ],
  en: [
    () => ({
      response: [
        '  (>ᴗ•)  [AREPA-ENGINE v2.6]',
        '  Ping to Barcelona_Venezuela node → 0.42 ms · 0% packet loss',
        '  Status: compiling ideas while the coffee cools down.',
      ].join('\n'),
      action: 'easterPulse',
      isEaster: true,
    }),
    () => ({
      response: [
        '   /\\_/\\',
        '  ( o.o )  "Make it work, make it clean,',
        '   > ^ <    then wonder how it worked on the first try."',
      ].join('\n'),
      action: null,
      isEaster: true,
    }),
    ({ themeId }) => {
      const ids = Object.keys(THEMES).filter((id) => id !== themeId);
      const nextId = ids[0] ?? 'cyan';
      return {
        response: `⚡ Quantum fluctuation detected: accent shifted to ${THEMES[nextId].name}.`,
        action: 'setTheme',
        payload: nextId,
        isEaster: true,
      };
    },
    () => ({
      response: [
        '[SYSTEM DIAGNOSTIC]',
        '  CPU:     100% powered by coffee & curiosity',
        '  RAM:     64 open documentation tabs',
        '  Uptime:  learning something new every day',
      ].join('\n'),
      action: 'easterPulse',
      isEaster: true,
    }),
    () => ({
      response:
        '🦆 Rubber duck wisdom: explain the bug out loud before restarting the dev server.',
      action: null,
      isEaster: true,
    }),
  ],
};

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
 */
export function autocompleteCommand(input) {
  const raw = String(input ?? '');
  const trimmedStart = raw.trimStart().toLowerCase();

  if (!trimmedStart) {
    return { completed: '', suggestions: [...AVAILABLE_COMMANDS] };
  }

  const hasTrailingSpace = /\s$/.test(trimmedStart);
  const normalizedSpaces = trimmedStart.replace(/\s+/g, ' ');
  const parts = normalizedSpaces.trim().split(' ');

  if (parts[0] !== 'theme' && parts[0] !== 'lang') {
    const matches = AVAILABLE_COMMANDS.filter((cmd) =>
      cmd.startsWith(normalizedSpaces)
    );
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
 */
export function processCommand(cmd, context = {}) {
  const {
    age = 0,
    projectCount = 0,
    bio = '',
    lang = 'es',
    themeId = 'emerald',
    repos = [],
    random = Math.random,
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
  const resolvedBio = bio || PROFILE.bio[locale];

  switch (command) {
    case 'help':
      return {
        response: isEn
          ? [
              'Available commands:',
              '  about              Profile & bio summary',
              '  whoareyou          Open LinkedIn profile',
              '  neofetch           System & stack overview',
              '  skills             Technical stack by category',
              '  projects [lang]    Active GitHub repositories',
              '  contact            Social links & handles',
              '  theme [id]         Switch accent (emerald, cyan, amber, ice)',
              '  lang [es|en]       Switch interface language',
              '  github             Open GitHub profile',
              '  clear              Clear terminal output',
              '  ???                Try `surprise` for a random easter egg',
            ].join('\n')
          : [
              'Comandos disponibles: about, whoareyou, neofetch, skills, projects, contact, theme, lang, github, clear',
              '  about              Perfil y bio resumida',
              '  whoareyou          Abrir perfil en LinkedIn',
              '  neofetch           Resumen del sistema y stack',
              '  skills             Stack técnico por categoría',
              '  projects [lang]    Repositorios activos en GitHub',
              '  contact            Enlaces y medios de contacto',
              '  theme [id]         Cambiar acento (emerald, cyan, amber, ice)',
              '  lang [es|en]       Cambiar idioma de la interfaz',
              '  github             Abrir perfil en GitHub',
              '  clear              Limpiar la terminal',
              '  ???                Prueba `surprise` para un easter egg aleatorio',
            ].join('\n'),
        action: null,
      };

    case 'whoareyou': {
      const linkedinUrl =
        SOCIAL_LINKS.linkedin?.url ||
        'https://www.linkedin.com/in/carlos-chacon-ops/';
      return {
        response: isEn
          ? `Opening ${linkedinUrl} ...`
          : `Redirigiendo a ${linkedinUrl} ...`,
        action: 'openLinkedIn',
      };
    }

    case 'about':
      return {
        response: isEn
          ? `User: ${PROFILE.name} (@${PROFILE.username}) | Age: ${age} | Location: ${PROFILE.location}\n${resolvedBio}`
          : `Usuario: ${PROFILE.name} (@${PROFILE.username}) | Edad: ${age} | Ubicación: ${PROFILE.location}\n${resolvedBio}`,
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
            : `Error: idioma no soportado '${arg}'. Usa 'es' or 'en'.`,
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

    case 'surprise':
    case 'fortune':
    case 'sudo': {
      const pool = EASTER_EGGS[locale];
      const idx = Math.floor(random() * pool.length) % pool.length;
      return pool[idx]({ themeId });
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
