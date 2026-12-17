import { Award, BadgeCheck, Briefcase } from 'lucide-react';
import {
  ACHIEVEMENTS,
  CERTIFICATIONS,
  EXPERIENCE_TIMELINE,
} from '../data/portfolioData';
import { SpiderWebRadialOverlay } from './HudBrackets';

export function ExperienceAndCredentials() {
  return (
    <section id="experience" className="relative z-10 mx-auto max-w-[1360px] px-4 py-16 sm:px-8">
      <SpiderWebRadialOverlay className="absolute -right-20 top-8 h-72 w-72 opacity-[0.05]" />
      <div className="mb-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[
          { label: 'Career Milestones', value: EXPERIENCE_TIMELINE.length },
          { label: 'Certifications', value: CERTIFICATIONS.length },
          { label: 'Recognitions', value: ACHIEVEMENTS.length },
        ].map((metric) => (
          <div
            key={metric.label}
            className="stark-surface border p-4"
            style={{ borderColor: 'var(--suit-border)' }}
          >
            <div className="font-mono-hud text-[11px] text-slate-400">{metric.label}</div>
            <div className="mt-1 font-display text-2xl font-bold" style={{ color: 'var(--suit-primary)' }}>
              {metric.value}
            </div>
          </div>
        ))}
      </div>

      {/* Experience Timeline */}
      <div>
        <div className="border-b pb-5" style={{ borderColor: 'var(--suit-border)' }}>
          <p className="font-mono-hud text-xs font-medium tracking-wide" style={{ color: 'var(--suit-secondary)' }}>
            Career Deployment Record
          </p>
          <h2 className="mt-1 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Experience Timeline
          </h2>
        </div>

        <div className="relative mt-8 pl-6 sm:pl-10">
          {/* Web-gold spine rail */}
          <div
            className="absolute top-2 bottom-2 left-2 sm:left-4 w-px"
            style={{
              background:
                'linear-gradient(180deg, var(--suit-primary), var(--suit-secondary), transparent)',
            }}
            aria-hidden="true"
          />

          {EXPERIENCE_TIMELINE.map((item) => (
            <div key={`${item.company}-${item.period}`} className="armor-chamfer stark-surface-elevated relative p-6 sm:p-8">
              <span
                className="absolute -left-[22px] sm:-left-[30px] top-8 h-3.5 w-3.5 rotate-45 border-2 bg-[#07080F]"
                style={{ borderColor: 'var(--suit-primary)' }}
                aria-hidden="true"
              />

              <div className="flex flex-wrap items-start justify-between gap-4 border-b pb-4" style={{ borderColor: 'var(--suit-border)' }}>
                <div className="flex items-center gap-3.5">
                  <div
                    className="flex h-10 w-10 items-center justify-center border"
                    style={{
                      borderColor: 'var(--suit-secondary)',
                      backgroundColor: 'var(--suit-glow-soft)',
                    }}
                  >
                    <Briefcase className="h-5 w-5" style={{ color: 'var(--suit-primary)' }} />
                  </div>
                  <div>
                    <h3 className="font-display text-xl font-bold text-white sm:text-2xl">
                      {item.company} — {item.role}
                    </h3>
                    <div className="font-mono-hud text-xs text-slate-300">
                      {item.location} · {item.duration}
                    </div>
                  </div>
                </div>

                <div
                  className="font-mono-hud text-xs font-semibold"
                  style={{ color: 'var(--suit-secondary)' }}
                >
                  {item.period}
                </div>
              </div>

              <ul className="mt-6 grid grid-cols-1 gap-3.5 md:grid-cols-2">
                {item.highlights.map((highlight) => (
                  <li
                    key={highlight}
                    className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-200"
                  >
                    <span style={{ color: 'var(--suit-primary)' }} aria-hidden="true">
                      ▸
                    </span>
                    <span>{highlight}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Certifications & Achievements Clean Split */}
      <div className="mt-16 grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Certifications as Clean Architectural Rows */}
        <div id="certifications" className="lg:col-span-7">
          <p className="font-mono-hud text-xs font-medium tracking-wide" style={{ color: 'var(--suit-secondary)' }}>
            Verified Accreditations
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Certifications
          </h2>

          <div
            className="mt-6 stark-surface divide-y"
            style={{ borderColor: 'var(--suit-border)' }}
          >
            {CERTIFICATIONS.map((cert) => (
              <div
                key={cert.id}
                className="flex items-start justify-between gap-4 p-5"
                style={{ borderColor: 'var(--suit-border)' }}
              >
                <div className="flex items-start gap-3.5">
                  <BadgeCheck
                    className="mt-0.5 h-5 w-5 shrink-0"
                    style={{ color: 'var(--suit-primary)' }}
                  />
                  <div>
                    <h3 className="font-display text-base font-bold text-white">{cert.title}</h3>
                    <p className="mt-1 text-xs text-slate-300">{cert.focus}</p>
                  </div>
                </div>
                <span className="font-mono-hud text-xs text-slate-400 whitespace-nowrap shrink-0">
                  {cert.issuer}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Achievements */}
        <div id="awards" className="lg:col-span-5">
          <p className="font-mono-hud text-xs font-medium tracking-wide" style={{ color: 'var(--suit-secondary)' }}>
            Recognition &amp; Honors
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Achievements
          </h2>

          <div className="mt-6 space-y-4">
            {ACHIEVEMENTS.map((award, idx) => (
              <div
                key={award.id}
                className="armor-chamfer stark-surface-elevated p-5 transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div className="flex items-start gap-3.5">
                  <div
                    className="flex h-10 w-10 shrink-0 items-center justify-center border"
                    style={{
                      borderColor: 'var(--suit-secondary)',
                      backgroundColor: 'rgba(255, 215, 0, 0.08)',
                    }}
                  >
                    <Award className="h-5 w-5" style={{ color: 'var(--suit-secondary)' }} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-display text-base font-bold text-white">
                        {award.title}
                      </h3>
                      <span className="font-mono-hud text-[11px] text-slate-400 tabular-nums">
                        0{idx + 1}
                      </span>
                    </div>
                    <div className="font-mono-hud text-[11px]" style={{ color: 'var(--suit-primary)' }}>
                      {award.issuer}
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                      {award.summary}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
