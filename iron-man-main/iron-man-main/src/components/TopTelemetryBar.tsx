import { getSuitTheme, SuitMode } from '../utils/suitTheme';
import { StarkSpiderCrestIcon } from './HudBrackets';
import { Github, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { PERSONAL_INFO } from '../data/portfolioData';

interface TopTelemetryBarProps {
  suitMode: SuitMode;
  activePage: string;
  onNavigate: (pageId: string) => void;
}

export function TopTelemetryBar({ suitMode, activePage, onNavigate }: TopTelemetryBarProps) {
  const theme = getSuitTheme(suitMode);
  const [menuOpen, setMenuOpen] = useState(false);
  const items = [
    { id: 'hero', label: 'Overview' },
    { id: 'terminal', label: 'Web-Sense AI' },
    { id: 'protocols', label: 'Projects' },
    { id: 'skills', label: 'Capabilities' },
    { id: 'experience', label: 'Experience' },
  ];

  return (
    <header
      className="fixed top-0 left-0 right-0 z-40 border-b"
      style={{
        backgroundColor: 'rgba(7, 8, 15, 0.94)',
        borderColor: 'var(--suit-border)',
      }}
    >
      <div className="mx-auto flex h-16 max-w-[1360px] items-center justify-between gap-8 px-4 sm:px-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="/"
          onClick={(event) => {
            event.preventDefault();
            onNavigate('hero');
          }}
          className="flex items-center gap-2.5 text-left cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2"
          aria-label={`Vinil Nagaraj — ${theme.label}`}
        >
          <StarkSpiderCrestIcon className="h-7 w-7 shrink-0" />
          <span className="font-display text-base sm:text-lg font-bold tracking-wide text-white whitespace-nowrap shrink-0">
            Vinil Nagaraj
          </span>
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300">
          {items.map((item) => (
            <a
              key={item.id}
              href={item.id === 'hero' ? '/' : `/${item.id}`}
              onClick={(event) => {
                event.preventDefault();
                onNavigate(item.id);
              }}
              className="hover:text-white underline-offset-8 hover:underline transition-colors cursor-pointer whitespace-nowrap shrink-0"
              style={{ textDecorationColor: 'var(--suit-primary)' }}
              aria-current={activePage === item.id ? 'page' : undefined}
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="shrink-0 flex items-center gap-2">
          <a
            href={PERSONAL_INFO.github}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Visit GitHub profile"
            className="inline-flex h-9 items-center gap-2 border px-2.5 text-xs font-medium text-slate-200 transition-colors hover:text-white"
            style={{ borderColor: 'var(--suit-border)' }}
          >
            <Github className="h-4 w-4" />
            <span className="hidden lg:inline">GitHub</span>
          </a>
          <a
            href="/contact"
            onClick={(event) => {
              event.preventDefault();
              onNavigate('contact');
            }}
            className="armor-button-chamfer hidden lg:inline-flex px-5 py-2 text-xs font-display font-bold tracking-wider transition-transform hover:-translate-y-0.5 cursor-pointer whitespace-nowrap shrink-0"
            style={{
              backgroundColor: 'var(--suit-primary)',
              color: 'var(--suit-on-primary)',
            }}
          >
            Contact
          </a>
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            className="md:hidden flex h-9 w-9 items-center justify-center border text-slate-200"
            style={{ borderColor: 'var(--suit-border)' }}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>
      {menuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden absolute top-16 left-0 right-0 border-b px-4 py-3"
          style={{ borderColor: 'var(--suit-border)', backgroundColor: 'rgba(7, 8, 15, 0.98)' }}
        >
          <div className="grid grid-cols-2 gap-2">
            {[...items, { id: 'contact', label: 'Contact' }].map((item) => (
              <a
                key={item.id}
                href={item.id === 'hero' ? '/' : `/${item.id}`}
                onClick={(event) => {
                  event.preventDefault();
                  onNavigate(item.id);
                  setMenuOpen(false);
                }}
                className="border px-3 py-2 text-left text-sm font-medium"
                style={{
                  borderColor: activePage === item.id ? 'var(--suit-primary)' : 'var(--suit-border)',
                  color: activePage === item.id ? 'var(--suit-primary)' : '#CBD5E1',
                }}
              >
                {item.label}
              </a>
            ))}
            <a
              href={PERSONAL_INFO.github}
              target="_blank"
              rel="noopener noreferrer"
              className="col-span-2 inline-flex items-center gap-2 border px-3 py-2 text-sm font-medium text-slate-200"
              style={{ borderColor: 'var(--suit-border)' }}
            >
              <Github className="h-4 w-4" />
              GitHub Profile
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
