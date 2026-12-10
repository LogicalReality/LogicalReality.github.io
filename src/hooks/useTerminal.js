import { useState, useCallback, useRef } from 'react';
import { PROFILE, SOCIAL_LINKS } from '../config';
import { autocompleteCommand, processCommand } from '../utils/processCommand';

const INITIAL_HISTORY = [
  { id: 1, type: 'system', i18nKey: 'bootInit' },
  { id: 2, type: 'system', i18nKey: 'bootGateway' },
  { id: 3, type: 'hint', i18nKey: 'bootHint' },
];

/**
 * Custom Hook para la terminal interactiva con historial ↑/↓, Tab autocomplete y Ctrl+L.
 */
export function useTerminal({
  age = 0,
  projectCount = 0,
  bio = '',
  locale = 'es',
  themeId = 'emerald',
  repos = [],
  featuredNames,
  onThemeChange,
  onLocaleChange,
  onEasterPulse,
} = {}) {
  const [command, setCommand] = useState('');
  const [history, setHistory] = useState(INITIAL_HISTORY);

  const nextIdRef = useRef(INITIAL_HISTORY.length + 1);
  const executedCommandsRef = useRef([]);
  const cursorRef = useRef(-1);
  const draftRef = useRef('');

  const executeCommand = useCallback(
    (rawCmd) => {
      const trimmed = String(rawCmd ?? '').trim();
      const result = processCommand(trimmed, {
        age,
        projectCount,
        bio,
        lang: locale,
        themeId,
        repos,
        featuredNames,
      });

      if (result.action === 'noop') {
        setCommand('');
        return;
      }

      const historyList = executedCommandsRef.current;
      if (historyList[historyList.length - 1] !== trimmed) {
        historyList.push(trimmed);
      }
      cursorRef.current = -1;
      draftRef.current = '';

      if (result.action === 'clear') {
        setHistory([]);
        setCommand('');
        return;
      }

      if (result.action === 'openGitHub') {
        window.open(PROFILE.githubUrl, '_blank', 'noopener,noreferrer');
      } else if (result.action === 'openLinkedIn' && SOCIAL_LINKS.linkedin?.url) {
        window.open(SOCIAL_LINKS.linkedin.url, '_blank', 'noopener,noreferrer');
      } else if (result.action === 'setTheme' && result.payload) {
        onThemeChange?.(result.payload);
      } else if (result.action === 'setLang' && result.payload) {
        onLocaleChange?.(result.payload);
      } else if (result.action === 'easterPulse') {
        onEasterPulse?.();
      }

      const userId = nextIdRef.current++;
      const systemId = nextIdRef.current++;

      let responseType = 'system';
      if (result.isError) responseType = 'error';
      else if (result.isEaster) responseType = 'easter';

      setHistory((prev) => [
        ...prev,
        { id: userId, type: 'user', content: `$ ${trimmed}` },
        {
          id: systemId,
          type: responseType,
          content: result.response,
        },
      ]);

      setCommand('');
    },
    [
      age,
      projectCount,
      bio,
      locale,
      themeId,
      repos,
      featuredNames,
      onThemeChange,
      onLocaleChange,
      onEasterPulse,
    ]
  );

  const handleCommandChange = useCallback((value) => {
    setCommand(value);
    cursorRef.current = -1;
  }, []);

  const handleKeyDown = useCallback(
    (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'l') {
        e.preventDefault();
        setHistory([]);
        return;
      }

      if (e.key === 'Tab') {
        e.preventDefault();
        const { completed, suggestions } = autocompleteCommand(command);
        if (suggestions.length === 1) {
          setCommand(completed);
          return;
        }
        if (suggestions.length > 1) {
          if (completed !== command) {
            setCommand(completed);
          } else {
            const hintId = nextIdRef.current++;
            setHistory((prev) => [
              ...prev,
              {
                id: hintId,
                type: 'hint',
                content: suggestions.join('   '),
              },
            ]);
          }
        }
        return;
      }

      if (e.key === 'ArrowUp') {
        const list = executedCommandsRef.current;
        if (list.length === 0) return;
        e.preventDefault();

        if (cursorRef.current === -1) {
          draftRef.current = command;
          cursorRef.current = list.length - 1;
        } else if (cursorRef.current > 0) {
          cursorRef.current -= 1;
        }

        setCommand(list[cursorRef.current]);
        return;
      }

      if (e.key === 'ArrowDown') {
        const list = executedCommandsRef.current;
        if (cursorRef.current === -1) return;
        e.preventDefault();

        if (cursorRef.current < list.length - 1) {
          cursorRef.current += 1;
          setCommand(list[cursorRef.current]);
        } else {
          cursorRef.current = -1;
          setCommand(draftRef.current);
        }
        return;
      }

      if (e.key === 'Enter') {
        executeCommand(command);
      }
    },
    [command, executeCommand]
  );

  return {
    history,
    command,
    setCommand: handleCommandChange,
    handleKeyDown,
    executeCommand,
  };
}
