import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Bot, Check, X } from 'lucide-react';
import { ArcReactorCanvas } from './components/ArcReactorCanvas';
import { CombatCapabilities } from './components/CombatCapabilities';
import { CommunicationsHub } from './components/CommunicationsHub';
import { DeployedProtocols } from './components/DeployedProtocols';
import { ExperienceAndCredentials } from './components/ExperienceAndCredentials';
import { HeroHudSection } from './components/HeroHudSection';
import { JarvisTerminal } from './components/JarvisTerminal';
import { TopTelemetryBar } from './components/TopTelemetryBar';
import { AvengersAssembly } from './components/AvengersAssembly';
import { BootScreen, WelcomeBanner } from './components/WelcomeExperience';
import { generateResumeText, OrbitSkillNode, ProtocolProject } from './data/portfolioData';
import { hudAudio } from './utils/hudAudio';
import { getNextSuitMode, getSuitTheme, SuitMode } from './utils/suitTheme';

const JarvisAssistant = lazy(() => import('./components/JarvisAssistant'));

function pushPortfolioEvent(event: string, parameters: Record<string, string | number | boolean> = {}) {
  const analyticsWindow = window as typeof window & {
    dataLayer?: Array<Record<string, string | number | boolean>>;
  };
  analyticsWindow.dataLayer = analyticsWindow.dataLayer || [];
  analyticsWindow.dataLayer.push({ event, ...parameters });
}

export default function App() {
  const [suitMode, setSuitMode] = useState<SuitMode>(() => {
    const saved = window.localStorage.getItem('vinil-suit-mode');
    return saved === 'mark-lxxxv' ? 'mark-lxxxv' : 'iron-spider';
  });
  const [activePage, setActivePage] = useState(() => {
    const pathnamePage = window.location.pathname.replace(/^\/+|\/+$/g, '');
    const hashPage = window.location.hash.replace('#/', '').replace('#', '');
    const validPages = ['hero', 'terminal', 'protocols', 'skills', 'experience', 'contact'];
    return validPages.includes(pathnamePage)
      ? pathnamePage
      : validPages.includes(hashPage)
        ? hashPage
        : 'hero';
  });
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      const saved = window.localStorage.getItem('vinil-reduced-motion');
      return saved !== null
        ? saved === 'true'
        : window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return false;
  });
  const [audioMuted, setAudioMuted] = useState<boolean>(
    () => window.localStorage.getItem('vinil-audio-muted') === 'true'
  );
  const [toast, setToast] = useState<{ id: number; message: string } | null>(null);
  const toastIdRef = useRef(0);

  const [surgeNonce, setSurgeNonce] = useState(0);
  const [surgeIntensity, setSurgeIntensity] = useState(1);
  const [surgeBias, setSurgeBias] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isSurging, setIsSurging] = useState(false);
  const [scrolledPastHero, setScrolledPastHero] = useState(false);
  const mainContentRef = useRef<HTMLElement>(null);

  const [selectedProtocolId, setSelectedProtocolId] = useState('protocol-01');
  const [highlightedOrbitSkill, setHighlightedOrbitSkill] = useState<OrbitSkillNode | null>(null);
  const [externalTerminalPrompt, setExternalTerminalPrompt] = useState<{
    text: string;
    nonce: number;
  } | null>(null);
  const [bootVisible, setBootVisible] = useState<boolean>(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    return !reducedMotion && !window.sessionStorage.getItem('vinil-boot-seen');
  });
  const [welcomeOpen, setWelcomeOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [assistantMounted, setAssistantMounted] = useState(false);
  const [assistantVisibility, setAssistantVisibility] = useState<'open' | 'minimized' | 'closed'>('closed');
  const assistantLauncherRef = useRef<HTMLButtonElement>(null);

  const notify = useCallback((message: string) => {
    setToast({ id: ++toastIdRef.current, message });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timeoutId = window.setTimeout(() => setToast(null), 3600);
    return () => window.clearTimeout(timeoutId);
  }, [toast]);

  useEffect(() => {
    document.documentElement.setAttribute('data-suit-mode', suitMode);
    window.localStorage.setItem('vinil-suit-mode', suitMode);
  }, [suitMode]);

  useEffect(() => {
    document.documentElement.setAttribute('data-reduced-motion', String(reducedMotion));
    window.localStorage.setItem('vinil-reduced-motion', String(reducedMotion));
  }, [reducedMotion]);

  useEffect(() => {
    const handleLocationChange = () => {
      const pathnamePage = window.location.pathname.replace(/^\/+|\/+$/g, '');
      const hashPage = window.location.hash.replace('#/', '').replace('#', '');
      const validPages = ['hero', 'terminal', 'protocols', 'skills', 'experience', 'contact'];
      const page = validPages.includes(pathnamePage)
        ? pathnamePage
        : validPages.includes(hashPage)
          ? hashPage
          : 'hero';
      setActivePage(page);
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('popstate', handleLocationChange);
    window.addEventListener('hashchange', handleLocationChange);
    return () => {
      window.removeEventListener('popstate', handleLocationChange);
      window.removeEventListener('hashchange', handleLocationChange);
    };
  }, []);

  useEffect(() => {
    hudAudio.setMuted(audioMuted);
    window.localStorage.setItem('vinil-audio-muted', String(audioMuted));
  }, [audioMuted]);

  useEffect(() => {
    if (!bootVisible) return;
    const bootTimer = window.setTimeout(() => {
      setBootVisible(false);
      window.sessionStorage.setItem('vinil-boot-seen', 'true');
    }, 1800);
    return () => window.clearTimeout(bootTimer);
  }, [bootVisible]);

  useEffect(() => {
    if (bootVisible) return;
    if (window.sessionStorage.getItem('vinil-welcome-dismissed') === 'true') return;
    const welcomeTimer = window.setTimeout(() => {
      setWelcomeOpen(true);
      pushPortfolioEvent('popup_view');
    }, 900);
    return () => window.clearTimeout(welcomeTimer);
  }, [bootVisible]);

  useEffect(() => {
    const unlockAudio = () => hudAudio.unlock();

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const interactive = target?.closest('button, a, [role="button"]') as HTMLElement | null;
      if (!interactive) return;
      const related = e.relatedTarget as Node | null;
      if (related && interactive.contains(related)) return;
      hudAudio.play('hover');
    };

    const handleClick = (e: MouseEvent) => {
      hudAudio.unlock();
      const target = e.target as HTMLElement | null;
      const interactive = target?.closest('button, a, [role="button"]') as HTMLElement | null;
      if (!interactive) return;
      const customSound = interactive.getAttribute('data-hud-sound');
      if (customSound === 'terminal' || interactive.getAttribute('data-testid') === 'suit-mode-toggle') {
        return;
      }
      hudAudio.play('click');
    };

    window.addEventListener('pointerdown', unlockAudio, { passive: true });
    window.addEventListener('keydown', unlockAudio, { passive: true });
    document.addEventListener('mouseover', handleMouseOver, { passive: true });
    document.addEventListener('click', handleClick, { passive: true });

    return () => {
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
      document.removeEventListener('mouseover', handleMouseOver);
      document.removeEventListener('click', handleClick);
    };
  }, []);

  useEffect(() => {
    const onScroll = () => {
      setScrolledPastHero(window.scrollY > 420);
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const progress = scrollable > 0
        ? Math.min(100, Math.round((window.scrollY / scrollable) * 100))
        : 0;
      setScrollProgress(progress);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (scrollProgress < 25) return;
    const thresholds = [25, 50, 75, 100];
    thresholds.forEach((threshold) => {
      if (scrollProgress >= threshold) {
        const key = `vinil-scroll-${threshold}`;
        if (!window.sessionStorage.getItem(key)) {
          window.sessionStorage.setItem(key, 'true');
          pushPortfolioEvent('scroll_depth', { percent: threshold });
        }
      }
    });
  }, [scrollProgress]);

  useEffect(() => {
    const sequence = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
    let position = 0;
    const handleKonamiKey = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === sequence[position].toLowerCase()) {
        position += 1;
        if (position === sequence.length) {
          position = 0;
          pushPortfolioEvent('easter_egg_triggered');
          document.body.classList.add('web-swing-easter-egg');
          window.setTimeout(() => document.body.classList.remove('web-swing-easter-egg'), 900);
        }
      } else {
        position = 0;
      }
    };
    window.addEventListener('keydown', handleKonamiKey);
    return () => window.removeEventListener('keydown', handleKonamiKey);
  }, []);

  const triggerReactorSurge = useCallback(
    (intensity = 1.2, bias: { x: number; y: number } = { x: -0.35, y: 0 }) => {
      setSurgeIntensity(intensity);
      setSurgeBias(bias);
      setSurgeNonce((n) => n + 1);
      setIsSurging(true);
    },
    []
  );

  useEffect(() => {
    if (!isSurging) return;
    const id = window.setTimeout(() => setIsSurging(false), 1200);
    return () => window.clearTimeout(id);
  }, [isSurging, surgeNonce]);

  const navigateToPage = useCallback(
    (pageId: string) => {
      const validPages = ['hero', 'terminal', 'protocols', 'skills', 'experience', 'contact'];
      const nextPage = validPages.includes(pageId) ? pageId : 'hero';
      pushPortfolioEvent('nav_click', { section: nextPage });
      const biasBySection: Record<string, { x: number; y: number }> = {
        hero: { x: -0.5, y: 0.45 },
        terminal: { x: -0.4, y: -0.15 },
        protocols: { x: -0.35, y: -0.35 },
        skills: { x: 0.15, y: -0.45 },
        experience: { x: 0.25, y: -0.5 },
        contact: { x: 0.45, y: 0.55 },
      };
      triggerReactorSurge(1.22, biasBySection[nextPage] ?? { x: -0.35, y: 0.2 });
      setActivePage(nextPage);
      const nextUrl = nextPage === 'hero' ? '/' : `/${nextPage}`;
      if (`${window.location.pathname}${window.location.search}` !== nextUrl) {
        window.history.pushState({}, '', nextUrl);
      }
      window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
    },
    [reducedMotion, triggerReactorSurge]
  );

  const handleToggleSuitMode = useCallback(() => {
    const nextMode = getNextSuitMode(suitMode);
    setSuitMode(nextMode);
    hudAudio.play('suit-switch');
    pushPortfolioEvent('theme_toggle', { theme: nextMode });
    triggerReactorSurge(1.38, { x: 0.45, y: 0.4 });
    notify(`${getSuitTheme(nextMode).label} mode activated.`);
  }, [notify, suitMode, triggerReactorSurge]);

  const handleToggleReducedMotion = useCallback(() => {
    const nextReducedMotion = !reducedMotion;
    setReducedMotion(nextReducedMotion);
    pushPortfolioEvent('theme_toggle', { reduced_motion: nextReducedMotion });
    notify(nextReducedMotion ? 'Reduced motion enabled.' : '3D motion restored.');
  }, [notify, reducedMotion]);

  const handleToggleAudioMuted = useCallback(() => {
    const nextMuted = !audioMuted;
    setAudioMuted(nextMuted);
    pushPortfolioEvent('assistant_voice_toggle', { enabled: !nextMuted });
    notify(nextMuted ? 'UI sound effects muted.' : 'UI sound effects enabled.');
  }, [audioMuted, notify]);

  const handleNavigateFromTerminal = useCallback(
    (sectionId: string, protocolId?: string) => {
      if (protocolId) {
        setSelectedProtocolId(protocolId);
      }
      navigateToPage(sectionId);
    },
    [navigateToPage]
  );

  const handleSelectOrbitSkill = useCallback(
    (skill: OrbitSkillNode) => {
      setHighlightedOrbitSkill(skill);
      hudAudio.play('chirp');
      triggerReactorSurge(1.28, { x: 0, y: -0.45 });
      navigateToPage('skills');
    },
    [navigateToPage, triggerReactorSurge]
  );

  const handleSelectProtocol = useCallback(
    (protocolId: string) => {
      setSelectedProtocolId(protocolId);
      triggerReactorSurge(1.12, { x: -0.45, y: -0.1 });
    },
    [triggerReactorSurge]
  );

  const handleAskJarvisAboutProtocol = useCallback(
    (protocol: ProtocolProject) => {
      setExternalTerminalPrompt({
        text: `Show projects — specifically ${protocol.title}`,
        nonce: Date.now(),
      });
      triggerReactorSurge(1.35, { x: -0.3, y: 0.25 });
      navigateToPage('terminal');
    },
    [navigateToPage, triggerReactorSurge]
  );

  const dismissWelcome = useCallback(() => {
    setWelcomeOpen(false);
    window.sessionStorage.setItem('vinil-welcome-dismissed', 'true');
    pushPortfolioEvent('popup_cta_click', { action: 'dismiss' });
  }, []);

  const downloadResume = useCallback(() => {
    const blob = new Blob([generateResumeText()], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Vinil_Nagaraj_Resume.txt';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    pushPortfolioEvent('resume_download', { format: 'txt' });
  }, []);

  const handleAssistantLauncher = () => {
    if (assistantVisibility === 'open') {
      setAssistantVisibility('closed');
      return;
    }
    setAssistantMounted(true);
    setAssistantVisibility('open');
    pushPortfolioEvent('assistant_open');
  };

  const closeAssistant = () => {
    setAssistantVisibility('closed');
    window.requestAnimationFrame(() => assistantLauncherRef.current?.focus());
  };

  return (
    <div
      data-suit-mode={suitMode}
      data-reactor-surge={isSurging ? 'active' : 'idle'}
      className="relative min-h-screen bg-[#07080F] text-slate-100 overflow-x-hidden"
    >
      <a
        href="#main-content"
        onClick={(event) => {
          event.preventDefault();
          mainContentRef.current?.focus();
        }}
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded focus:bg-white focus:px-4 focus:py-3 focus:text-black focus:outline-2 focus:outline-offset-2"
      >
        Skip to main content
      </a>

      <div
        className="portfolio-scroll-progress"
        style={{ width: `${scrollProgress}%` }}
        aria-hidden="true"
      />

      {bootVisible && (
        <BootScreen
          onSkip={() => {
            setBootVisible(false);
            window.sessionStorage.setItem('vinil-boot-seen', 'true');
          }}
        />
      )}

      {welcomeOpen && (
        <WelcomeBanner
          onClose={dismissWelcome}
          onExplore={() => {
            pushPortfolioEvent('popup_cta_click', { action: 'explore_portfolio' });
            dismissWelcome();
            navigateToPage('protocols');
          }}
          onTalk={() => {
            pushPortfolioEvent('popup_cta_click', { action: 'talk_to_vini' });
            dismissWelcome();
            navigateToPage('terminal');
          }}
          onDownloadResume={() => {
            pushPortfolioEvent('popup_cta_click', { action: 'download_resume' });
            downloadResume();
          }}
        />
      )}

      {/* Fixed 3D Iron Man Arc Reactor + Articulated Iron Spider Waldoes */}
      <div
        className="fixed inset-0 z-0 transition-opacity duration-500"
        style={{ opacity: scrolledPastHero ? (isSurging ? 0.65 : 0.32) : 1 }}
      >
        <ArcReactorCanvas
          suitMode={suitMode}
          surgeNonce={surgeNonce}
          surgeIntensity={surgeIntensity}
          surgeBias={surgeBias}
          reducedMotion={reducedMotion}
          onSelectOrbitSkill={handleSelectOrbitSkill}
        />
      </div>

      {/* Subtle Stark-Parker micro-dot spatial backdrop */}
      <div
        className="stark-spider-grid pointer-events-none fixed inset-0 z-[1] opacity-75"
        aria-hidden="true"
      />

      {/* Clean 3-Zone Top Bar */}
      <TopTelemetryBar suitMode={suitMode} activePage={activePage} onNavigate={navigateToPage} />

      <button
        ref={assistantLauncherRef}
        type="button"
        onClick={handleAssistantLauncher}
        className="fixed bottom-5 right-5 z-[74] grid h-14 w-14 place-items-center rounded-full border-2 text-white shadow-xl transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-4"
        style={{
          borderColor: 'var(--suit-accent)',
          backgroundColor: 'var(--suit-surface-elevated)',
          boxShadow: '0 0 24px var(--suit-glow), inset 0 0 12px var(--suit-glow-soft)',
        }}
        aria-label={assistantVisibility === 'open' ? 'Close V.I.N.I. assistant' : assistantVisibility === 'minimized' ? 'Restore V.I.N.I. assistant' : 'Open V.I.N.I. assistant'}
        aria-expanded={assistantVisibility !== 'closed'}
        aria-controls="jarvis-panel"
      >
        <Bot className="h-6 w-6" style={{ color: 'var(--suit-accent)' }} aria-hidden="true" />
      </button>

      {assistantMounted && (
        <Suspense fallback={null}>
          <JarvisAssistant
            visibility={assistantVisibility}
            onClose={closeAssistant}
            onMinimize={() => setAssistantVisibility('minimized')}
            onRestore={() => setAssistantVisibility('open')}
            onNavigate={navigateToPage}
          />
        </Suspense>
      )}

      <main id="main-content" ref={mainContentRef} tabIndex={-1}>
        {activePage === 'hero' && (
          <>
            <HeroHudSection
              suitMode={suitMode}
              onToggleSuitMode={handleToggleSuitMode}
              reducedMotion={reducedMotion}
              onToggleReducedMotion={handleToggleReducedMotion}
              audioMuted={audioMuted}
              onToggleAudioMuted={handleToggleAudioMuted}
              onJumpToSection={navigateToPage}
            />
            <AvengersAssembly />
          </>
        )}

        {activePage === 'terminal' && (
          <JarvisTerminal
            onReactorSurge={(intensity) => triggerReactorSurge(intensity, { x: -0.3, y: 0 })}
            onNavigateFromTerminal={handleNavigateFromTerminal}
            externalPrompt={externalTerminalPrompt}
          />
        )}

        {activePage === 'protocols' && (
          <DeployedProtocols
            selectedProtocolId={selectedProtocolId}
            onSelectProtocol={handleSelectProtocol}
            onAskJarvisAboutProtocol={handleAskJarvisAboutProtocol}
          />
        )}

        {activePage === 'skills' && (
          <CombatCapabilities
            highlightedOrbitSkill={highlightedOrbitSkill}
            onReactorSurge={(intensity) => triggerReactorSurge(intensity, { x: 0.35, y: 0.15 })}
          />
        )}

        {activePage === 'experience' && <ExperienceAndCredentials />}

        {activePage === 'contact' && (
          <CommunicationsHub
            onReactorSurge={(intensity) => triggerReactorSurge(intensity, { x: 0.3, y: -0.2 })}
            onNotify={notify}
          />
        )}
      </main>

      {toast && (
        <div
          key={toast.id}
          role="status"
          aria-live="polite"
          aria-atomic="true"
          className="hud-toast fixed bottom-4 right-4 z-[70] flex w-[min(24rem,calc(100vw-2rem))] items-start gap-3 border p-4 shadow-2xl sm:bottom-6 sm:right-6"
          style={{
            borderColor: 'var(--suit-primary)',
            backgroundColor: 'var(--suit-surface-elevated)',
            boxShadow: '0 12px 36px rgba(0, 0, 0, 0.55), 0 0 22px var(--suit-glow-soft)',
          }}
        >
          <Check
            className="mt-0.5 h-4 w-4 shrink-0"
            style={{ color: 'var(--suit-secondary)' }}
            aria-hidden="true"
          />
          <p className="min-w-0 flex-1 text-sm leading-relaxed text-white">{toast.message}</p>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
            className="shrink-0 p-0.5 text-slate-400 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
