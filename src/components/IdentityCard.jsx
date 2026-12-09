import { useState } from 'react';
import { ArrowUpRight, Mail } from 'lucide-react';
import { PROFILE, SOCIAL_LINKS } from '../config';
import { GitHubIcon, LinkedInIcon } from './BrandIcons';

/**
 * IdentityCard — Tarjeta principal de perfil, bio y datos clave.
 */
export function IdentityCard({
  projectCount,
  bio,
  locale,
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
      className="surface-card rounded-xl p-6 h-full flex flex-col justify-between gap-6"
    >
      <div>
        <div className="flex items-center gap-4">
          {avatarError ? (
            <div
              className="w-16 h-16 rounded-xl ring-1 ring-white/10 shrink-0 bg-zinc-900 flex items-center justify-center font-mono text-lg font-semibold"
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
              className="w-16 h-16 rounded-xl object-cover ring-1 ring-white/10 shrink-0 bg-zinc-900"
            />
          )}
          <div className="min-w-0">
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-100">
              {PROFILE.name}
            </h1>
            <p className="font-mono text-xs mt-1" style={{ color: accentColor }}>
              @{PROFILE.username}
            </p>
            <p className="font-mono text-xs text-zinc-400 mt-0.5">
              {PROFILE.role[locale]}
            </p>
          </div>
        </div>

        <p className="mt-5 text-sm leading-relaxed text-zinc-300">
          {bio || PROFILE.bio[locale]}
        </p>
      </div>

      <div className="space-y-5">
        <dl className="grid grid-cols-2 gap-x-4 gap-y-3 pt-4 border-t border-white/[0.06]">
          {metadata.map((item) => (
            <div key={item.label} className="min-w-0">
              <dt className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                {item.label}
              </dt>
              <dd className="text-sm font-medium text-zinc-200 mt-0.5 leading-snug">
                {item.value}
              </dd>
            </div>
          ))}
        </dl>

        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href={SOCIAL_LINKS.github.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium bg-zinc-100 text-zinc-950 hover:bg-white transition-colors"
          >
            <GitHubIcon className="w-3.5 h-3.5" />
            <span>{t.hero.actions.github}</span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </a>

          {SOCIAL_LINKS.linkedin && (
            <a
              href={SOCIAL_LINKS.linkedin.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium border border-white/10 text-zinc-200 hover:bg-white/[0.05] transition-colors"
            >
              <LinkedInIcon className="w-3.5 h-3.5" />
              <span>{t.hero.actions.linkedin}</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-zinc-400" aria-hidden="true" />
            </a>
          )}

          <a
            href="#contact"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium border border-white/10 text-zinc-200 hover:bg-white/[0.05] transition-colors"
          >
            <Mail className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.hero.actions.contact}</span>
          </a>
        </div>
      </div>
    </section>
  );
}
