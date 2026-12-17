import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Download, MessageCircle, X } from 'lucide-react';

interface BootScreenProps {
  onSkip: () => void;
}

export function BootScreen({ onSkip }: BootScreenProps) {
  return (
    <div className="boot-screen" role="status" aria-live="polite">
      <div className="boot-core" aria-hidden="true">
        <span className="boot-ring boot-ring-one" />
        <span className="boot-ring boot-ring-two" />
        <span className="boot-core-mark">VN</span>
      </div>
      <p className="font-mono-hud text-xs tracking-[0.18em] text-slate-300">
        INITIALIZING PORTFOLIO... LOADING PROJECTS... READY
      </p>
      <button type="button" onClick={onSkip} className="boot-skip">
        Skip
      </button>
    </div>
  );
}

interface WelcomeBannerProps {
  onClose: () => void;
  onExplore: () => void;
  onTalk: () => void;
  onDownloadResume: () => void;
}

export function WelcomeBanner({
  onClose,
  onExplore,
  onTalk,
  onDownloadResume,
}: WelcomeBannerProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const [visitorName, setVisitorName] = useState(
    () => sessionStorage.getItem('vinil-visitor-name') || ''
  );

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const dialog = dialogRef.current;
    dialog?.querySelector<HTMLInputElement>('input')?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
        return;
      }
      if (event.key !== 'Tab' || !dialog) return;

      const focusable = Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'button:not([disabled]), input:not([disabled]), a[href]'
        )
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  const saveName = (name: string) => {
    setVisitorName(name);
    sessionStorage.setItem('vinil-visitor-name', name);
  };

  const greeting = (() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  })();

  return (
    <div className="welcome-backdrop" role="presentation">
      <div
        ref={dialogRef}
        className="welcome-banner"
        role="dialog"
        aria-modal="true"
        aria-labelledby="welcome-title"
        aria-describedby="welcome-description"
      >
        <button type="button" className="welcome-close" onClick={onClose} aria-label="Close welcome banner">
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        <div className="welcome-visual" aria-hidden="true">
          <div className="welcome-orbit welcome-orbit-outer" />
          <div className="welcome-orbit welcome-orbit-inner" />
          <div className="welcome-hex">
            <span>VN</span>
          </div>
          <i className="welcome-particle welcome-particle-one" />
          <i className="welcome-particle welcome-particle-two" />
          <i className="welcome-particle welcome-particle-three" />
        </div>

        <div className="welcome-copy">
          <p className="font-mono-hud text-[11px] font-bold tracking-[0.16em]" style={{ color: 'var(--suit-secondary)' }}>
            // WELCOME SIGNAL
          </p>
          <div className="welcome-status">
            <span aria-hidden="true" />
            Open to opportunities
          </div>
          <h2 id="welcome-title" className="font-display">
            {greeting}{visitorName.trim() ? `, ${visitorName.trim()}` : ''}.
          </h2>
          <p id="welcome-description">
            Explore Vinil's work across front-end engineering, digital analytics and business intelligence.
          </p>

          <label className="welcome-name-field">
            <span>What should I call you?</span>
            <input
              type="text"
              value={visitorName}
              onChange={(event) => saveName(event.target.value)}
              maxLength={40}
              placeholder="Optional"
            />
          </label>

          <div className="welcome-actions">
            <button type="button" className="welcome-primary" onClick={onExplore}>
              Explore portfolio <ArrowRight className="h-4 w-4" />
            </button>
            <button type="button" className="welcome-secondary" onClick={onTalk}>
              <MessageCircle className="h-4 w-4" /> Talk to V.I.N.I.
            </button>
            <button type="button" className="welcome-secondary" onClick={onDownloadResume}>
              <Download className="h-4 w-4" /> Download resume
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
