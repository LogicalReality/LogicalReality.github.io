import {
  PROFILE,
  SOCIAL_LINKS,
  SKILLS,
  SPECIALTIES,
  CURATED_PROJECTS,
  FEATURED_REPOS,
  HIDDEN_REPOS,
  THEMES,
} from '../config';
import { TRANSLATIONS } from '../i18n/translations';
import { filterAndSortProjects } from './projects';

export const AVAILABLE_COMMANDS = [
  'help',
  'about',
  'specialties',
  'skills',
  'projects',
  'neofetch',
  'linkedin',
  'contact',
  'theme',
  'lang',
  'github',
  'whoareyou',
  'surprise',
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
    projectCount = 0,
    bio = '',
    lang = 'es',
    themeId = 'emerald',
    repos = [],
    featuredNames = FEATURED_REPOS,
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
    featuredNames,
    excludeNames: HIDDEN_REPOS,
    excludeForks: true,
  });
  const totalProjects = repos.length > 0 ? visibleRepos.length : projectCount;
  const resolvedBio = bio || PROFILE.bio[locale];

  switch (command) {
    case 'help':
      return {
        response: isEn
          ? [
              'Available commands:',
              '  about                  Profile & bio summary',
              '  specialties            Core engineering areas',
              '  skills                 Technical stack by category',
              '  projects [lang|repo]   Active repos or repo details',
              '  neofetch               System & stack overview',
              '  linkedin               Open live LinkedIn profile',
              '  github                 Open GitHub profile',
              '  contact                Social links & email',
              '  theme [id]             Switch accent (emerald, cyan, indigo)',
              '  lang [es|en]           Switch interface language',
              '  clear                  Clear terminal output',
            ].join('\n')
          : [
              'Comandos disponibles:',
              '  about                  Perfil y resumen profesional',
              '  specialties            Áreas principales de trabajo',
              '  skills                 Stack técnico por categoría',
              '  projects [lang|repo]   Repos activos o detalle de un repo',
              '  neofetch               Resumen del perfil y stack',
              '  linkedin               Abrir perfil actualizado en LinkedIn',
              '  github                 Abrir perfil en GitHub',
              '  contact                Canales de contacto y correo',
              '  theme [id]             Cambiar acento (emerald, cyan, indigo)',
              '  lang [es|en]           Cambiar idioma de la interfaz',
              '  clear                  Limpiar la terminal',
            ].join('\n'),
        action: null,
      };

    case 'linkedin':
    case 'whoareyou':
    case 'cv':
    case 'resume': {
      const linkedinUrl =
        SOCIAL_LINKS.linkedin?.url ||
        'https://www.linkedin.com/in/carlos-chacon-ops/';
      return {
        response: isEn
          ? `Opening live profile on LinkedIn: ${linkedinUrl}`
          : `Abriendo perfil actualizado en LinkedIn: ${linkedinUrl}`,
        action: 'openLinkedIn',
      };
    }

    case 'about':
      return {
        response: isEn
          ? `${PROFILE.name} (@${PROFILE.username}) — ${PROFILE.role.en}\nLocation: ${PROFILE.location} | Availability: ${PROFILE.availability.en}\n${resolvedBio}`
          : `${PROFILE.name} (@${PROFILE.username}) — ${PROFILE.role.es}\nUbicación: ${PROFILE.location} | Modalidad: ${PROFILE.availability.es}\n${resolvedBio}`,
        action: null,
      };

    case 'specialties': {
      const items = TRANSLATIONS[locale].specialties.items;
      const lines = SPECIALTIES.map(
        (spec) => `• ${items[spec.id].title}: ${items[spec.id].description}`
      );
      return {
        response: lines.join('\n'),
        action: null,
      };
    }

    case 'neofetch': {
      const themeName = THEMES[themeId]?.name ?? themeId;
      return {
        response: [
          `User    ${PROFILE.name} (@${PROFILE.username})`,
          `Role    ${PROFILE.role[locale]}`,
          `Focus   ${PROFILE.focus[locale]}`,
          `Stack   Python · JS · Cloudflare Workers · CLI`,
          `Mode    ${PROFILE.availability[locale]}`,
          `Theme   ${themeName} (${THEMES[themeId]?.hex ?? '#34D399'})`,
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

      if (arg) {
        const exactRepo = visibleRepos.find(
          (repo) => repo.name.toLowerCase() === arg
        );
        if (exactRepo) {
          const curated = CURATED_PROJECTS[exactRepo.name.toLowerCase()];
          const desc =
            curated?.desc?.[locale] ||
            exactRepo.desc ||
            TRANSLATIONS[locale].projects.noDescription;
          const lines = [
            `/${exactRepo.name} (${exactRepo.lang}) ★ ${exactRepo.stars}`,
            `  ${desc}`,
            `  Repo: ${exactRepo.url}`,
          ];
          if (exactRepo.homepage) {
            lines.push(`  Live: ${exactRepo.homepage}`);
          }
          return {
            response: lines.join('\n'),
            action: null,
          };
        }
      }

      const matching = filterAndSortProjects(repos, {
        language: arg || 'all',
        featuredNames: FEATURED_REPOS,
        excludeNames: HIDDEN_REPOS,
        excludeForks: true,
      });

      if (arg && matching.length === 0) {
        return {
          response: isEn
            ? `No repositories found for "${arg}".`
            : `No se encontraron repositorios para "${arg}".`,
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
      const channels = [`GitHub: ${PROFILE.githubUrl}`];
      if (SOCIAL_LINKS.linkedin) {
        channels.push(`LinkedIn: ${SOCIAL_LINKS.linkedin.url}`);
      }
      if (SOCIAL_LINKS.email) {
        channels.push(`Email: ${SOCIAL_LINKS.email.handle}`);
      }
      channels.push(`X (Twitter): ${SOCIAL_LINKS.x.url}`);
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
