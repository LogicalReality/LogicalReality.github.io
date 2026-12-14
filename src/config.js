/**
 * config.js — Configuración centralizada de la aplicación.
 *
 * Un solo lugar para perfil, enlaces, skills, repos destacados y temas.
 */

export const PROFILE = {
  name: 'Carlos Chacón',
  username: 'LogicalReality',
  birthDate: '1996-01-26',
  location: 'Barcelona, Venezuela',
  shortLocation: 'Barcelona, Venezuela',
  availability: {
    es: 'Remoto · Freelance',
    en: 'Remote · Freelance',
  },
  tagline: 'Backend & Automation Engineer',
  role: {
    es: 'Backend & Automation Engineer',
    en: 'Backend & Automation Engineer',
  },
  bio: {
    es: 'Diseño herramientas de automatización en Python, bots serverless e integraciones con APIs REST. Enfocado en pipelines confiables, procesamiento de documentos y flujos en la nube.',
    en: 'Designing Python automation tools, serverless bots, and REST API integrations. Focused on reliable pipelines, document processing, and cloud workflows.',
  },
  focus: {
    es: 'Python · Automatización · Serverless',
    en: 'Python · Automation · Serverless',
  },
  avatarUrl: 'https://github.com/LogicalReality.png',
  githubUrl: 'https://github.com/LogicalReality',
  siteUrl: 'https://logicalreality.github.io',
};

export const SOCIAL_LINKS = {
  github: {
    label: 'GitHub',
    handle: 'LogicalReality',
    url: 'https://github.com/LogicalReality',
  },
  x: {
    label: 'X (Twitter)',
    handle: '@carloschacnv',
    url: 'https://x.com/carloschacnv',
  },
  email: {
    label: 'Email',
    handle: 'carlos26ch@gmail.com',
    url: 'mailto:carlos26ch@gmail.com',
  },
  linkedin: {
    label: 'LinkedIn',
    handle: 'in/carlos-chacon-ops',
    url: 'https://www.linkedin.com/in/carlos-chacon-ops/',
  },
  cv: null,
};

export const SPECIALTIES = [
  {
    id: 'pipelines',
    tags: ['Python', 'RTF / DOCX', 'CLI'],
  },
  {
    id: 'bots',
    tags: ['Cloudflare Workers', 'Telegram', 'Discord'],
  },
  {
    id: 'integrations',
    tags: ['REST APIs', 'GitHub Actions', 'Sync'],
  },
];

export const SKILLS = [
  {
    id: 'languages',
    items: ['Python', 'JavaScript', 'Bash'],
  },
  {
    id: 'backend',
    items: ['Cloudflare Workers', 'REST APIs', 'Telegram & Discord Bots'],
  },
  {
    id: 'tooling',
    items: ['Git & GitHub', 'GitHub Actions', 'Linux'],
  },
];

export const FEATURED_REPOS = [
  'LogicalReality.github.io',
  'asistente-fruver',
  'gamepad-sleep',
  'PESync',
  'md2kindle',
  'Telegram-Bot-News',
];

export const PINNED_REPOS_ENDPOINT =
  'https://github-pinned-proxy.carlos26ch.workers.dev';

export const CURATED_PROJECTS = {
  md2kindle: {
    desc: {
      es: 'Pipeline en Python que descarga manga desde la API de MangaDex y lo convierte automáticamente a formatos optimizados para e-readers con KCC.',
      en: 'Python automation pipeline that fetches manga from the MangaDex API and converts it into e-reader-ready formats via KCC.',
    },
    highlight: {
      es: 'Python · MangaDex API · KCC · Dashboard en Pages',
      en: 'Python · MangaDex API · KCC · Pages dashboard',
    },
  },
  'telegram-bot-news': {
    desc: {
      es: 'Bot de noticias serverless desplegado en Cloudflare Workers para recopilar, filtrar y distribuir actualizaciones automáticas en Telegram.',
      en: 'Serverless news bot deployed on Cloudflare Workers to aggregate, filter, and deliver automated updates on Telegram.',
    },
    highlight: {
      es: 'Cloudflare Workers · Serverless · Telegram Bot API',
      en: 'Cloudflare Workers · Serverless · Telegram Bot API',
    },
  },
  pesync: {
    desc: {
      es: 'Utilidad de automatización en Python para respaldar y sincronizar de forma segura partidas y archivos requeridos de emulación.',
      en: 'Python automation utility for safely backing up and synchronizing emulator save states and required runtime files.',
    },
    highlight: {
      es: 'Python · CLI · Automatización de backups',
      en: 'Python · CLI · Automated backups',
    },
  },
  'rtf-to-docx': {
    desc: {
      es: 'Herramienta de procesamiento documental en Python que extrae datos estructurados desde archivos RTF y los inserta en tablas de plantillas DOCX.',
      en: 'Python document processing tool that parses structured data from RTF files and populates DOCX template tables automatically.',
    },
    highlight: {
      es: 'Python · Parsing RTF · Generación DOCX',
      en: 'Python · RTF parsing · DOCX generation',
    },
  },
  discordbotproject: {
    desc: {
      es: 'Bot para Discord en Python que consulta y reporta en tiempo real la cotización actualizada del dólar frente al bolívar.',
      en: 'Python Discord bot that retrieves and reports real-time USD-to-VES exchange rates on demand.',
    },
  },
  'logicalreality.github.io': {
    desc: {
      es: 'Portafolio técnico bilingüe con terminal CLI interactiva, sincronización en vivo con GitHub API y temas de acento configurables.',
      en: 'Bilingual technical portfolio featuring an interactive CLI terminal, live GitHub API sync, and switchable accent themes.',
    },
  },
};

export const FALLBACK_REPOS = [
  {
    id: 1,
    name: 'md2kindle',
    lang: 'Python',
    stars: 1,
    forks: 0,
    desc: CURATED_PROJECTS.md2kindle.desc.es,
    url: 'https://github.com/LogicalReality/md2kindle',
    homepage: 'https://md2kindle-dashboard.pages.dev/',
    topics: ['manga', 'mangadex', 'mangadex-api'],
    updatedAt: '2026-05-25T04:38:07Z',
    isFork: false,
  },
  {
    id: 2,
    name: 'Telegram-Bot-News',
    lang: 'Python',
    stars: 0,
    forks: 0,
    desc: CURATED_PROJECTS['telegram-bot-news'].desc.es,
    url: 'https://github.com/LogicalReality/Telegram-Bot-News',
    homepage: 'https://telegram-bot-news.carlos26ch.workers.dev/',
    topics: ['cloudflare-workers', 'telegram-bot', 'serverless'],
    updatedAt: '2026-05-15T16:11:41Z',
    isFork: false,
  },
  {
    id: 3,
    name: 'PESync',
    lang: 'Python',
    stars: 1,
    forks: 0,
    desc: CURATED_PROJECTS.pesync.desc.es,
    url: 'https://github.com/LogicalReality/PESync',
    homepage: '',
    topics: ['python', 'automation', 'cli'],
    updatedAt: '2026-08-18T03:52:17Z',
    isFork: false,
  },
  {
    id: 4,
    name: 'RTF-to-DOCX',
    lang: 'Python',
    stars: 1,
    forks: 0,
    desc: CURATED_PROJECTS['rtf-to-docx'].desc.es,
    url: 'https://github.com/LogicalReality/RTF-to-DOCX',
    homepage: '',
    topics: ['python', 'docx', 'automation'],
    updatedAt: '2026-03-19T01:55:37Z',
    isFork: false,
  },
  {
    id: 5,
    name: 'DiscordBotProject',
    lang: 'Python',
    stars: 0,
    forks: 0,
    desc: CURATED_PROJECTS.discordbotproject.desc.es,
    url: 'https://github.com/LogicalReality/DiscordBotProject',
    homepage: '',
    topics: ['bot', 'discord', 'discord-bot'],
    updatedAt: '2022-06-15T05:07:16Z',
    isFork: false,
  },
  {
    id: 6,
    name: 'LogicalReality.github.io',
    lang: 'JavaScript',
    stars: 0,
    forks: 0,
    desc: CURATED_PROJECTS['logicalreality.github.io'].desc.es,
    url: 'https://github.com/LogicalReality/LogicalReality.github.io',
    homepage: 'https://logicalreality.github.io',
    topics: ['portfolio', 'cli'],
    updatedAt: '2026-12-10T01:07:12Z',
    isFork: false,
  },
  {
    id: 7,
    name: 'asistente-fruver',
    lang: 'JavaScript',
    stars: 0,
    forks: 0,
    desc: 'Sin descripción disponible.',
    url: 'https://github.com/LogicalReality/asistente-fruver',
    homepage: '',
    topics: [],
    updatedAt: '2026-12-06T18:11:33Z',
    isFork: false,
  },
  {
    id: 8,
    name: 'gamepad-sleep',
    lang: 'Python',
    stars: 0,
    forks: 0,
    desc: 'Sin descripción disponible.',
    url: 'https://github.com/LogicalReality/gamepad-sleep',
    homepage: '',
    topics: [],
    updatedAt: '2026-11-25T03:02:08Z',
    isFork: false,
  },
];

export const HIDDEN_REPOS = ['LogicalReality'];

export const THEMES = {
  emerald: { id: 'emerald', name: 'Emerald', hex: '#34D399', rgb: '52 211 153' },
  cyan: { id: 'cyan', name: 'Cyan', hex: '#38BDF8', rgb: '56 189 248' },
  indigo: { id: 'indigo', name: 'Indigo', hex: '#818CF8', rgb: '129 140 248' },
};

export const DEFAULT_THEME_ID = 'emerald';

export const GITHUB_USERNAME = PROFILE.username;
export const ACCENT_COLOR = THEMES[DEFAULT_THEME_ID].hex;
