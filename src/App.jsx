import { useCallback, useMemo, useState } from 'react';
import {
  PROFILE,
  GITHUB_USERNAME,
  FEATURED_REPOS,
  HIDDEN_REPOS,
} from './config';
import { useAge } from './hooks/useAge';
import { useGitHubRepos } from './hooks/useGitHubRepos';
import { useTerminal } from './hooks/useTerminal';
import { useLocale } from './hooks/useLocale';
import { useTheme } from './hooks/useTheme';
import { filterAndSortProjects } from './utils/projects';
import { Header } from './components/Header';
import { IdentityCard } from './components/IdentityCard';
import { TerminalWindow } from './components/TerminalWindow';
import { SpecialtiesSection } from './components/SpecialtiesSection';
import { SkillsSection } from './components/SkillsSection';
import { ProjectList } from './components/ProjectList';
import { ContributionGraph } from './components/ContributionGraph';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';

/**
 * App — Orquestador principal de estado, tema, idioma y secciones.
 */
const App = () => {
  const { locale, setLocale, toggleLocale, t } = useLocale();
  const { themeId, theme, themes, setThemeId } = useTheme();
  const age = useAge(PROFILE.birthDate);
  const { repos: projects, loading, error, refetch } = useGitHubRepos(
    GITHUB_USERNAME,
    100
  );
  const [pulseSignal, setPulseSignal] = useState(0);

  const curatedBio = PROFILE.bio[locale];

  const triggerPulse = useCallback(() => {
    setPulseSignal((prev) => prev + 1);
  }, []);

  const visibleProjectCount = useMemo(
    () =>
      filterAndSortProjects(projects, {
        featuredNames: FEATURED_REPOS,
        excludeNames: HIDDEN_REPOS,
        excludeForks: true,
      }).length,
    [projects]
  );

  const { history, command, setCommand, handleKeyDown, executeCommand } =
    useTerminal({
      age,
      projectCount: visibleProjectCount,
      bio: curatedBio,
      locale,
      themeId,
      repos: projects,
      onThemeChange: setThemeId,
      onLocaleChange: setLocale,
      onEasterPulse: triggerPulse,
    });

  return (
    <div
      id="top"
      className="min-h-screen bg-[var(--bg)] text-[var(--text)] flex flex-col relative"
    >
      {/* Luz ambiental sutil reactiva al tema activo */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-[420px] z-0"
        style={{
          background:
            'radial-gradient(ellipse 70% 50% at 50% 0%, rgb(var(--accent-rgb) / 0.08), transparent 70%)',
        }}
      />

      <Header
        locale={locale}
        onToggleLocale={toggleLocale}
        themeId={themeId}
        themes={themes}
        onSelectTheme={setThemeId}
        accentColor={theme.hex}
        pulseSignal={pulseSignal}
        t={t}
      />

      <main className="relative z-10 w-full max-w-5xl mx-auto px-4 sm:px-6 py-8 md:py-12 space-y-12 md:space-y-16 flex-1">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch animate-fade-up">
          <div className="lg:col-span-5 flex flex-col min-h-0">
            <IdentityCard
              projectCount={visibleProjectCount}
              bio={curatedBio}
              locale={locale}
              t={t}
              accentColor={theme.hex}
            />
          </div>

          <div className="lg:col-span-7 lg:relative">
            <div className="lg:absolute lg:inset-0">
              <TerminalWindow
                history={history}
                command={command}
                onCommandChange={setCommand}
                onKeyDown={handleKeyDown}
                onQuickCommand={executeCommand}
                accentColor={theme.hex}
                t={t}
              />
            </div>
          </div>
        </div>

        <div className="animate-fade-up" style={{ animationDelay: '40ms' }}>
          <SpecialtiesSection t={t} accentColor={theme.hex} />
        </div>

        <div className="animate-fade-up" style={{ animationDelay: '80ms' }}>
          <SkillsSection t={t} accentColor={theme.hex} />
        </div>

        <div className="animate-fade-up" style={{ animationDelay: '120ms' }}>
          <ProjectList
            projects={projects}
            loading={loading}
            error={error}
            onRetry={refetch}
            locale={locale}
            t={t}
            accentColor={theme.hex}
          />
        </div>

        <div className="animate-fade-up" style={{ animationDelay: '180ms' }}>
          <ContributionGraph t={t} accentColor={theme.hex} />
        </div>

        <div className="animate-fade-up" style={{ animationDelay: '220ms' }}>
          <ContactSection t={t} accentColor={theme.hex} />
        </div>
      </main>

      <Footer t={t} />
    </div>
  );
};

export default App;
