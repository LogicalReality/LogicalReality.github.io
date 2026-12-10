import { useCallback, useEffect, useRef, useState } from 'react';
import { Mail } from 'lucide-react';
import { PROFILE, SOCIAL_LINKS } from '../config';
import { scrambleString } from '../utils/scramble';
import { GitHubIcon, LinkedInIcon } from './BrandIcons';
import { ScrambleText } from './ScrambleText';

const INITIAL_BRAND = PROFILE.username.toLowerCase();
const TARGET_BRAND = PROFILE.name;

/**
 * Header — Barra superior sticky minimalista con marca animada, navegación, idioma y acento.
 */
export function Header({
  locale,
  onToggleLocale,
  themeId,
  themes,
  onSelectTheme,
  onOpenTerminal,
  onBrandClick,
  accentColor,
  pulseSignal = 0,
  t,
}) {
  const reducedMotion =
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

  const [showRealName, setShowRealName] = useState(true);
  const [brandLabel, setBrandLabel] = useState(() =>
    reducedMotion ? TARGET_BRAND : INITIAL_BRAND
  );
  const timerRef = useRef(null);
  const isFirstMountRef = useRef(true);

  const targetBrand = showRealName ? TARGET_BRAND : INITIAL_BRAND;

  const runBrandTransition = useCallback(
    (nextTarget) => {
      if (reducedMotion) {
        setBrandLabel(nextTarget);
        return;
      }

      if (timerRef.current) {
        clearInterval(timerRef.current);
      }

      let step = 0;
      timerRef.current = setInterval(() => {
        step += 1;
        const revealedCount = Math.floor(step / 2);

        if (revealedCount >= nextTarget.length) {
          clearInterval(timerRef.current);
          timerRef.current = null;
          setBrandLabel(nextTarget);
          return;
        }

        setBrandLabel(scrambleString(nextTarget, revealedCount));
      }, 28);
    },
    [reducedMotion]
  );

  useEffect(() => {
    if (reducedMotion) {
      return undefined;
    }

    const startDelay = isFirstMountRef.current ? 320 : 20;
    isFirstMountRef.current = false;

    const startTimeout = setTimeout(() => {
      runBrandTransition(targetBrand);
    }, startDelay);

    return () => {
      clearTimeout(startTimeout);
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [runBrandTransition, targetBrand, pulseSignal, reducedMotion]);

  const handleBrandClick = () => {
    setShowRealName((prev) => !prev);
    onBrandClick?.();
  };

  const navItems = [
    { href: '#specialties', label: t.nav.specialties },
    { href: '#projects', label: t.nav.projects },
    { href: '#activity', label: t.nav.activity },
    { href: '#contact', label: t.nav.contact },
  ];

  return (
    <header className="sticky top-0 z-30 w-full border-b border-white/[0.06] bg-[#09090b]/85 backdrop-blur-md">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
        <a
          href="#top"
          onClick={handleBrandClick}
          className="font-mono text-sm font-medium tracking-tight text-zinc-100 hover:text-white flex items-center gap-1.5 shrink-0"
        >
          <span style={{ color: accentColor }} aria-hidden="true">
            &gt;_
          </span>
          <span>{brandLabel}</span>
          <span
            className="inline-block w-1.5 h-3.5 rounded-[1px] animate-blink"
            style={{ backgroundColor: accentColor }}
            aria-hidden="true"
          />
        </a>

        <nav
          className="hidden md:flex items-center gap-5 text-sm text-zinc-400"
          aria-label="Navegación principal"
        >
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="hover:text-zinc-100 transition-colors whitespace-nowrap"
            >
              <ScrambleText text={item.label} signal={pulseSignal} />
            </a>
          ))}
          {onOpenTerminal && (
            <button
              type="button"
              onClick={onOpenTerminal}
              className="font-mono text-xs px-2.5 py-1 rounded-md border border-white/10 bg-white/[0.03] hover:bg-white/[0.07] text-zinc-300 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              <span style={{ color: accentColor }} aria-hidden="true">
                &gt;_
              </span>{' '}
              <ScrambleText text={t.nav.terminal} signal={pulseSignal} />
            </button>
          )}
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
            {SOCIAL_LINKS.email && (
              <a
                href={SOCIAL_LINKS.email.url}
                title={SOCIAL_LINKS.email.handle}
                aria-label={`Email: ${SOCIAL_LINKS.email.handle}`}
                className="hover:text-zinc-100 transition-colors"
              >
                <Mail className="w-4 h-4" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </div>

      <nav
        className="md:hidden border-t border-white/[0.04] px-4 py-2 flex items-center gap-4 overflow-x-auto terminal-scroll font-mono text-xs text-zinc-400"
        aria-label="Navegación móvil"
      >
        {navItems.map((item) => (
          <a
            key={item.href}
            href={item.href}
            className="hover:text-zinc-100 transition-colors whitespace-nowrap shrink-0"
          >
            {item.label}
          </a>
        ))}
        {onOpenTerminal && (
          <button
            type="button"
            onClick={onOpenTerminal}
            className="hover:text-zinc-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span style={{ color: accentColor }} aria-hidden="true">
              &gt;_
            </span>{' '}
            {t.nav.terminal}
          </button>
        )}
      </nav>
    </header>
  );
}
