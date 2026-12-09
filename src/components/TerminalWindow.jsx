import { useCallback, useEffect, useRef, useState } from 'react';

const URL_REGEX = /(https?:\/\/[^\s)]+)/g;

function renderTextWithLinks(text) {
  if (typeof text !== 'string' || !text.includes('http')) {
    return text;
  }

  return text.split(URL_REGEX).map((part, idx) => {
    if (part.startsWith('http://') || part.startsWith('https://')) {
      return (
        <a
          key={`${part}-${idx}`}
          href={part}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="underline decoration-white/25 hover:text-white hover:decoration-current transition-colors"
        >
          {part}
        </a>
      );
    }
    return part;
  });
}

/**
 * TerminalWindow — Ventana CLI interactiva con cursor de bloque estilo terminal.
 */
export function TerminalWindow({
  history,
  command,
  onCommandChange,
  onKeyDown,
  onQuickCommand,
  accentColor,
  t,
}) {
  const scrollContainerRef = useRef(null);
  const inputRef = useRef(null);
  const [caretIndex, setCaretIndex] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop =
        scrollContainerRef.current.scrollHeight;
    }
  }, [history]);

  const syncCaret = useCallback(() => {
    const input = inputRef.current;
    if (!input) return;
    setCaretIndex(input.selectionStart ?? input.value.length);
    setScrollLeft(input.scrollLeft ?? 0);
  }, []);

  useEffect(() => {
    const frame = requestAnimationFrame(syncCaret);
    return () => cancelAnimationFrame(frame);
  }, [command, syncCaret]);

  const handleContainerClick = () => {
    const selection = window.getSelection()?.toString();
    if (!selection && inputRef.current) {
      inputRef.current.focus();
    }
  };

  const safeCaret = Math.min(caretIndex, command.length);
  const textBeforeCaret = command.slice(0, safeCaret);

  return (
    <section
      id="terminal"
      className="surface-card rounded-xl overflow-hidden h-full min-h-0 flex flex-col transition-colors focus-within:border-[rgb(var(--accent-rgb)/0.35)]"
      aria-label={t.terminal.sectionLabel}
    >
      <div className="bg-zinc-900/70 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] shrink-0">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-zinc-700" aria-hidden="true" />
          <span className="w-2.5 h-2.5 rounded-full bg-zinc-700" aria-hidden="true" />
          <span className="w-2.5 h-2.5 rounded-full bg-zinc-700" aria-hidden="true" />
          <span
            className="w-1.5 h-1.5 rounded-full ml-1.5 animate-pulse"
            style={{ backgroundColor: accentColor }}
            aria-hidden="true"
          />
          <span className="font-mono text-xs text-zinc-400">
            {t.terminal.title}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {t.terminal.quickCommands.map((cmd) => (
            <button
              key={cmd}
              type="button"
              onClick={() => onQuickCommand(cmd)}
              className="font-mono text-[11px] px-2 py-0.5 rounded bg-white/[0.04] hover:bg-white/[0.1] text-zinc-400 hover:text-zinc-100 border border-white/[0.06] transition-colors cursor-pointer"
            >
              {cmd}
            </button>
          ))}
        </div>
      </div>

      <div
        ref={scrollContainerRef}
        onClick={handleContainerClick}
        className="h-72 md:h-80 lg:h-0 lg:min-h-0 lg:flex-1 overflow-y-auto p-4 font-mono text-xs sm:text-[13px] leading-relaxed terminal-scroll cursor-text"
      >
        {history.map((log) => {
          const text = log.i18nKey ? t.terminal[log.i18nKey] : log.content;

          let toneClass = 'text-zinc-300 whitespace-pre-wrap';
          if (log.type === 'user') {
            toneClass = 'text-zinc-100 font-medium mt-2.5 first:mt-0';
          } else if (log.type === 'error') {
            toneClass = 'text-rose-400 whitespace-pre-wrap';
          } else if (log.type === 'hint') {
            toneClass = 'text-zinc-500 whitespace-pre-wrap';
          } else if (log.type === 'easter') {
            toneClass = 'whitespace-pre-wrap';
          }

          return (
            <div
              key={log.id}
              className={toneClass}
              style={log.type === 'easter' ? { color: accentColor } : undefined}
            >
              {renderTextWithLinks(text)}
            </div>
          );
        })}

        <div className="flex items-center mt-2.5">
          <span
            className="mr-2 font-semibold select-none shrink-0"
            style={{ color: accentColor }}
            aria-hidden="true"
          >
            $
          </span>
          <div className="relative flex-1 min-w-0 flex items-center">
            <input
              ref={inputRef}
              id="terminal-input"
              type="text"
              value={command}
              onChange={(e) => {
                onCommandChange(e.target.value);
                setCaretIndex(e.target.selectionStart ?? e.target.value.length);
              }}
              onKeyDown={onKeyDown}
              onKeyUp={syncCaret}
              onClick={syncCaret}
              onSelect={syncCaret}
              onScroll={syncCaret}
              onFocus={() => {
                setIsFocused(true);
                syncCaret();
              }}
              onBlur={() => setIsFocused(false)}
              aria-label={t.terminal.ariaLabel}
              autoComplete="off"
              spellCheck={false}
              className="relative z-10 w-full bg-transparent border-none outline-none focus:outline-none focus-visible:outline-none p-0 text-zinc-100 caret-transparent"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 flex items-center overflow-hidden"
            >
              <div
                className="flex items-center whitespace-pre"
                style={{ transform: `translateX(-${scrollLeft}px)` }}
              >
                <span className="text-transparent">{textBeforeCaret}</span>
                {isFocused && (
                  <span
                    className={`inline-block w-1.5 h-3.5 rounded-[1px] shrink-0 animate-blink ${
                      safeCaret < command.length ? 'opacity-80' : ''
                    }`}
                    style={{ backgroundColor: accentColor }}
                  />
                )}
                {!command && (
                  <span
                    className={`${
                      isFocused ? 'ml-2' : ''
                    } text-zinc-600 select-none`}
                  >
                    {t.terminal.placeholder}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="px-4 py-2 border-t border-white/[0.06] bg-zinc-950/40 font-mono text-[11px] text-zinc-500">
        {t.terminal.hints}
      </div>
    </section>
  );
}
