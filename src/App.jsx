import { useCallback, useMemo, useState } from 'react';
import {
  PROFILE,
  GITHUB_USERNAME,
  HIDDEN_REPOS,
} from './config';
import { useAge } from './hooks/useAge';
import { useGitHubRepos } from './hooks/useGitHubRepos';
import { usePinnedRepos } from './hooks/usePinnedRepos';
import { useTerminal } from './hooks/useTerminal';
import { useLocale } from './hooks/useLocale';
import { useTheme } from './hooks/useTheme';
import { filterAndSortProjects } from './utils/projects';
import { Header } from './components/Header';
import { IdentityCard } from './components/IdentityCard';
import { TerminalWindow } from './components/TerminalWindow';
import { SpecialtiesSection } from './components/SpecialtiesSection';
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
  const { pinned: featuredRepos, refetch: refetchPinned } = usePinnedRepos();
  const [pulseSignal, setPulseSignal] = useState(0);
  const [terminalOpen, setTerminalOpen] = useState(false);

  const curatedBio = PROFILE.bio[locale];

  const handleRefresh = useCallback(() => {
    refetch();
    refetchPinned();
  }, [refetch, refetchPinned]);

  const triggerPulse = useCallback(() => {
    setPulseSignal((prev) => prev + 1);
  }, []);

  const handleToggleLocale = useCallback(() => {
    toggleLocale();
    triggerPulse();
  }, [toggleLocale, triggerPulse]);

  const openTerminal = useCallback(() => {
    setTerminalOpen(true);
  }, []);

  const closeTerminal = useCallback(() => {
    setTerminalOpen(false);
  }, []);

  const visibleProjectCount = useMemo(
    () =>
      filterAndSortProjects(projects, {
        featuredNames: featuredRepos,
        excludeNames: HIDDEN_REPOS,
        excludeForks: true,
      }).length,
    [projects, featuredRepos]
  );

  const { history, command, setCommand, handleKeyDown, executeCommand } =
    useTerminal({
      age,
      projectCount: visibleProjectCount,
      bio: curatedBio,
      locale,
      themeId,
      repos: projects,
      featuredNames: featuredRepos,
      onThemeChange: setThemeId,
      onLocaleChange: setLocale,
      onEasterPulse: triggerPulse,
    });

  return (
    <div
      id="top"
      className="min-h-screen bg-[var(--bg)] text-[var(--text)] flex flex-col relative"
    >
      {/* Profundidad ambiental sutil (GPU-only, reactiva al acento activo) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden z-0"
      >
        <div
          className="absolute inset-0 opacity-45"
          style={{
            backgroundImage:
              'radial-gradient(rgba(255, 255, 255, 0.06) 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        />
        <div
          className="ambient-orb-a absolute -top-24 left-[6%] w-[780px] h-[540px]"
          style={{
            background:
              'radial-gradient(ellipse at center, rgb(var(--accent-rgb) / 0.22) 0%, rgb(var(--accent-rgb) / 0.07) 40%, transparent 68%)',
          }}
        />
        <div
          className="ambient-orb-b absolute top-[24%] -right-24 w-[700px] h-[540px]"
          style={{
            background:
              'radial-gradient(ellipse at center, rgb(var(--accent-rgb) / 0.17) 0%, rgb(var(--accent-rgb) / 0.05) 42%, transparent 70%)',
          }}
        />
        <div
          className="ambient-orb-c absolute -bottom-32 left-[14%] w-[680px] h-[480px]"
          style={{
            background:
              'radial-gradient(ellipse at center, rgb(var(--accent-rgb) / 0.14) 0%, transparent 68%)',
          }}
        />
      </div>

      <Header
        locale={locale}
        onToggleLocale={handleToggleLocale}
        themeId={themeId}
        themes={themes}
        onSelectTheme={setThemeId}
        onOpenTerminal={openTerminal}
        onBrandClick={triggerPulse}
        accentColor={theme.hex}
        pulseSignal={pulseSignal}
        t={t}
      />

      <main className="relative z-10 w-full max-w-5xl mx-auto px-4 sm:px-6 py-8 md:py-12 space-y-12 md:space-y-16 flex-1">
        <div className="animate-fade-up">
          <IdentityCard
            projectCount={visibleProjectCount}
            bio={curatedBio}
            locale={locale}
            onOpenTerminal={openTerminal}
            scrambleSignal={pulseSignal}
            t={t}
            accentColor={theme.hex}
          />
        </div>

        <div className="animate-fade-up" style={{ animationDelay: '40ms' }}>
          <SpecialtiesSection
            t={t}
            accentColor={theme.hex}
            scrambleSignal={pulseSignal}
          />
        </div>

        <div className="animate-fade-up" style={{ animationDelay: '100ms' }}>
          <ProjectList
            projects={projects}
            featuredNames={featuredRepos}
            loading={loading}
            error={error}
            onRetry={handleRefresh}
            locale={locale}
            scrambleSignal={pulseSignal}
            t={t}
            accentColor={theme.hex}
          />
        </div>

        <div className="animate-fade-up" style={{ animationDelay: '180ms' }}>
          <ContributionGraph
            t={t}
            accentColor={theme.hex}
            scrambleSignal={pulseSignal}
          />
        </div>

        <div className="animate-fade-up" style={{ animationDelay: '220ms' }}>
          <ContactSection
            t={t}
            accentColor={theme.hex}
            scrambleSignal={pulseSignal}
          />
        </div>
      </main>

      <Footer t={t} />

      <TerminalWindow
        isOpen={terminalOpen}
        onClose={closeTerminal}
        history={history}
        command={command}
        onCommandChange={setCommand}
        onKeyDown={handleKeyDown}
        onQuickCommand={executeCommand}
        accentColor={theme.hex}
        t={t}
      />
    </div>
  );
};

export default App;
