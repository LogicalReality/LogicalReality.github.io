import { PROFILE } from '../config';

/**
 * Footer — Pie de página minimalista.
 */
export function Footer({ t }) {
  const year = new Date().getFullYear();

  return (
    <footer className="w-full border-t border-white/[0.06] mt-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 font-mono text-xs text-zinc-500">
        <p>
          © {year} {PROFILE.name} (@{PROFILE.username})
        </p>

        <div className="flex items-center gap-4">
          <a
            href={`${PROFILE.githubUrl}/LogicalReality.github.io`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-zinc-400 hover:text-zinc-100 transition-colors"
          >
            {t.footer.sourceCode}
          </a>
          <span className="text-zinc-700" aria-hidden="true">
            ·
          </span>
          <a
            href="#top"
            className="text-zinc-400 hover:text-zinc-100 transition-colors"
          >
            {t.footer.backToTop} ↑
          </a>
        </div>
      </div>
    </footer>
  );
}
