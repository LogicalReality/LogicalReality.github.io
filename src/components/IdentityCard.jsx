import { useState } from 'react';
import { ArrowUpRight, Mail, Terminal } from 'lucide-react';
import { PROFILE, SOCIAL_LINKS } from '../config';
import { GitHubIcon, LinkedInIcon } from './BrandIcons';
import { ScrambleText } from './ScrambleText';

/**
 * IdentityCard — Tarjeta principal horizontal de perfil, bio, datos clave y acciones.
 */
export function IdentityCard({
  projectCount,
  bio,
  locale,
  onOpenTerminal,
  scrambleSignal = 0,
  t,
  accentColor,
}) {
  const [avatarError, setAvatarError] = useState(false);

  const metadata = [
    { label: t.hero.labels.location, value: PROFILE.shortLocation },
    { label: t.hero.labels.availability, value: PROFILE.availability[locale] },
    { label: t.hero.labels.focus, value: PROFILE.focus[locale] },
    { label: t.hero.labels.repos, value: String(projectCount) },
  ];

  return (
    <section
      aria-label={PROFILE.name}
      className="surface-card rounded-xl p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6 lg:gap-8"
    >
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-4">
          {avatarError ? (
            <div
              className="w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-xl ring-1 ring-white/10 shrink-0 bg-zinc-900 flex items-center justify-center font-mono text-lg font-semibold"
              style={{ color: accentColor }}
              aria-hidden="true"
            >
              LR
            </div>
          ) : (
            <img
              src={PROFILE.avatarUrl}
              alt={`${PROFILE.name} (@${PROFILE.username})`}
              onError={() => setAvatarError(true)}
              className="w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-xl object-cover ring-1 ring-white/10 shrink-0 bg-zinc-900"
            />
          )}
          <div className="min-w-0">
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-100">
              <ScrambleText text={PROFILE.name} signal={scrambleSignal} />
            </h1>
            <p className="font-mono text-xs mt-1" style={{ color: accentColor }}>
              @<ScrambleText text={PROFILE.username} signal={scrambleSignal} />
            </p>
            <p className="font-mono text-xs text-zinc-400 mt-0.5">
              <ScrambleText text={PROFILE.role[locale]} signal={scrambleSignal} />
            </p>
          </div>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-zinc-300 max-w-2xl">
          <ScrambleText
            text={bio || PROFILE.bio[locale]}
            signal={scrambleSignal}
          />
        </p>
      </div>

      <div className="lg:w-[380px] shrink-0 space-y-5 pt-4 border-t border-white/[0.06] lg:pt-0 lg:border-t-0 lg:border-l lg:pl-7">
        <dl className="grid grid-cols-2 gap-x-5 gap-y-3">
          {metadata.map((item) => (
            <div key={item.label} className="min-w-0">
              <dt className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                <ScrambleText text={item.label} signal={scrambleSignal} />
              </dt>
              <dd className="text-sm font-medium text-zinc-200 mt-0.5 leading-snug">
                {item.value}
              </dd>
            </div>
          ))}
        </dl>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href={SOCIAL_LINKS.github.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-zinc-100 text-zinc-950 hover:bg-white transition-colors"
          >
            <GitHubIcon className="w-3.5 h-3.5" />
            <span>
              <ScrambleText text={t.hero.actions.github} signal={scrambleSignal} />
            </span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </a>

          {SOCIAL_LINKS.linkedin && (
            <a
              href={SOCIAL_LINKS.linkedin.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-white/10 text-zinc-200 hover:bg-white/[0.05] transition-colors"
            >
              <LinkedInIcon className="w-3.5 h-3.5" />
              <span>
                <ScrambleText text={t.hero.actions.linkedin} signal={scrambleSignal} />
              </span>
              <ArrowUpRight className="w-3.5 h-3.5 text-zinc-400" aria-hidden="true" />
            </a>
          )}

          <a
            href="#contact"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-white/10 text-zinc-200 hover:bg-white/[0.05] transition-colors"
          >
            <Mail className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              <ScrambleText text={t.hero.actions.contact} signal={scrambleSignal} />
            </span>
          </a>

          {onOpenTerminal && (
            <button
              id="open-terminal-btn"
              type="button"
              onClick={onOpenTerminal}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg font-mono text-xs border border-white/10 bg-white/[0.03] text-zinc-200 hover:bg-white/[0.07] transition-colors cursor-pointer"
            >
              <Terminal
                className="w-3.5 h-3.5"
                style={{ color: accentColor }}
                aria-hidden="true"
              />
              <span>
                <ScrambleText text={t.hero.actions.terminal} signal={scrambleSignal} />
              </span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
