import { FormEvent, useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Bot,
  ChevronDown,
  Mic,
  MicOff,
  Minus,
  Send,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { PERSONAL_INFO } from '../data/portfolioData';
import { getOfflinePortfolioAnswer } from '../data/portfolioKnowledge';
import { AssistantPage, resolveAssistantCommand } from '../utils/assistantCommands';
import './JarvisAssistant.css';

type AssistantStatus = 'idle' | 'listening' | 'processing' | 'speaking' | 'error';
type Visibility = 'open' | 'minimized' | 'closed';
type MessageRole = 'user' | 'assistant';

interface AssistantMessage {
  id: number;
  role: MessageRole;
  text: string;
  link?: { label: string; href: string };
}

interface JarvisAssistantProps {
  visibility: Visibility;
  onClose: () => void;
  onMinimize: () => void;
  onRestore: () => void;
  onNavigate: (page: AssistantPage) => void;
}

interface RecognitionAlternative {
  transcript: string;
}

interface RecognitionResult extends ArrayLike<RecognitionAlternative> {
  isFinal: boolean;
}

interface RecognitionResultEvent {
  resultIndex: number;
  results: ArrayLike<RecognitionResult>;
}

interface RecognitionErrorEvent {
  error: string;
}

interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: RecognitionResultEvent) => void) | null;
  onerror: ((event: RecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

function getSpeechRecognitionConstructor(): SpeechRecognitionConstructor | undefined {
  const speechWindow = window as Window & {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition;
}

function statusLabel(status: AssistantStatus): string {
  return {
    idle: 'Ready',
    listening: 'Listening',
    processing: 'Thinking',
    speaking: 'Speaking',
    error: 'Needs attention',
  }[status];
}

export default function JarvisAssistant({
  visibility,
  onClose,
  onMinimize,
  onRestore,
  onNavigate,
}: JarvisAssistantProps) {
  const [messages, setMessages] = useState<AssistantMessage[]>([
    {
      id: 0,
      role: 'assistant',
      text: 'Hello. I’m V.I.N.I., Vinil’s portfolio assistant. Ask about his projects, skills, experience, or contact details.',
    },
  ]);
  const [input, setInput] = useState('');
  const [status, setStatus] = useState<AssistantStatus>('idle');
  const [statusMessage, setStatusMessage] = useState('');
  const [speechEnabled, setSpeechEnabled] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState('');
  const [speechRate, setSpeechRate] = useState(1);
  const [showVoiceSettings, setShowVoiceSettings] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const messageListRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const messageIdRef = useRef(1);

  useEffect(() => {
    if (!('speechSynthesis' in window)) return;
    const updateVoices = () => {
      const available = window.speechSynthesis.getVoices();
      setVoices(available);
      setSelectedVoiceURI((current) => {
        if (current && available.some((voice) => voice.voiceURI === current)) return current;
        const karen = available.find((voice) => /karen/i.test(voice.name));
        return karen?.voiceURI || available.find((voice) => voice.default)?.voiceURI || available[0]?.voiceURI || '';
      });
    };
    updateVoices();
    window.speechSynthesis.addEventListener('voiceschanged', updateVoices);
    return () => window.speechSynthesis.removeEventListener('voiceschanged', updateVoices);
  }, []);

  useEffect(() => {
    if (visibility === 'open') inputRef.current?.focus();
    if (visibility !== 'open') {
      recognitionRef.current?.abort();
      recognitionRef.current = null;
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      setStatus((current) => current === 'listening' || current === 'speaking' ? 'idle' : current);
    }
  }, [visibility]);

  useEffect(() => {
    const messageList = messageListRef.current;
    if (messageList) messageList.scrollTop = messageList.scrollHeight;
  }, [messages, status]);

  useEffect(() => () => {
    recognitionRef.current?.abort();
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  }, []);

  useEffect(() => {
    if (visibility === 'closed') return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [onClose, visibility]);

  const appendMessage = (role: MessageRole, text: string, link?: AssistantMessage['link']) => {
    setMessages((current) => [
      ...current,
      { id: messageIdRef.current++, role, text, ...(link ? { link } : {}) },
    ]);
  };

  const speak = (text: string) => {
    if (!speechEnabled || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = voices.find((voice) => voice.voiceURI === selectedVoiceURI) ?? null;
    utterance.rate = speechRate;
    utterance.onstart = () => setStatus('speaking');
    utterance.onend = () => setStatus((current) => current === 'speaking' ? 'idle' : current);
    utterance.onerror = () => {
      setStatus('error');
      setStatusMessage('Speech playback failed. You can still read the response.');
    };
    window.speechSynthesis.speak(utterance);
  };

  const replyWithCommand = (command: NonNullable<ReturnType<typeof resolveAssistantCommand>>) => {
    if (command.type === 'navigate') {
      onNavigate(command.page);
      appendMessage('assistant', command.response);
      speak(command.response);
      setStatus((current) => current === 'speaking' ? current : 'idle');
      return;
    }

    if (command.type === 'open_github') {
      window.open(PERSONAL_INFO.github, '_blank', 'noopener,noreferrer');
      appendMessage('assistant', command.response, {
        label: 'Open GitHub profile',
        href: PERSONAL_INFO.github,
      });
      speak(command.response);
      setStatus((current) => current === 'speaking' ? current : 'idle');
      return;
    }

    if (command.page) onNavigate(command.page);
    appendMessage('assistant', command.response);
    speak(command.response);
    setStatus((current) => current === 'speaking' ? current : 'idle');
  };

  const sendMessage = async (value: string) => {
    const question = value.trim().slice(0, 500);
    if (!question || status === 'processing') return;
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    setInput('');
    setStatusMessage('');
    appendMessage('user', question);

    const command = resolveAssistantCommand(question);
    if (command) {
      setStatus('idle');
      replyWithCommand(command);
      return;
    }

    setStatus('processing');
    try {
      const history = messages
        .slice(-10)
        .map((message) => ({
          role: message.role === 'assistant' ? 'model' : 'user',
          text: message.text,
        }));
      const response = await fetch('/api/jarvis-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, history }),
      });
      const payload: unknown = await response.json();
      if (
        !response.ok ||
        typeof payload !== 'object' ||
        payload === null ||
        !('answer' in payload) ||
        typeof payload.answer !== 'string'
      ) {
        const errorMessage =
          typeof payload === 'object' && payload !== null && 'error' in payload && typeof payload.error === 'string'
            ? payload.error
            : 'The assistant could not complete that request.';
        throw new Error(errorMessage);
      }

      appendMessage('assistant', payload.answer);
      if ('fallback' in payload && payload.fallback === true) {
        setStatusMessage('Using verified offline portfolio information.');
      }
      setStatus('idle');
      speak(payload.answer);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'The assistant is temporarily unavailable.';
      appendMessage('assistant', getOfflinePortfolioAnswer(question));
      setStatus('error');
      setStatusMessage(`${message} Showing verified portfolio information where available.`);
    }
  };

  const submitForm = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void sendMessage(input);
  };

  const toggleListening = () => {
    if (status === 'listening') {
      recognitionRef.current?.stop();
      setStatus('idle');
      return;
    }

    const Recognition = getSpeechRecognitionConstructor();
    if (!Recognition) {
      setStatus('error');
      setStatusMessage('Voice recognition is not supported here. Type your question instead.');
      return;
    }

    try {
      const recognition = new Recognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = 'en-IN';
      recognition.onresult = (event) => {
        let transcript = '';
        let finalTranscript = '';
        for (let index = event.resultIndex; index < event.results.length; index += 1) {
          const result = event.results[index];
          const phrase = result[0]?.transcript ?? '';
          transcript += phrase;
          if (result.isFinal) finalTranscript += phrase;
        }
        setInput(transcript.trim());
        setStatusMessage(transcript.trim() ? `Heard: ${transcript.trim()}` : 'Listening…');
        if (finalTranscript.trim()) {
          recognition.stop();
          void sendMessage(finalTranscript);
        }
      };
      recognition.onerror = (event) => {
        const message = event.error === 'not-allowed' || event.error === 'service-not-allowed'
          ? 'Microphone permission was denied. Allow microphone access or type your question.'
          : event.error === 'no-speech'
            ? 'No speech was detected. Try again or type your question.'
            : `Voice recognition failed (${event.error}). You can type your question instead.`;
        setStatus('error');
        setStatusMessage(message);
      };
      recognition.onend = () => {
        recognitionRef.current = null;
        setStatus((current) => current === 'listening' ? 'idle' : current);
      };
      recognitionRef.current = recognition;
      setInput('');
      setStatusMessage('Listening for one request. Your microphone is not always on.');
      setStatus('listening');
      recognition.start();
    } catch {
      recognitionRef.current = null;
      setStatus('error');
      setStatusMessage('Could not start the microphone. Check browser permissions or type your question.');
    }
  };

  if (visibility === 'closed') return null;

  if (visibility === 'minimized') {
    return (
      <div id="jarvis-panel" className="jarvis-minimized" role="region" aria-label="Minimized V.I.N.I. assistant">
        <span className={`jarvis-state-dot ${status}`} aria-hidden="true" />
        <span>V.I.N.I. · {statusLabel(status)}</span>
        <button type="button" onClick={onRestore} aria-label="Restore assistant">
          <ChevronDown className="rotate-180" aria-hidden="true" />
        </button>
        <button type="button" onClick={onClose} aria-label="Close assistant">
          <X aria-hidden="true" />
        </button>
      </div>
    );
  }

  return (
    <section id="jarvis-panel" className="jarvis-panel" role="dialog" aria-modal="false" aria-labelledby="jarvis-title" data-state={status}>
      <header className="jarvis-panel-header">
        <div className="jarvis-title-group">
          <span className={`jarvis-avatar ${status}`} aria-hidden="true"><Bot /></span>
          <div>
            <h2 id="jarvis-title">V.I.N.I.</h2>
            <p><span className={`jarvis-state-dot ${status}`} /> {statusLabel(status)}</p>
          </div>
        </div>
        <div className="jarvis-window-controls">
          <button type="button" onClick={onMinimize} aria-label="Minimize assistant"><Minus /></button>
          <button type="button" onClick={onClose} aria-label="Close assistant"><X /></button>
        </div>
      </header>

      <div ref={messageListRef} className="jarvis-messages" role="log" aria-label="Assistant conversation" aria-live="polite" aria-busy={status === 'processing'}>
        {messages.map((message) => (
          <article key={message.id} className={`jarvis-message ${message.role}`}>
            <p>{message.text}</p>
            {message.link && (
              <a href={message.link.href} target="_blank" rel="noopener noreferrer">
                {message.link.label} <ArrowUpRight aria-hidden="true" />
              </a>
            )}
          </article>
        ))}
        {status === 'processing' && <div className="jarvis-thinking" role="status">Thinking<span>.</span><span>.</span><span>.</span></div>}
      </div>

      <div className="jarvis-voice-controls">
        <button
          type="button"
          onClick={() => {
            if (speechEnabled && 'speechSynthesis' in window) window.speechSynthesis.cancel();
            setSpeechEnabled((enabled) => !enabled);
            setStatus((current) => current === 'speaking' ? 'idle' : current);
          }}
          aria-pressed={speechEnabled}
          aria-label={speechEnabled ? 'Mute spoken responses' : 'Enable spoken responses'}
          disabled={!('speechSynthesis' in window)}
        >
          {speechEnabled ? <Volume2 /> : <VolumeX />}
          {speechEnabled ? 'Voice on' : 'Voice off'}
        </button>
        {speechEnabled && (
          <>
            <button type="button" onClick={() => { window.speechSynthesis.cancel(); setStatus('idle'); }} aria-label="Stop speaking">
              Stop
            </button>
            <button type="button" onClick={() => setShowVoiceSettings((show) => !show)} aria-expanded={showVoiceSettings}>
              Voice settings
            </button>
          </>
        )}
      </div>

      {showVoiceSettings && speechEnabled && (
        <div className="jarvis-voice-settings">
          <label>
            Voice
            <select
              value={selectedVoiceURI}
              onChange={(event) => setSelectedVoiceURI(event.target.value)}
              disabled={voices.length === 0}
            >
              {voices.length === 0 && <option value="">Browser default voice</option>}
              {voices.map((voice) => (
                <option key={voice.voiceURI} value={voice.voiceURI}>{voice.name} ({voice.lang})</option>
              ))}
            </select>
          </label>
          <label>
            Speech rate <span>{speechRate.toFixed(1)}×</span>
            <input
              type="range"
              min="0.7"
              max="1.3"
              step="0.1"
              value={speechRate}
              onChange={(event) => setSpeechRate(Number(event.target.value))}
            />
          </label>
        </div>
      )}

      <div className="jarvis-quick-commands" aria-label="Suggested questions">
        {['Show projects', 'Navigate to skills', 'Show experience', 'Open contact'].map((prompt) => (
          <button type="button" key={prompt} onClick={() => void sendMessage(prompt)} disabled={status === 'processing'}>
            {prompt}
          </button>
        ))}
      </div>

      <form className="jarvis-input-row" onSubmit={submitForm}>
        <button
          type="button"
          className={status === 'listening' ? 'mic-button listening' : 'mic-button'}
          onClick={toggleListening}
          aria-label={status === 'listening' ? 'Stop listening' : 'Start voice input'}
          aria-pressed={status === 'listening'}
        >
          {status === 'listening' ? <MicOff /> : <Mic />}
        </button>
        <label className="sr-only" htmlFor="jarvis-question">Ask V.I.N.I.</label>
        <input
          ref={inputRef}
          id="jarvis-question"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          maxLength={500}
          placeholder="Ask about Vinil…"
          autoComplete="off"
        />
        <button type="submit" className="jarvis-send" aria-label="Send question" disabled={!input.trim() || status === 'processing'}>
          <Send />
        </button>
      </form>

      <p className="jarvis-privacy">Portfolio assistant · No always-on microphone</p>
      {statusMessage && <p className={`jarvis-status-message ${status === 'error' ? 'error' : ''}`} role={status === 'error' ? 'alert' : 'status'}>{statusMessage}</p>}
    </section>
  );
}
