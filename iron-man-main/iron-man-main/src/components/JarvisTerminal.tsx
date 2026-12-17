import { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronRight, Cpu, Search, Send, Volume2, VolumeX } from 'lucide-react';
import { hudAudio } from '../utils/hudAudio';
import {
  JarvisQueryResult,
  queryJarvis,
  QUICK_TERMINAL_PROMPTS,
} from '../utils/jarvisEngine';
import { SpiderWebRadialOverlay } from './HudBrackets';

export interface TerminalEntry {
  id: string;
  prompt: string;
  response: JarvisQueryResult;
  timestamp: string;
}

interface JarvisTerminalProps {
  onReactorSurge: (intensity: number) => void;
  onNavigateFromTerminal: (sectionId: string, protocolId?: string) => void;
  externalPrompt?: { text: string; nonce: number } | null;
}

const INITIAL_RESULT = queryJarvis('Tell me about Vinil');

export function JarvisTerminal({
  onReactorSurge,
  onNavigateFromTerminal,
  externalPrompt,
}: JarvisTerminalProps) {
  const [inputValue, setInputValue] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [promptFilter, setPromptFilter] = useState('');
  const [lastHandledNonce, setLastHandledNonce] = useState<number>(0);
  const [activePromptLabel, setActivePromptLabel] = useState<string>('Tell me about Vinil');
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [karenVoice, setKarenVoice] = useState<SpeechSynthesisVoice | null>(null);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);
  const lastSpokenEntryId = useRef('init-1');
  const [entries, setEntries] = useState<TerminalEntry[]>([
    {
      id: 'init-1',
      prompt: 'System Boot · Subject Brief',
      response: INITIAL_RESULT,
      timestamp: '00:00:01',
    },
  ]);

  useEffect(() => {
    if (!('speechSynthesis' in window)) {
      setVoiceNotice('Speech synthesis is not supported in this browser.');
      return;
    }

    const findKarenVoice = () => {
      const voice = window.speechSynthesis
        .getVoices()
        .find((candidate) => candidate.name.toLowerCase().includes('karen'));
      setKarenVoice(voice ?? null);
    };

    findKarenVoice();
    window.speechSynthesis.addEventListener('voiceschanged', findKarenVoice);
    return () => window.speechSynthesis.removeEventListener('voiceschanged', findKarenVoice);
  }, []);

  useEffect(() => {
    const latest = entries[entries.length - 1];
    if (!voiceEnabled || !latest || latest.id === lastSpokenEntryId.current) return;
    lastSpokenEntryId.current = latest.id;
    const utterance = new SpeechSynthesisUtterance(latest.response.answer);
    utterance.voice = karenVoice;
    utterance.rate = 1;
    utterance.pitch = 1;
    window.speechSynthesis.speak(utterance);
  }, [entries, karenVoice, voiceEnabled]);

  const toggleKarenVoice = () => {
    if (voiceEnabled) {
      window.speechSynthesis.cancel();
      setVoiceEnabled(false);
      setVoiceNotice(null);
      return;
    }
    const availableVoice = window.speechSynthesis
      .getVoices()
      .find((candidate) => candidate.name.toLowerCase().includes('karen'));
    if (!availableVoice) {
      setVoiceNotice('The Karen voice is not installed in this browser or operating system.');
      return;
    }
    setKarenVoice(availableVoice);
    setVoiceNotice(`Voice enabled: ${availableVoice.name}`);
    setVoiceEnabled(true);
  };

  const executeQuery = useCallback(async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed) {
      setValidationError('Enter a question or choose a topic from the briefing list.');
      hudAudio.play('error');
      return;
    }

    const appendResponse = (prompt: string, response: JarvisQueryResult) => {
      setEntries((previous) => [
        ...previous,
        {
          id: `cmd-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          prompt,
          response,
          timestamp: new Date().toLocaleTimeString('en-GB', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
          }),
        },
      ]);
    };

    setValidationError(null);
    setActivePromptLabel(trimmed);
    hudAudio.play('terminal-submit');
    setInputValue('');
    setIsLoading(true);

    const history = entries
      .filter((entry) => entry.id !== 'init-1')
      .slice(-6)
      .flatMap((entry) => [
        { role: 'user' as const, text: entry.prompt },
        { role: 'model' as const, text: entry.response.answer },
      ]);

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 60000);

    try {
      let response: Response;
      try {
        const modelsResponse = await fetch('/jarvis-api/v1/models', {
          signal: controller.signal,
        });
        if (!modelsResponse.ok) throw new Error('OpenJarvis is unavailable.');
        const modelsPayload: unknown = await modelsResponse.json();
        const modelItems =
          typeof modelsPayload === 'object' &&
          modelsPayload !== null &&
          'data' in modelsPayload &&
          Array.isArray(modelsPayload.data)
            ? modelsPayload.data
            : [];
        const firstModel = modelItems[0];
        const model =
          typeof firstModel === 'object' &&
          firstModel !== null &&
          'id' in firstModel &&
          typeof firstModel.id === 'string'
            ? firstModel.id
            : null;
        if (!model) throw new Error('OpenJarvis has no available model.');

        const openJarvisResponse = await fetch('/jarvis-api/v1/chat/completions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model,
            messages: [
              ...history.map((turn) => ({
                role: turn.role === 'model' ? 'assistant' : 'user',
                content: turn.text,
              })),
              { role: 'user', content: trimmed },
            ],
            stream: false,
            max_tokens: 800,
          }),
          signal: controller.signal,
        });
        if (!openJarvisResponse.ok) throw new Error('OpenJarvis could not answer this question.');
        const openJarvisPayload: unknown = await openJarvisResponse.json();
        const choices =
          typeof openJarvisPayload === 'object' &&
          openJarvisPayload !== null &&
          'choices' in openJarvisPayload &&
          Array.isArray(openJarvisPayload.choices) &&
          openJarvisPayload.choices.length > 0
            ? openJarvisPayload.choices
            : [];
        const firstChoice = choices[0];
        const message =
          typeof firstChoice === 'object' &&
          firstChoice !== null &&
          'message' in firstChoice &&
          typeof firstChoice.message === 'object' &&
          firstChoice.message !== null &&
          'content' in firstChoice.message
            ? firstChoice.message
            : null;
        const answer =
          message && typeof message.content === 'string' ? message.content.trim() : '';
        if (!answer) throw new Error('OpenJarvis returned an empty answer.');
        const result: JarvisQueryResult = {
          intentId: 'openjarvis-local',
          headline: 'OPENJARVIS // LOCAL RESPONSE',
          answer,
          highlights: [],
          sources: [],
          suggestedFollowUps: [],
          reactorIntensity: 1.0,
        };
        appendResponse(trimmed, result);
        onReactorSurge(result.reactorIntensity);
        window.setTimeout(() => hudAudio.play('terminal-response'), 95);
        return;
      } catch {
        response = await fetch('/api/ask-agent', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ question: trimmed, history }),
          signal: controller.signal,
        });
      }
      let payload: unknown;
      try {
        payload = await response.json();
      } catch {
        const fallback = queryJarvis(trimmed);
        appendResponse(trimmed, fallback);
        onReactorSurge(fallback.reactorIntensity);
        window.setTimeout(() => hudAudio.play('terminal-response'), 95);
        return;
      }
      if (!response.ok) {
        const fallback = queryJarvis(trimmed);
        appendResponse(trimmed, fallback);
        onReactorSurge(fallback.reactorIntensity);
        window.setTimeout(() => hudAudio.play('terminal-response'), 95);
        return;
      }
      if (
        typeof payload !== 'object' ||
        payload === null ||
        !('answer' in payload) ||
        typeof payload.answer !== 'string'
      ) {
        const fallback = queryJarvis(trimmed);
        appendResponse(trimmed, fallback);
        onReactorSurge(fallback.reactorIntensity);
        window.setTimeout(() => hudAudio.play('terminal-response'), 95);
        return;
      }

      const sources =
        'sources' in payload &&
        Array.isArray(payload.sources) &&
        payload.sources.every(
          (source) =>
            typeof source === 'object' &&
            source !== null &&
            'title' in source &&
            typeof source.title === 'string' &&
            'url' in source &&
            typeof source.url === 'string' &&
            /^https?:\/\//i.test(source.url)
        )
          ? payload.sources
          : [];
      const result: JarvisQueryResult = {
        intentId: 'web-sense-ai',
        headline: 'WEB-SENSE // GLOBAL RESPONSE',
        answer: payload.answer,
        highlights: [],
        sources,
        suggestedFollowUps: [],
        reactorIntensity: 1.0,
      };
      appendResponse(trimmed, result);
      onReactorSurge(result.reactorIntensity);
      window.setTimeout(() => hudAudio.play('terminal-response'), 95);
    } catch {
      const fallback = queryJarvis(trimmed);
      appendResponse(trimmed, fallback);
      onReactorSurge(fallback.reactorIntensity);
      hudAudio.play('terminal-response');
    } finally {
      window.clearTimeout(timeoutId);
      setIsLoading(false);
    }
  }, [entries, onReactorSurge]);

  useEffect(() => {
    if (!externalPrompt || externalPrompt.nonce === lastHandledNonce) return;
    setLastHandledNonce(externalPrompt.nonce);
    void executeQuery(externalPrompt.text);
  }, [executeQuery, externalPrompt, lastHandledNonce]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    executeQuery(inputValue);
  };

  const latestEntry = entries[entries.length - 1];
  const visiblePrompts = QUICK_TERMINAL_PROMPTS.filter((prompt) =>
    prompt.toLowerCase().includes(promptFilter.trim().toLowerCase())
  );

  return (
    <section id="terminal" className="relative z-10 mx-auto max-w-[1360px] px-4 py-16 sm:px-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono-hud text-xs font-medium tracking-wide" style={{ color: 'var(--suit-secondary)' }}>
            Local-first OpenJarvis assistant with portfolio fallback
          </p>
          <h2 className="mt-1 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            V.I.N.I. // OpenJarvis
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={toggleKarenVoice}
            disabled={!('speechSynthesis' in window)}
            aria-pressed={voiceEnabled}
            className="inline-flex min-h-11 items-center gap-2 border px-3 py-2 text-xs font-mono-hud text-slate-200 transition-colors hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-50"
            style={{ borderColor: voiceEnabled ? 'var(--suit-primary)' : 'var(--suit-border)' }}
          >
            {voiceEnabled ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            {voiceEnabled ? 'Mute Karen voice' : 'Enable Karen voice'}
          </button>
          <div className="font-mono-hud text-xs text-slate-400">
            Responses logged: <span className="text-white font-semibold">{entries.length}</span>
          </div>
        </div>
      </div>
      {voiceNotice && (
        <p className="mb-4 font-mono-hud text-xs text-slate-300" role="status" aria-live="polite">
          {voiceNotice}
        </p>
      )}

      <div className="mb-8 rounded-xl border p-6 sm:p-8" style={{ borderColor: 'var(--suit-border)', backgroundColor: 'var(--suit-surface)' }}>
        <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
          <div>
            <p className="font-mono-hud text-xs font-medium tracking-wide" style={{ color: 'var(--suit-secondary)' }}>
              BEYOND THE RESUME
            </p>
            <h3 className="mt-2 font-display text-xl font-bold text-white sm:text-2xl">
              How I take work from brief to release
            </h3>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-300">
              I bring measurement into the build early, then verify the experience and its data before it ships.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              {
                step: '01 / PLAN',
                detail: 'Map user journeys to clear events and measurement requirements.',
              },
              {
                step: '02 / BUILD',
                detail: 'Connect reusable interface components to a consistent dataLayer.',
              },
              {
                step: '03 / VERIFY',
                detail: 'Check tag firing, payloads, and tracking continuity before release.',
              },
            ].map(({ step, detail }) => (
              <article key={step} className="rounded-lg border p-4" style={{ borderColor: 'var(--suit-border)' }}>
                <p className="font-mono-hud text-[10px] font-medium tracking-wide" style={{ color: 'var(--suit-primary)' }}>
                  {step}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">{detail}</p>
              </article>
            ))}
          </div>
        </div>
      </div>

      {/* Split Helmet-Visor Console: Left Directive Index + Right Transcript & Input */}
      <div
        className="armor-chamfer stark-surface-elevated relative overflow-hidden grid grid-cols-1 lg:grid-cols-12"
      >
        <SpiderWebRadialOverlay className="absolute -right-24 -top-24 h-80 w-80 opacity-[0.06]" />

        {/* Left 4 cols: Structured Command Directory (No cluttered pill cloud) */}
        <aside
          className="border-b lg:border-b-0 lg:border-r p-5 sm:p-6 lg:col-span-4"
          style={{ borderColor: 'var(--suit-border)' }}
        >
          <div className="flex items-center gap-2.5 pb-4 border-b" style={{ borderColor: 'var(--suit-border)' }}>
            <Cpu className="h-4 w-4" style={{ color: 'var(--suit-primary)' }} />
            <span className="font-display text-sm font-bold text-white">Briefing Topics</span>
          </div>

          <label htmlFor="jarvis-topic-filter" className="sr-only">
            Filter briefing topics
          </label>
          <div className="mt-3 flex items-center gap-2 border px-3" style={{ borderColor: 'var(--suit-border)' }}>
            <Search className="h-3.5 w-3.5 shrink-0 text-slate-500" aria-hidden="true" />
            <input
              id="jarvis-topic-filter"
              type="search"
              value={promptFilter}
              onChange={(event) => setPromptFilter(event.target.value)}
              placeholder="Filter topics..."
              className="min-w-0 flex-1 bg-transparent py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none"
            />
          </div>
          <p className="mt-2 font-mono-hud text-[10px] text-slate-500" aria-live="polite">
            {visiblePrompts.length} of {QUICK_TERMINAL_PROMPTS.length} topics
          </p>

          <div className="mt-3 divide-y" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
            {visiblePrompts.map((prompt, index) => {
              const isActive = activePromptLabel === prompt;
              return (
                <button
                  key={prompt}
                  type="button"
                  data-hud-sound="terminal"
                  disabled={isLoading}
                  onClick={() => executeQuery(prompt)}
                  className="flex w-full items-center justify-between gap-2 py-2.5 px-2 text-left text-xs sm:text-[13px] transition-colors hover:bg-white/5 enabled:cursor-pointer disabled:opacity-50"
                  style={{
                    color: isActive ? '#FFFFFF' : '#CBD5E1',
                    backgroundColor: isActive ? 'var(--suit-glow-soft)' : 'transparent',
                  }}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <span
                      className="font-mono-hud text-[11px]"
                      style={{ color: isActive ? 'var(--suit-secondary)' : '#64748B' }}
                    >
                      {String(index + 1).padStart(2, '0')}.
                    </span>
                    <span className="truncate font-medium">{prompt}</span>
                  </span>
                  <ChevronRight
                    className="h-3.5 w-3.5 shrink-0"
                    style={{ color: isActive ? 'var(--suit-primary)' : '#475569' }}
                  />
                </button>
              );
            })}
            {visiblePrompts.length === 0 && (
              <p className="py-4 text-xs text-slate-400">No briefing topics match that filter.</p>
            )}
          </div>
        </aside>

        {/* Right 8 cols: Active Output Stream + Query Form */}
        <div className="flex flex-col justify-between p-5 sm:p-8 lg:col-span-8">
          <div
            data-testid="jarvis-terminal-output"
            className="hud-scroll max-h-[420px] space-y-6 overflow-y-auto pr-2"
            role="log"
            aria-label="Web-Sense conversation"
            aria-live="polite"
            aria-busy={isLoading}
          >
            {entries.map((entry) => (
              <article
                key={entry.id}
                className="border-b pb-5 last:border-b-0 last:pb-0"
                style={{ borderColor: 'rgba(255, 255, 255, 0.08)' }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono-hud text-xs text-slate-400">
                  <span>
                    Prompt · <strong className="text-slate-100">{entry.prompt}</strong>
                  </span>
                  <span>{entry.timestamp}</span>
                </div>

                <h3
                  className="mt-2 font-display text-base font-bold"
                  style={{ color: 'var(--suit-secondary)' }}
                >
                  {entry.response.headline}
                </h3>

                <p className="mt-2 text-sm sm:text-[15px] leading-relaxed text-slate-100">
                  {entry.response.answer}
                </p>

                {entry.response.sources && entry.response.sources.length > 0 && (
                  <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-300" aria-label="Web sources">
                    {entry.response.sources.map((source) => (
                      <li key={source.url}>
                        <a
                          href={source.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline underline-offset-2 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2"
                        >
                          {source.title}
                        </a>
                      </li>
                    ))}
                  </ul>
                )}

                {entry.response.highlights.length > 0 && (
                  <ul className="mt-3 space-y-1.5 text-xs sm:text-[13px] text-slate-300">
                    {entry.response.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <span style={{ color: 'var(--suit-primary)' }} aria-hidden="true">
                          ▸
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="mt-4 flex flex-wrap items-center gap-3">
                  {entry.response.targetSection && entry.response.targetSection !== 'terminal' && (
                    <button
                      type="button"
                      onClick={() =>
                        onNavigateFromTerminal(
                          entry.response.targetSection!,
                          entry.response.highlightProtocolId
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border transition-colors hover:bg-white/5 cursor-pointer"
                      style={{
                        borderColor: 'var(--suit-primary)',
                        color: '#FFFFFF',
                        backgroundColor: 'var(--suit-glow-soft)',
                      }}
                    >
                      <span>Open Section</span>
                      <ArrowRight className="h-3.5 w-3.5" style={{ color: 'var(--suit-secondary)' }} />
                    </button>
                  )}

                  {entry.response.suggestedFollowUps.map((followUp) => (
                    <button
                      key={followUp}
                      type="button"
                      data-hud-sound="terminal"
                      onClick={() => executeQuery(followUp)}
                      className="text-xs font-mono-hud text-slate-400 hover:text-white underline-offset-4 hover:underline transition-colors cursor-pointer"
                    >
                      {followUp}
                    </button>
                  ))}
                </div>
              </article>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="mt-6 border-t pt-5" style={{ borderColor: 'var(--suit-border)' }}>
            <label htmlFor="web-sense-command-input" className="sr-only">
              Ask Web-Sense a question
            </label>
            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                id="web-sense-command-input"
                type="text"
                value={inputValue}
                onChange={(e) => {
                  setInputValue(e.target.value);
                  if (validationError) setValidationError(null);
                  hudAudio.play('chirp');
                }}
                placeholder="Ask about any topic, country, or Vinil's portfolio..."
                className="w-full px-4 py-3 text-sm font-mono-hud text-white placeholder:text-slate-500 border focus:outline-none"
                style={{
                  borderColor: validationError ? '#EF4444' : 'var(--suit-border-strong)',
                  backgroundColor: 'rgba(6, 8, 16, 0.92)',
                }}
              />
              <button
                type="submit"
                data-hud-sound="terminal"
                disabled={isLoading}
                className="armor-button-chamfer inline-flex items-center justify-center gap-2 px-6 py-3 text-xs font-display font-bold tracking-wider transition-transform hover:-translate-y-0.5 enabled:cursor-pointer disabled:opacity-60 whitespace-nowrap shrink-0"
                style={{ backgroundColor: 'var(--suit-primary)', color: 'var(--suit-on-primary)' }}
              >
                <Send className="h-4 w-4" />
                <span>{isLoading ? 'Researching…' : 'Ask Web-Sense'}</span>
              </button>
            </div>
            {isLoading && (
              <p role="status" className="mt-2 font-mono-hud text-xs text-slate-300">
                Searching trusted sources and preparing an answer…
              </p>
            )}
            {validationError && (
              <p role="alert" className="mt-2 font-mono-hud text-xs text-red-400">
                {validationError}
              </p>
            )}
            <div className="mt-2 font-mono-hud text-[11px] text-slate-400">
              Active brief: <span className="text-slate-200">{latestEntry.response.headline}</span>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
