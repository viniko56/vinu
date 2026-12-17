import { FormEvent, useState } from 'react';
import { Calendar, Check, Copy, Download, ExternalLink, Github, Mail, X } from 'lucide-react';
import { generateResumeText, PERSONAL_INFO } from '../data/portfolioData';
import { SpiderWebRadialOverlay } from './HudBrackets';

interface CommunicationsHubProps {
  onReactorSurge?: (intensity?: number) => void;
  onNotify?: (message: string) => void;
}

export function CommunicationsHub({ onReactorSurge, onNotify }: CommunicationsHubProps) {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [resumeDownloaded, setResumeDownloaded] = useState(false);
  const [scheduleOpen, setScheduleOpen] = useState(false);

  const [recruiterName, setRecruiterName] = useState('');
  const [recruiterEmail, setRecruiterEmail] = useState('');
  const [companyRole, setCompanyRole] = useState('');
  const [preferredSlot, setPreferredSlot] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [scheduledConfirmation, setScheduledConfirmation] = useState<string | null>(null);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PERSONAL_INFO.email);
    } catch {
      onNotify?.('Could not copy the email address. Please select it and copy manually.');
      return;
    }
    setCopiedEmail(true);
    onReactorSurge?.(1.1);
    onNotify?.('Email address copied to clipboard.');
    window.setTimeout(() => setCopiedEmail(false), 2200);
  };

  const handleDownloadResume = () => {
    const content = generateResumeText();
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Vinil_Nagaraj_Resume.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setResumeDownloaded(true);
    onReactorSurge?.(1.2);
    onNotify?.('Resume downloaded.');
    window.setTimeout(() => setResumeDownloaded(false), 2600);
  };

  const handleScheduleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!recruiterName.trim() || !recruiterEmail.trim() || !preferredSlot.trim()) {
      setFormError('Please provide your name, email address, and preferred date/time.');
      return;
    }
    if (!recruiterEmail.includes('@')) {
      setFormError('Please enter a valid email address.');
      return;
    }
    setFormError(null);
    onReactorSurge?.(1.3);
    setScheduledConfirmation(
      `Your interview request is ready. Open your email client below to send it to ${PERSONAL_INFO.email}.`
    );
    onNotify?.('Interview request prepared. Open your email client to send it.');
  };

  return (
    <footer id="contact" className="relative z-10 mx-auto max-w-[1360px] px-4 pt-10 pb-16 sm:px-8">
      <div className="armor-chamfer stark-surface-elevated relative overflow-hidden p-6 sm:p-10">
        <SpiderWebRadialOverlay className="absolute -right-24 -top-24 h-80 w-80 opacity-[0.07]" />

        <div className="relative z-10 flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="font-mono-hud text-xs font-medium tracking-wide" style={{ color: 'var(--suit-secondary)' }}>
              Direct Recruitment Channels
            </p>
            <h2 className="mt-1 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Communications Hub
            </h2>
            <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-slate-300">
              Ready to deploy Digital Analytics Engineering, Front-End ReactJS Architecture, and Power BI Intelligence for your team.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3 font-mono-hud text-xs text-slate-300">
              <span>{PERSONAL_INFO.email}</span>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center gap-1 px-2.5 py-0.5 border border-slate-700 hover:border-slate-500 text-slate-200 cursor-pointer"
                aria-label="Copy email address"
              >
                {copiedEmail ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                <span>{copiedEmail ? 'Copied' : 'Copy'}</span>
              </button>
              <span className="text-slate-600">·</span>
              <span>{PERSONAL_INFO.location}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <a
              href={PERSONAL_INFO.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 text-xs font-display font-bold tracking-wider text-white border transition-colors hover:bg-white/5 whitespace-nowrap"
              style={{ borderColor: 'var(--suit-primary)' }}
            >
              <span>LinkedIn</span>
              <ExternalLink className="h-3.5 w-3.5" style={{ color: 'var(--suit-primary)' }} />
            </a>

            <a
              href={PERSONAL_INFO.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 text-xs font-display font-bold tracking-wider text-white border transition-colors hover:bg-white/5 whitespace-nowrap"
              style={{ borderColor: 'var(--suit-border-strong)' }}
            >
              <Github className="h-3.5 w-3.5" style={{ color: 'var(--suit-secondary)' }} />
              <span>GitHub</span>
            </a>

            <a
              href={`mailto:${PERSONAL_INFO.email}?subject=Opportunity%20for%20Vinil%20Nagaraj`}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 text-xs font-display font-bold tracking-wider text-white border transition-colors hover:bg-white/5 whitespace-nowrap"
              style={{ borderColor: 'var(--suit-secondary)' }}
            >
              <Mail className="h-3.5 w-3.5" style={{ color: 'var(--suit-secondary)' }} />
              <span>Email</span>
            </a>

            <button
              type="button"
              onClick={handleDownloadResume}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 text-xs font-display font-bold tracking-wider text-white border transition-colors hover:bg-white/5 cursor-pointer whitespace-nowrap"
              style={{ borderColor: 'var(--suit-border-strong)' }}
            >
              <Download className="h-3.5 w-3.5" style={{ color: 'var(--suit-primary)' }} />
              <span>{resumeDownloaded ? 'Resume Downloaded' : 'Download Resume'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setScheduleOpen(true);
                setScheduledConfirmation(null);
                setFormError(null);
                onReactorSurge?.(1.18);
              }}
              className="armor-button-chamfer inline-flex items-center justify-center gap-2 px-5 py-3 text-xs font-display font-bold tracking-wider transition-transform hover:-translate-y-0.5 cursor-pointer whitespace-nowrap"
              style={{ backgroundColor: 'var(--suit-primary)', color: 'var(--suit-on-primary)' }}
            >
              <Calendar className="h-3.5 w-3.5" />
              <span>Schedule Interview</span>
            </button>
          </div>
        </div>
      </div>

      {/* Interview Scheduling Modal */}
      {scheduleOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="schedule-modal-title"
        >
          <div className="armor-chamfer stark-surface-elevated relative w-full max-w-lg p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4 border-b pb-3" style={{ borderColor: 'var(--suit-border)' }}>
              <div>
                <div className="font-mono-hud text-xs" style={{ color: 'var(--suit-secondary)' }}>
                  J.A.R.V.I.S. Scheduler
                </div>
                <h3 id="schedule-modal-title" className="mt-1 font-display text-xl font-bold text-white">
                  Schedule Interview with Vinil Nagaraj
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setScheduleOpen(false)}
                aria-label="Close interview scheduler"
                className="p-1.5 text-slate-300 hover:text-white border border-slate-700 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {scheduledConfirmation ? (
              <div className="mt-5 space-y-4">
                <p className="text-sm leading-relaxed text-slate-100">{scheduledConfirmation}</p>
                <div className="flex flex-wrap gap-3">
                  <a
                    href={`mailto:${PERSONAL_INFO.email}?subject=${encodeURIComponent(
                      `Interview Request from ${recruiterName} (${companyRole || 'Recruitment'})`
                    )}&body=${encodeURIComponent(
                      `Hi Vinil,\n\nI would like to schedule an interview.\nPreferred Slot: ${preferredSlot}\nReply Email: ${recruiterEmail}\n\nBest regards,\n${recruiterName}`
                    )}`}
                    className="armor-button-chamfer inline-flex items-center gap-2 px-4 py-2 text-xs font-display font-bold"
                    style={{ backgroundColor: 'var(--suit-primary)', color: 'var(--suit-on-primary)' }}
                  >
                    <Mail className="h-3.5 w-3.5" />
                    <span>Open Email Client</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setScheduleOpen(false)}
                    className="px-4 py-2 text-xs font-mono-hud text-slate-200 border border-slate-700 cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleScheduleSubmit} className="mt-5 space-y-4">
                <div>
                  <label htmlFor="recruiter-name" className="block font-mono-hud text-xs text-slate-300">
                    Your Name *
                  </label>
                  <input
                    id="recruiter-name"
                    type="text"
                    value={recruiterName}
                    onChange={(e) => setRecruiterName(e.target.value)}
                    placeholder="Alex Mercer"
                    className="mt-1 w-full px-3 py-2 text-sm text-white border border-slate-700 bg-slate-950/90 focus:outline-none focus:border-cyan-400"
                  />
                </div>

                <div>
                  <label htmlFor="recruiter-email" className="block font-mono-hud text-xs text-slate-300">
                    Work Email *
                  </label>
                  <input
                    id="recruiter-email"
                    type="email"
                    value={recruiterEmail}
                    onChange={(e) => setRecruiterEmail(e.target.value)}
                    placeholder="alex@company.com"
                    className="mt-1 w-full px-3 py-2 text-sm text-white border border-slate-700 bg-slate-950/90 focus:outline-none focus:border-cyan-400"
                  />
                </div>

                <div>
                  <label htmlFor="company-role" className="block font-mono-hud text-xs text-slate-300">
                    Company &amp; Role
                  </label>
                  <input
                    id="company-role"
                    type="text"
                    value={companyRole}
                    onChange={(e) => setCompanyRole(e.target.value)}
                    placeholder="Senior Digital Analytics Engineer"
                    className="mt-1 w-full px-3 py-2 text-sm text-white border border-slate-700 bg-slate-950/90 focus:outline-none focus:border-cyan-400"
                  />
                </div>

                <div>
                  <label htmlFor="preferred-slot" className="block font-mono-hud text-xs text-slate-300">
                    Preferred Date &amp; Timezone *
                  </label>
                  <input
                    id="preferred-slot"
                    type="text"
                    value={preferredSlot}
                    onChange={(e) => setPreferredSlot(e.target.value)}
                    placeholder="Thursday 14:00 UTC / IST"
                    className="mt-1 w-full px-3 py-2 text-sm text-white border border-slate-700 bg-slate-950/90 focus:outline-none focus:border-cyan-400"
                  />
                </div>

                {formError && (
                  <p role="alert" className="font-mono-hud text-xs text-red-400">
                    {formError}
                  </p>
                )}

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setScheduleOpen(false)}
                    className="px-4 py-2 text-xs font-mono-hud text-slate-300 border border-slate-700 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="armor-button-chamfer px-5 py-2 text-xs font-display font-bold tracking-wider cursor-pointer"
                    style={{ backgroundColor: 'var(--suit-primary)', color: 'var(--suit-on-primary)' }}
                  >
                    Confirm Briefing Slot
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </footer>
  );
}
