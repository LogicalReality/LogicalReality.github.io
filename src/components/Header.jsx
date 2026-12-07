import { PROFILE, SOCIAL_LINKS } from '../config';
import { GitHubIcon, LinkedInIcon, XIcon } from './BrandIcons';

/**
 * Header — Barra superior sticky minimalista con navegación, idioma y acento.
 */
export function Header({
  locale,
  onToggleLocale,
  themeId,
  themes,
  onSelectTheme,
  accentColor,
  t,
}) {
  const navItems = [
    { href: '#terminal', label: t.nav.terminal },
    { href: '#skills', label: t.nav.skills },
    { href: '#projects', label: t.nav.projects },
    { href: '#activity', label: t.nav.activity },
    { href: '#contact', label: t.nav.contact },
  ];

  return (
    <header className="sticky top-0 z-30 w-full border-b border-white/[0.06] bg-[#09090b]/85 backdrop-blur-md">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
        <a
          href="#top"
          className="font-mono text-sm font-medium tracking-tight text-zinc-100 hover:text-white flex items-center gap-2 shrink-0"
        >
          <span style={{ color: accentColor }} aria-hidden="true">
            &gt;_
          </span>
          <span>{PROFILE.username.toLowerCase()}</span>
        </a>

        <nav
          className="hidden md:flex items-center gap-6 text-sm text-zinc-400"
          aria-label="Navegación principal"
        >
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="hover:text-zinc-100 transition-colors"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <button
            id="lang-toggle"
            type="button"
            onClick={onToggleLocale}
            aria-label={t.controls.languageSwitch}
            className="font-mono text-[11px] px-2.5 py-1 rounded-md border border-white/10 bg-white/[0.03] hover:bg-white/[0.07] text-zinc-400 transition-colors cursor-pointer"
          >
            <span className={locale === 'es' ? 'text-zinc-100 font-semibold' : ''}>
              ES
            </span>
            <span className="mx-1 text-zinc-600">/</span>
            <span className={locale === 'en' ? 'text-zinc-100 font-semibold' : ''}>
              EN
            </span>
          </button>

          <div
            id="theme-switcher"
            role="group"
            aria-label={t.controls.themeSwitch}
            className="flex items-center gap-1.5 px-2 py-1 rounded-md border border-white/10 bg-white/[0.03]"
          >
            {themes.map((item) => {
              const isActive = item.id === themeId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTheme(item.id)}
                  aria-pressed={isActive}
                  aria-label={t.controls.themeOption.replace('{name}', item.name)}
                  title={item.name}
                  className={`w-3 h-3 rounded-full transition-transform cursor-pointer ${
                    isActive
                      ? 'scale-110 ring-2 ring-white/80 ring-offset-2 ring-offset-[#09090b]'
                      : 'opacity-70 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: item.hex }}
                />
              );
            })}
          </div>

          <span
            className="hidden sm:block h-4 w-px bg-white/10"
            aria-hidden="true"
          />

          <div className="hidden sm:flex items-center gap-3 text-zinc-400">
            <a
              href={SOCIAL_LINKS.github.url}
              target="_blank"
              rel="noopener noreferrer"
              title={SOCIAL_LINKS.github.label}
              aria-label={`GitHub: ${PROFILE.username}`}
              className="hover:text-zinc-100 transition-colors"
            >
              <GitHubIcon className="w-4 h-4" />
            </a>
            <a
              href={SOCIAL_LINKS.x.url}
              target="_blank"
              rel="noopener noreferrer"
              title={SOCIAL_LINKS.x.label}
              aria-label={`X: ${SOCIAL_LINKS.x.handle}`}
              className="hover:text-zinc-100 transition-colors"
            >
              <XIcon className="w-4 h-4" />
            </a>
            {SOCIAL_LINKS.linkedin && (
              <a
                href={SOCIAL_LINKS.linkedin.url}
                target="_blank"
                rel="noopener noreferrer"
                title={SOCIAL_LINKS.linkedin.label}
                aria-label={`LinkedIn: ${PROFILE.name}`}
                className="hover:text-zinc-100 transition-colors"
              >
                <LinkedInIcon className="w-4 h-4" />
              </a>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
