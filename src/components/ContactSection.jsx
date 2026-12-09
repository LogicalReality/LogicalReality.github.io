import { memo, useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Check, Copy, FileText, Mail } from 'lucide-react';
import { SOCIAL_LINKS } from '../config';
import { GitHubIcon, LinkedInIcon, XIcon } from './BrandIcons';

/**
 * ContactSection — Sección de contacto ampliada con copy handle/email y canales configurables.
 */
export const ContactSection = memo(function ContactSection({ t, accentColor }) {
  const [copied, setCopied] = useState(false);
  const timeoutRef = useRef(null);

  const copyTarget = SOCIAL_LINKS.email?.handle ?? SOCIAL_LINKS.x.handle;

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard?.writeText(copyTarget);
      setCopied(true);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard no disponible
    }
  };

  const channels = [
    {
      id: 'github',
      label: SOCIAL_LINKS.github.label,
      value: `@${SOCIAL_LINKS.github.handle}`,
      hint: t.contact.channels.github,
      url: SOCIAL_LINKS.github.url,
      icon: <GitHubIcon className="w-4 h-4" />,
    },
  ];

  if (SOCIAL_LINKS.linkedin) {
    channels.push({
      id: 'linkedin',
      label: 'LinkedIn',
      value: SOCIAL_LINKS.linkedin.handle,
      hint: t.contact.channels.linkedin,
      url: SOCIAL_LINKS.linkedin.url,
      icon: <LinkedInIcon className="w-4 h-4" />,
    });
  }

  if (SOCIAL_LINKS.email) {
    channels.push({
      id: 'email',
      label: 'Email',
      value: SOCIAL_LINKS.email.handle,
      hint: t.contact.channels.email,
      url: SOCIAL_LINKS.email.url,
      icon: <Mail className="w-4 h-4" aria-hidden="true" />,
    });
  }

  channels.push({
    id: 'x',
    label: SOCIAL_LINKS.x.label,
    value: SOCIAL_LINKS.x.handle,
    hint: t.contact.channels.x,
    url: SOCIAL_LINKS.x.url,
    icon: <XIcon className="w-4 h-4" />,
  });

  if (SOCIAL_LINKS.cv) {
    channels.push({
      id: 'cv',
      label: 'CV',
      value: SOCIAL_LINKS.cv.handle,
      hint: t.contact.channels.cv,
      url: SOCIAL_LINKS.cv.url,
      icon: <FileText className="w-4 h-4" aria-hidden="true" />,
    });
  }

  return (
    <section id="contact" className="space-y-5">
      <div>
        <p
          className="font-mono text-xs tracking-widest uppercase"
          style={{ color: accentColor }}
        >
          {t.contact.eyebrow}
        </p>
        <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-100 mt-1">
          {t.contact.title}
        </h2>
      </div>

      <div className="surface-card rounded-xl p-6 space-y-6">
        <p className="text-sm text-zinc-300 max-w-2xl leading-relaxed">
          {t.contact.description}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-white/[0.06]">
          {channels.map((channel) => {
            const isEmail = channel.id === 'email';
            const isExternal = !channel.url.startsWith('mailto:');

            if (isEmail) {
              return (
                <div
                  key={channel.id}
                  className="group surface-card-interactive flex items-center justify-between gap-3 p-3.5 rounded-lg border border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.05]"
                >
                  <a
                    href={channel.url}
                    className="flex items-center gap-3 min-w-0 flex-1"
                  >
                    <span className="text-zinc-400 group-hover:text-zinc-100 transition-colors shrink-0">
                      {channel.icon}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-zinc-100 truncate">
                        {channel.label}{' '}
                        <span className="font-mono text-xs text-zinc-400 font-normal">
                          {channel.value}
                        </span>
                      </p>
                      <p className="text-xs text-zinc-500 truncate">
                        {channel.hint}
                      </p>
                    </div>
                  </a>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      id="copy-handle-btn"
                      type="button"
                      onClick={handleCopy}
                      title={
                        copied
                          ? t.contact.copiedHandle
                          : `${t.contact.copyHandle} ${copyTarget}`
                      }
                      aria-label={
                        copied
                          ? t.contact.copiedHandle
                          : `${t.contact.copyHandle} ${copyTarget}`
                      }
                      className="p-1.5 rounded-md border border-white/10 bg-white/[0.04] hover:bg-white/[0.1] text-zinc-400 hover:text-zinc-100 transition-colors cursor-pointer"
                    >
                      {copied ? (
                        <Check
                          className="w-3.5 h-3.5"
                          style={{ color: accentColor }}
                          aria-hidden="true"
                        />
                      ) : (
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                    </button>

                    <a
                      href={channel.url}
                      aria-label={channel.label}
                      className="text-zinc-500 group-hover:text-zinc-200 transition-colors"
                    >
                      <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              );
            }

            return (
              <a
                key={channel.id}
                href={channel.url}
                {...(isExternal
                  ? { target: '_blank', rel: 'noopener noreferrer' }
                  : {})}
                className="group surface-card-interactive flex items-center justify-between gap-3 p-3.5 rounded-lg border border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.05]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="text-zinc-400 group-hover:text-zinc-100 transition-colors shrink-0">
                    {channel.icon}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-zinc-100 truncate">
                      {channel.label}{' '}
                      <span className="font-mono text-xs text-zinc-400 font-normal">
                        {channel.value}
                      </span>
                    </p>
                    <p className="text-xs text-zinc-500 truncate">
                      {channel.hint}
                    </p>
                  </div>
                </div>
                <ArrowUpRight
                  className="w-4 h-4 text-zinc-500 group-hover:text-zinc-200 transition-colors shrink-0"
                  aria-hidden="true"
                />
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
});
