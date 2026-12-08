/**
 * config.js — Configuración centralizada de la aplicación.
 *
 * Un solo lugar para perfil, enlaces, skills, repos destacados y temas.
 */

export const PROFILE = {
  name: 'Carlos',
  username: 'LogicalReality',
  birthDate: '1996-01-26',
  location: 'Barcelona, Venezuela',
  shortLocation: 'Barcelona, Venezuela',
  tagline: 'Code & PC Lover',
  role: {
    es: 'Desarrollador & Entusiasta de PC',
    en: 'Developer & PC Enthusiast',
  },
  bio: {
    es: 'Un curioso tratando de entender la forma lógica de pensar de las computadoras. Construyo herramientas de automatización en Python, bots serverless e interfaces limpias para la web.',
    en: "A normie trying to understand computer's logical way of thinking. Building Python automation tools, serverless bots, and clean web interfaces.",
  },
  focus: {
    es: 'Python · Automatización · Web',
    en: 'Python · Automation · Web',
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

export const SKILLS = [
  {
    id: 'languages',
    items: ['Python', 'JavaScript (ES6+)', 'HTML5', 'CSS3', 'Bash / CLI'],
  },
  {
    id: 'frontend',
    items: ['React 19', 'Vite', 'Tailwind CSS', 'Responsive UI'],
  },
  {
    id: 'automation',
    items: [
      'Cloudflare Workers',
      'Cloudflare Pages',
      'Telegram & Discord Bots',
      'REST APIs',
      'Document & Media Pipelines',
    ],
  },
  {
    id: 'tooling',
    items: ['Git & GitHub', 'GitHub Actions', 'pnpm', 'Vitest', 'ESLint', 'Linux'],
  },
];

export const FEATURED_REPOS = [
  'md2kindle',
  'Telegram-Bot-News',
  'PESync',
  'RTF-to-DOCX',
];

export const HIDDEN_REPOS = ['LogicalReality'];

export const THEMES = {
  emerald: { id: 'emerald', name: 'Emerald', hex: '#00FF91', rgb: '0 255 145' },
  cyan: { id: 'cyan', name: 'Cyan', hex: '#22D3EE', rgb: '34 211 238' },
  amber: { id: 'amber', name: 'Amber', hex: '#FBBF24', rgb: '251 191 36' },
  ice: { id: 'ice', name: 'Ice', hex: '#E4E4E7', rgb: '228 228 231' },
};

export const DEFAULT_THEME_ID = 'emerald';

export const GITHUB_USERNAME = PROFILE.username;
export const ACCENT_COLOR = THEMES[DEFAULT_THEME_ID].hex;
