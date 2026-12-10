import { memo } from 'react';
import { Bot, TerminalSquare, Workflow } from 'lucide-react';
import { SPECIALTIES } from '../config';
import { ScrambleText } from './ScrambleText';

const ICON_MAP = {
  pipelines: TerminalSquare,
  bots: Bot,
  integrations: Workflow,
};

/**
 * SpecialtiesSection — Áreas principales de especialización técnica en backend y automatización.
 */
export const SpecialtiesSection = memo(function SpecialtiesSection({
  t,
  accentColor,
  scrambleSignal = 0,
}) {
  return (
    <section id="specialties" className="space-y-5">
      <div>
        <p
          className="font-mono text-xs tracking-widest uppercase"
          style={{ color: accentColor }}
        >
          <ScrambleText text={t.specialties.eyebrow} signal={scrambleSignal} />
        </p>
        <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-100 mt-1">
          <ScrambleText text={t.specialties.title} signal={scrambleSignal} />
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {SPECIALTIES.map((item) => {
          const Icon = ICON_MAP[item.id] ?? TerminalSquare;
          const copy = t.specialties.items[item.id];

          return (
            <article
              key={item.id}
              className="surface-card surface-card-interactive rounded-xl p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-center gap-2.5">
                  <span
                    className="w-8 h-8 rounded-lg bg-white/[0.04] border border-white/[0.08] flex items-center justify-center shrink-0"
                    style={{ color: accentColor }}
                    aria-hidden="true"
                  >
                    <Icon className="w-4 h-4" />
                  </span>
                  <h3 className="text-sm font-semibold text-zinc-100 leading-snug">
                    <ScrambleText text={copy.title} signal={scrambleSignal} />
                  </h3>
                </div>

                <p className="text-sm text-zinc-400 leading-relaxed">
                  <ScrambleText text={copy.description} signal={scrambleSignal} />
                </p>
              </div>

              <ul className="flex flex-wrap gap-1.5 pt-3 border-t border-white/[0.06]">
                {item.tags.map((tag) => (
                  <li
                    key={tag}
                    className="font-mono text-[11px] px-2 py-0.5 rounded bg-white/[0.03] border border-white/[0.06] text-zinc-300"
                  >
                    {tag}
                  </li>
                ))}
              </ul>
            </article>
          );
        })}
      </div>
    </section>
  );
});
