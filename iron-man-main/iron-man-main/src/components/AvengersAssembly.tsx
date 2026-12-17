import { Activity, Cpu, Network, ShieldCheck } from 'lucide-react';

export function AvengersAssembly() {
  const units = [
    {
      code: 'STARK',
      name: 'Innovation',
      detail: 'Rapid prototypes, scalable React systems, and polished engineering.',
      icon: Cpu,
    },
    {
      code: 'PARKER',
      name: 'Adaptability',
      detail: 'Responsive interfaces, accessible journeys, and real-time telemetry.',
      icon: Activity,
    },
    {
      code: 'WAKANDA',
      name: 'Resilience',
      detail: 'Reliable analytics architecture designed for enterprise scale.',
      icon: ShieldCheck,
    },
    {
      code: 'FURY',
      name: 'Coordination',
      detail: 'Clear cross-functional communication across product and data teams.',
      icon: Network,
    },
  ];

  return (
    <section className="relative z-10 mx-auto max-w-[1360px] px-4 pb-16 sm:px-8">
      <div className="mb-6 border-b pb-5" style={{ borderColor: 'var(--suit-border)' }}>
        <p className="font-mono-hud text-xs font-medium tracking-wide" style={{ color: 'var(--suit-secondary)' }}>
          Avengers-Style Operational Grid
        </p>
        <h2 className="mt-1 font-display text-3xl font-bold text-white">
          Assemble the Right Systems
        </h2>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {units.map((unit) => {
          const Icon = unit.icon;
          return (
            <article
              key={unit.code}
              className="armor-chamfer stark-surface-elevated p-5 transition-transform duration-200 hover:-translate-y-1"
            >
              <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: 'var(--suit-border)' }}>
                <span className="font-mono-hud text-[11px] font-bold" style={{ color: 'var(--suit-secondary)' }}>
                  {unit.code}
                </span>
                <Icon className="h-5 w-5" style={{ color: 'var(--suit-primary)' }} />
              </div>
              <h3 className="mt-4 font-display text-lg font-bold text-white">{unit.name}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">{unit.detail}</p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
