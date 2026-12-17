import { Layers, Terminal } from 'lucide-react';
import { DEPLOYED_PROTOCOLS, ProtocolProject } from '../data/portfolioData';
import { SpiderWebRadialOverlay } from './HudBrackets';

interface DeployedProtocolsProps {
  selectedProtocolId: string;
  onSelectProtocol: (id: string) => void;
  onAskJarvisAboutProtocol: (protocol: ProtocolProject) => void;
}

export function DeployedProtocols({
  selectedProtocolId,
  onSelectProtocol,
  onAskJarvisAboutProtocol,
}: DeployedProtocolsProps) {
  const activeProtocol =
    DEPLOYED_PROTOCOLS.find((p) => p.id === selectedProtocolId) ?? DEPLOYED_PROTOCOLS[0];

  return (
    <section id="protocols" className="relative z-10 mx-auto max-w-[1360px] px-4 py-16 sm:px-8">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b pb-5" style={{ borderColor: 'var(--suit-border)' }}>
        <div>
          <p className="font-mono-hud text-xs font-medium tracking-wide" style={{ color: 'var(--suit-secondary)' }}>
            Enterprise Client Case Files
          </p>
          <h2 className="mt-1 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Deployed Protocols
          </h2>
        </div>
        <p className="max-w-md text-sm text-slate-300">
          Production engineering &amp; analytics deployments across Life Sciences, Telecom, CPG, and Low-Code Platforms.
        </p>
      </div>

      <div className="mb-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[
          { label: 'Case Files', value: DEPLOYED_PROTOCOLS.length },
          { label: 'Selected Deliverables', value: activeProtocol.deliverables.length },
          { label: 'Technologies in Stack', value: activeProtocol.tech.length },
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

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-stretch">
        {/* Left: Clean Editorial Index Selector */}
        <div
          className="stark-surface divide-y lg:col-span-5"
          style={{ borderColor: 'var(--suit-border)' }}
        >
          {DEPLOYED_PROTOCOLS.map((protocol, idx) => {
            const isSelected = protocol.id === activeProtocol.id;
            return (
              <button
                key={protocol.id}
                type="button"
                onClick={() => onSelectProtocol(protocol.id)}
                aria-pressed={isSelected}
                className="flex w-full items-start justify-between gap-4 px-4 py-5 text-left transition-colors hover:bg-white/5 cursor-pointer"
                style={{
                  borderColor: 'var(--suit-border)',
                  backgroundColor: isSelected ? 'var(--suit-glow-soft)' : 'transparent',
                }}
              >
                <div className="flex items-start gap-4">
                  <span
                    className="font-display text-lg font-bold tabular-nums"
                    style={{ color: isSelected ? 'var(--suit-primary)' : 'var(--suit-secondary)' }}
                  >
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <div>
                    <h3 className="font-display text-lg font-bold text-white">
                      {protocol.title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-300">{protocol.role}</p>
                    <p className="mt-1.5 font-mono-hud text-[11px] text-slate-400">
                      {protocol.tech.join(' · ')}
                    </p>
                  </div>
                </div>

                <span
                  className="font-mono-hud text-[11px] shrink-0"
                  style={{ color: isSelected ? 'var(--suit-secondary)' : '#64748B' }}
                >
                  {protocol.code}
                </span>
              </button>
            );
          })}
        </div>

        {/* Right: Chamfered Stark-Parker Active Dossier */}
        <div className="armor-chamfer stark-surface-elevated relative overflow-hidden flex flex-col justify-between p-6 sm:p-9 lg:col-span-7">
          <SpiderWebRadialOverlay className="absolute -right-20 -bottom-20 h-72 w-72 opacity-[0.07]" />

          <div className="relative z-10">
            <div className="flex items-center justify-between gap-2 border-b pb-4" style={{ borderColor: 'var(--suit-border)' }}>
              <span className="font-mono-hud text-xs font-semibold" style={{ color: 'var(--suit-secondary)' }}>
                {activeProtocol.code} · {activeProtocol.classification}
              </span>
              <Layers className="h-4 w-4" style={{ color: 'var(--suit-primary)' }} />
            </div>

            <h3 className="mt-5 font-display text-2xl font-bold text-white sm:text-3xl">
              {activeProtocol.title}
            </h3>

            <p className="mt-2 font-mono-hud text-xs text-slate-300">
              {activeProtocol.client} <span className="mx-1.5 text-slate-600">/</span> {activeProtocol.role}
            </p>

            <p className="mt-5 text-base leading-relaxed text-slate-200">
              {activeProtocol.brief}
            </p>

            <div className="mt-6">
              <div className="font-mono-hud text-xs font-semibold text-slate-400">
                Key Deliverables
              </div>
              <ul className="mt-3 space-y-2.5 text-sm text-slate-100">
                {activeProtocol.deliverables.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span style={{ color: 'var(--suit-primary)' }} aria-hidden="true">
                      ▸
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div
              className="mt-6 grid grid-cols-1 gap-4 border-t pt-5 sm:grid-cols-2"
              style={{ borderColor: 'var(--suit-border)' }}
            >
              <div>
                <div className="font-mono-hud text-[11px] text-slate-400">Tech Architecture</div>
                <div className="mt-1 font-mono-hud text-xs font-medium text-white">
                  {activeProtocol.tech.join(' · ')}
                </div>
              </div>
              <div>
                <div className="font-mono-hud text-[11px] text-slate-400">Measured Outcome</div>
                <div className="mt-1 text-xs font-semibold" style={{ color: 'var(--suit-secondary)' }}>
                  {activeProtocol.impactMetric}
                </div>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onAskJarvisAboutProtocol(activeProtocol)}
            className="armor-button-chamfer relative z-10 mt-8 inline-flex items-center justify-center gap-2 self-start px-6 py-3 text-xs font-display font-bold tracking-wider transition-transform hover:-translate-y-0.5 cursor-pointer"
            style={{ backgroundColor: 'var(--suit-primary)', color: 'var(--suit-on-primary)' }}
          >
            <Terminal className="h-4 w-4" />
            <span>Ask Web-Sense About {activeProtocol.code}</span>
          </button>
        </div>
      </div>
    </section>
  );
}
