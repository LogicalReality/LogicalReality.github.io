import { memo } from 'react';
import { SKILLS } from '../config';

/**
 * SkillsSection — Sección de stack tecnológico y herramientas en 4 categorías.
 */
export const SkillsSection = memo(function SkillsSection({ t, accentColor }) {
  return (
    <section id="skills" className="space-y-5">
      <div>
        <p
          className="font-mono text-xs tracking-widest uppercase"
          style={{ color: accentColor }}
        >
          {t.skills.eyebrow}
        </p>
        <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-100 mt-1">
          {t.skills.title}
        </h2>
        <p className="text-sm text-zinc-400 mt-1">{t.skills.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {SKILLS.map((group) => (
          <div
            key={group.id}
            className="surface-card surface-card-interactive rounded-xl p-5 flex flex-col gap-3.5"
          >
            <h3 className="font-mono text-xs uppercase tracking-wider text-zinc-400 border-b border-white/[0.06] pb-2.5">
              {t.skills.categories[group.id]}
            </h3>

            <ul className="flex flex-wrap gap-2">
              {group.items.map((item) => (
                <li
                  key={item}
                  className="font-mono text-xs px-2.5 py-1 rounded-md bg-white/[0.03] border border-white/[0.06] text-zinc-200"
                >
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
});
