import { ArrowDownRight, Github, Pause, Play, Shield, Terminal, Volume2, VolumeX } from 'lucide-react';
import { PERSONAL_INFO } from '../data/portfolioData';
import { getSuitTheme, SuitMode } from '../utils/suitTheme';
import { SpiderWebRadialOverlay } from './HudBrackets';

interface HeroHudSectionProps {
  suitMode: SuitMode;
  onToggleSuitMode: () => void;
  reducedMotion: boolean;
  onToggleReducedMotion: () => void;
  audioMuted: boolean;
  onToggleAudioMuted: () => void;
  onJumpToSection: (sectionId: string) => void;
}

export function HeroHudSection({
  suitMode,
  onToggleSuitMode,
  reducedMotion,
  onToggleReducedMotion,
  audioMuted,
  onToggleAudioMuted,
  onJumpToSection,
}: HeroHudSectionProps) {
  const theme = getSuitTheme(suitMode);

  return (
    <section
      id="hero"
      className="relative z-10 mx-auto flex min-h-screen max-w-[1360px] flex-col justify-between px-4 pt-24 pb-10 sm:px-8"
    >
      {/* Subtle Spider-web radial accent anchored behind top-left stage */}
      <SpiderWebRadialOverlay
        className="absolute -top-10 -left-24 h-[440px] w-[440px] opacity-[0.07]"
      />

      {/* Compact Workspace Suit Control Strip (placed inside Hero, keeping Top Bar razor clean) */}
      <div
        className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-b pb-3"
        style={{ borderColor: 'var(--suit-border)' }}
      >
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onToggleAudioMuted}
            data-testid="audio-mute-toggle"
            aria-pressed={!audioMuted}
            aria-label={audioMuted ? 'Unmute UI sound effects' : 'Mute UI sound effects'}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono-hud text-slate-300 border hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
            style={{
              borderColor: 'var(--suit-border)',
              backgroundColor: 'rgba(10, 12, 22, 0.72)',
            }}
          >
            {audioMuted ? (
              <VolumeX className="h-3.5 w-3.5 text-slate-500" />
            ) : (
              <Volume2 className="h-3.5 w-3.5" style={{ color: 'var(--suit-accent)' }} />
            )}
            <span>{audioMuted ? 'Audio: Muted' : 'Audio: ON'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleReducedMotion}
            aria-pressed={reducedMotion}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono-hud text-slate-300 border hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
            style={{
              borderColor: 'var(--suit-border)',
              backgroundColor: 'rgba(10, 12, 22, 0.72)',
            }}
          >
            {reducedMotion ? (
              <Play className="h-3.5 w-3.5" style={{ color: 'var(--suit-secondary)' }} />
            ) : (
              <Pause className="h-3.5 w-3.5" style={{ color: 'var(--suit-accent)' }} />
            )}
            <span>{reducedMotion ? 'Resume 3D' : 'Pause 3D'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleSuitMode}
            data-testid="suit-mode-toggle"
            aria-label={`Switch suit mode, currently ${theme.label}`}
            className="armor-button-chamfer inline-flex items-center gap-2 px-4 py-1.5 text-xs font-display font-bold tracking-wider border transition-colors cursor-pointer whitespace-nowrap shrink-0"
            style={{
              borderColor: 'var(--suit-secondary)',
              backgroundColor: 'var(--suit-glow-soft)',
              color: '#FFFFFF',
            }}
          >
            <Shield className="h-3.5 w-3.5" style={{ color: 'var(--suit-secondary)' }} />
            <span>Suit: {theme.shortLabel}</span>
          </button>
        </div>
      </div>

      {/* Main Split Stage: Unboxed Editorial Left + Unobstructed 3D Reactor & Spider Waldoes Right */}
      <div className="relative z-10 my-auto grid grid-cols-1 items-center gap-8 py-10 lg:grid-cols-12">
        <div className="lg:col-span-5 bg-[#07080F]/85 border border-white/10 p-5 sm:p-6 lg:bg-transparent lg:border-0 lg:p-0">
          <p className="font-mono-hud text-xs tracking-wide text-slate-300">
            {PERSONAL_INFO.location} <span className="text-slate-600 mx-1.5">/</span> {PERSONAL_INFO.experience} Experience{' '}
            <span className="text-slate-600 mx-1.5">/</span> {PERSONAL_INFO.currentCompany}
          </p>

          <h1 className="mt-4 font-display text-5xl font-bold tracking-tight text-white sm:text-6xl xl:text-[64px] [text-wrap:balance]">
            Vinil{' '}
            <span style={{ color: 'var(--suit-primary)' }}>
              Nagaraj
            </span>
          </h1>

          {/* Stark-Parker hairline accent */}
          <div className="mt-4 flex items-center gap-2" aria-hidden="true">
            <span className="h-0.5 w-16" style={{ backgroundColor: 'var(--suit-primary)' }} />
            <span className="h-0.5 w-8" style={{ backgroundColor: 'var(--suit-secondary)' }} />
            <span className="h-0.5 w-4" style={{ backgroundColor: 'var(--suit-accent)' }} />
          </div>

          <p
            className="mt-5 font-display text-base sm:text-lg font-semibold tracking-wide"
            style={{ color: 'var(--suit-secondary)' }}
          >
            {PERSONAL_INFO.roles.join(' · ')}
          </p>

          <p className="mt-4 max-w-lg text-base sm:text-lg leading-relaxed text-slate-100">
            {PERSONAL_INFO.tagline}
          </p>

          <p className="mt-3 max-w-lg text-sm sm:text-[15px] leading-relaxed text-slate-300">
            {PERSONAL_INFO.missionStatement}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a
              href="/terminal"
              onClick={(event) => {
                event.preventDefault();
                onJumpToSection('terminal');
              }}
              className="armor-button-chamfer inline-flex items-center gap-2.5 px-6 py-3 text-sm font-display font-bold tracking-wider transition-transform hover:-translate-y-0.5 cursor-pointer whitespace-nowrap shrink-0"
              style={{
                backgroundColor: 'var(--suit-primary)',
                color: 'var(--suit-on-primary)',
                boxShadow: '0 8px 28px -6px var(--suit-glow)',
              }}
            >
              <Terminal className="h-4 w-4" />
              <span>Ask Web-Sense AI</span>
            </a>

            <a
              href="/protocols"
              onClick={(event) => {
                event.preventDefault();
                onJumpToSection('protocols');
              }}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-display font-semibold tracking-wide text-white border transition-colors hover:bg-white/5 cursor-pointer whitespace-nowrap shrink-0"
              style={{ borderColor: 'var(--suit-border-strong)' }}
            >
              <span>View Projects</span>
              <ArrowDownRight className="h-4 w-4" style={{ color: 'var(--suit-secondary)' }} />
            </a>
            <a
              href={PERSONAL_INFO.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-display font-semibold tracking-wide text-white border transition-colors hover:bg-white/5 whitespace-nowrap"
              style={{ borderColor: 'var(--suit-border-strong)' }}
            >
              <Github className="h-4 w-4" style={{ color: 'var(--suit-secondary)' }} />
              <span>GitHub Profile</span>
            </a>
          </div>

          <p className="mt-4 font-mono-hud text-[11px] tracking-wide text-slate-400">
            Interactive 3D Core · Move pointer to tilt reactor or click any orbiting skill node
          </p>
        </div>

        {/* Right 7 cols intentionally 100% open for the 3D Iron Man Arc Reactor + Iron Spider Waldoes */}
        <div className="hidden lg:block lg:col-span-7 min-h-[380px] pointer-events-none" aria-hidden="true" />
      </div>

      {/* Bottom Full-Width Architectural Proof Metrics (Zero boxed clutter) */}
      <div
        className="relative z-10 grid grid-cols-2 border-y sm:grid-cols-4 sm:divide-x"
        style={{
          borderColor: 'var(--suit-border)',
          backgroundColor: 'rgba(10, 12, 22, 0.72)',
        }}
      >
        {[
          { value: '300+', label: 'Tracking Events', sub: 'GTM & Analytics Tags' },
          { value: '50+', label: 'React Components', sub: 'Enterprise UI Architecture' },
          { value: '15+', label: 'Power BI Dashboards', sub: 'Executive Intelligence' },
          { value: '98%', label: 'Arc Reactor & Web-Fluid', sub: 'Adobe Analytics: Learning' },
        ].map((metric) => (
          <div
            key={metric.label}
            className="px-4 py-4 sm:px-6"
            style={{ borderColor: 'var(--suit-border)' }}
          >
            <div
              className="font-display text-2xl font-bold sm:text-3xl tabular-nums"
              style={{ color: 'var(--suit-primary)' }}
            >
              {metric.value}
            </div>
            <div className="mt-1 text-xs font-semibold text-white">{metric.label}</div>
            <div className="text-[11px] text-slate-400">{metric.sub}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
