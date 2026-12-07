import { useMemo } from 'react';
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
    30
  );

  const visibleProjectCount = useMemo(
    () =>
      filterAndSortProjects(projects, {
        featuredNames: FEATURED_REPOS,
        excludeNames: HIDDEN_REPOS,
      }).length,
    [projects]
  );

  const { history, command, setCommand, handleKeyDown, executeCommand } =
    useTerminal({
      age,
      projectCount: visibleProjectCount,
      locale,
      themeId,
      repos: projects,
      onThemeChange: setThemeId,
      onLocaleChange: setLocale,
    });

  return (
    <div
      id="top"
      className="min-h-screen bg-[var(--bg)] text-[var(--text)] flex flex-col"
    >
      <Header
        locale={locale}
        onToggleLocale={toggleLocale}
        themeId={themeId}
        themes={themes}
        onSelectTheme={setThemeId}
        accentColor={theme.hex}
        t={t}
      />

      <main className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-8 md:py-12 space-y-12 md:space-y-16 flex-1">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-5">
            <IdentityCard
              age={age}
              projectCount={visibleProjectCount}
              locale={locale}
              t={t}
              accentColor={theme.hex}
            />
          </div>

          <div className="lg:col-span-7">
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

        <SkillsSection t={t} accentColor={theme.hex} />

        <ProjectList
          projects={projects}
          loading={loading}
          error={error}
          onRetry={refetch}
          t={t}
          accentColor={theme.hex}
        />

        <ContributionGraph t={t} accentColor={theme.hex} />

        <ContactSection t={t} accentColor={theme.hex} />
      </main>

      <Footer t={t} />
    </div>
  );
};

export default App;
