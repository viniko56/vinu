import { useState } from 'react';
import {
  CAPABILITY_SKILLS,
  OrbitSkillNode,
  SKILL_CATEGORIES,
  SkillCategory,
} from '../data/portfolioData';
import { SpiderWebRadialOverlay } from './HudBrackets';

interface CombatCapabilitiesProps {
  highlightedOrbitSkill: OrbitSkillNode | null;
  onReactorSurge?: (intensity?: number) => void;
}

export function CombatCapabilities({
  highlightedOrbitSkill,
  onReactorSurge,
}: CombatCapabilitiesProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | SkillCategory>('All');

  const visibleSkills =
    selectedCategory === 'All'
      ? CAPABILITY_SKILLS
      : CAPABILITY_SKILLS.filter((s) => s.category === selectedCategory);
  const filterOptions = ['All', ...SKILL_CATEGORIES] as const;

  return (
    <section id="skills" className="relative z-10 mx-auto max-w-[1360px] px-4 py-16 sm:px-8">
      <SpiderWebRadialOverlay className="absolute -right-20 top-8 h-72 w-72 opacity-[0.05]" />
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b pb-5" style={{ borderColor: 'var(--suit-border)' }}>
        <div>
          <p className="font-mono-hud text-xs font-medium tracking-wide" style={{ color: 'var(--suit-secondary)' }}>
            Engineering &amp; Analytics Proficiency Matrix
          </p>
          <h2 className="mt-1 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Combat &amp; Tech Capabilities
          </h2>
        </div>

      </div>

      <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5" role="group" aria-label="Filter capabilities by domain">
        {filterOptions.map((category) => {
          const active = selectedCategory === category;
          const count =
            category === 'All'
              ? CAPABILITY_SKILLS.length
              : CAPABILITY_SKILLS.filter((skill) => skill.category === category).length;
          return (
            <button
              key={category}
              type="button"
              onClick={() => {
                setSelectedCategory(category);
                onReactorSurge?.(1.1);
              }}
              aria-pressed={active}
              className="border p-3 text-left transition-colors hover:bg-white/5 cursor-pointer"
              style={{
                borderColor: active ? 'var(--suit-primary)' : 'var(--suit-border)',
                backgroundColor: active ? 'var(--suit-glow-soft)' : 'rgba(10, 12, 22, 0.72)',
              }}
            >
              <span className="block font-mono-hud text-[10px] text-slate-400">
                {category === 'All' ? 'ALL DOMAINS' : category.toUpperCase()}
              </span>
              <span className="mt-1 block font-display text-xl font-bold text-white">{count}</span>
              <span className="text-[11px] text-slate-400">capabilities</span>
            </button>
          );
        })}
      </div>

      {/* Selected 3D Orbit Node Banner */}
      {highlightedOrbitSkill && (
        <div className="armor-chamfer stark-surface-elevated mb-8 flex flex-wrap items-center justify-between gap-4 p-5 sm:px-7">
          <div>
            <div className="font-mono-hud text-xs" style={{ color: 'var(--suit-secondary)' }}>
              Selected 3D Orbit Node · {highlightedOrbitSkill.category}
            </div>
            <div className="mt-1 font-display text-xl font-bold text-white">
              {highlightedOrbitSkill.name} ({highlightedOrbitSkill.shortCode})
            </div>
          </div>
          <p className="max-w-xl text-sm text-slate-200">{highlightedOrbitSkill.summary}</p>
        </div>
      )}

      {/* Open Architectural 3-Column Power Gauge Matrix (Zero Box Clutter) */}
      <div
        className="stark-surface grid grid-cols-1 gap-x-8 gap-y-6 p-6 sm:grid-cols-2 lg:grid-cols-3 sm:p-8"
      >
        {visibleSkills.map((skill) => {
          const isHighlighted =
            highlightedOrbitSkill &&
            skill.name.toLowerCase() === highlightedOrbitSkill.name.toLowerCase();

          return (
            <div
              key={skill.name}
              className="border-b pb-4 transition-colors"
              style={{
                borderColor: isHighlighted ? 'var(--suit-primary)' : 'rgba(255, 255, 255, 0.08)',
              }}
            >
              <div className="flex items-baseline justify-between gap-2">
                <div className="flex items-baseline gap-2">
                  <span className="font-display text-base font-bold text-white">{skill.name}</span>
                  <span className="font-mono-hud text-[11px] text-slate-400">{skill.category}</span>
                </div>
                <span
                  className="font-mono-hud text-sm font-bold tabular-nums"
                  style={{
                    color:
                      skill.name === 'Adobe Analytics'
                        ? 'var(--suit-secondary)'
                        : 'var(--suit-primary)',
                  }}
                >
                  {skill.power}%
                </span>
              </div>

              <div
                className="mt-2.5 h-1.5 w-full overflow-hidden bg-slate-900/90"
                role="progressbar"
                aria-label={`${skill.name} proficiency`}
                aria-valuenow={skill.power}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div
                  className="h-full transition-all duration-500"
                  style={{
                    width: `${skill.power}%`,
                    background:
                      skill.name === 'Adobe Analytics'
                        ? 'linear-gradient(90deg, var(--suit-secondary), var(--suit-primary))'
                        : 'linear-gradient(90deg, var(--suit-primary), var(--suit-secondary), var(--suit-accent))',
                  }}
                />
              </div>

              <p className="mt-2 text-xs text-slate-300">{skill.note}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
