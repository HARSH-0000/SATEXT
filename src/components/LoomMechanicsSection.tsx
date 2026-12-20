import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Play, Pause, Wind, Scissors, Droplets, Shield } from 'lucide-react';
import { FactoryId } from '../data/millData';

interface Mode {
  id: FactoryId;
  label: string;
  unit: string;
  speedRange: string;
  medium: string;
  desc: string;
  cycleMs: number;
}

const MODES: Mode[] = [
  {
    id: 'air-jet',
    label: 'Air-Jet',
    unit: 'UNIT 01',
    speedRange: '850–1,050 RPM',
    medium: 'Compressed Air Nozzles',
    desc: 'Main and relay nozzles fire weft cleanly across open cotton warp sheds at ultra-high speed.',
    cycleMs: 1700,
  },
  {
    id: 'rapier',
    label: 'Rapier',
    unit: 'UNIT 02',
    speedRange: '500–650 RPM',
    medium: 'Twin Carbon Rapiers',
    desc: 'Left and right flexible rapiers meet mid-shed to positively grip and hand off multi-color weft yarns.',
    cycleMs: 2400,
  },
  {
    id: 'water-jet',
    label: 'Water-Jet',
    unit: 'UNIT 03',
    speedRange: '950–1,200 RPM',
    medium: 'Pressurized Water Stream',
    desc: 'Laminar water jet carries hydrophobic polyester/nylon filament with minimum friction and power draw.',
    cycleMs: 1450,
  },
  {
    id: 'projectile',
    label: 'Projectile & Shuttle',
    unit: 'UNIT 04',
    speedRange: '210–440 RPM',
    medium: 'Steel Gripper / Shuttle',
    desc: 'Heavy steel projectile or shuttle locks thick yarn into rigid denim and duck canvas selvedges.',
    cycleMs: 2900,
  },
];

const iconFor = (id: FactoryId) =>
  id === 'air-jet' ? Wind : id === 'rapier' ? Scissors : id === 'water-jet' ? Droplets : Shield;

export function LoomMechanicsSection() {
  const [selectedId, setSelectedId] = useState<FactoryId>('air-jet');
  const [playing, setPlaying] = useState(true);
  const [speedMult, setSpeedMult] = useState<number>(1);
  const [phase, setPhase] = useState(0);

  const mode = MODES.find((m) => m.id === selectedId) ?? MODES[0];

  useEffect(() => {
    if (!playing) return;
    let rafId = 0;
    let last = performance.now();

    const loop = (now: number) => {
      const dt = now - last;
      last = now;
      setPhase((prev) => (prev + ((dt * speedMult) / mode.cycleMs) * 100) % 100);
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [playing, speedMult, mode.cycleMs]);

  const activeStep = phase < 33 ? 0 : phase < 68 ? 1 : 2;
  const shedOpen = phase < 33 ? phase / 33 : phase < 68 ? 1 : Math.max(0, 1 - (phase - 68) / 28);
  const pickProgress = phase < 33 ? 0 : phase < 68 ? (phase - 33) / 35 : 1;
  const reedOffset = phase < 68 ? 0 : Math.sin(((phase - 68) / 32) * Math.PI) * 58;

  const warpTopY = 120 - shedOpen * 42;
  const warpBotY = 120 + shedOpen * 42;
  const weftX = 110 + pickProgress * 380;

  return (
    <section id="mechanics" className="py-20 lg:py-28 bg-bgAlt border-b border-line">
      <div className="max-w-[1380px] mx-auto px-5 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-accent font-bold">
              03 / Interactive Loom Physics
            </span>
            <h2 className="mt-2 font-display font-bold text-4xl sm:text-5xl leading-[0.98] tracking-[-0.03em] text-fg">
              Inside the Weft Cycle.
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex border border-line bg-panel p-1 font-mono text-[11px]">
              {[0.5, 1, 2].map((s) => (
                <button
                  key={s}
                  onClick={() => setSpeedMult(s)}
                  className={`px-3 py-1 transition-colors ${
                    speedMult === s
                      ? 'bg-fg text-bg font-bold'
                      : 'text-fgMuted hover:text-fg'
                  }`}
                >
                  {s}x
                </button>
              ))}
            </div>
            <button
              onClick={() => setPlaying((p) => !p)}
              className="inline-flex items-center gap-2 border border-lineStrong bg-panel hover:border-accent px-4 py-2 font-mono text-[11px] uppercase tracking-wider text-fg transition-colors"
            >
              {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {playing ? 'Pause' : 'Play'}
            </button>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-4 flex flex-col gap-3">
            {MODES.map((m) => {
              const Icon = iconFor(m.id);
              const active = m.id === mode.id;
              return (
                <button
                  key={m.id}
                  onClick={() => {
                    setSelectedId(m.id);
                    setPhase(0);
                  }}
                  className={`relative text-left p-5 border transition-all flex items-start gap-4 ${
                    active
                      ? 'border-accent bg-accentSoft'
                      : 'border-line bg-panel hover:border-lineStrong'
                  }`}
                >
                  <div
                    className={`w-10 h-10 flex items-center justify-center shrink-0 ${
                      active ? 'bg-accent text-accentContrast' : 'bg-bgAlt text-fgMuted border border-line'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 font-mono text-[10px] text-fgSubtle">
                      <span>{m.unit}</span>
                      <span>·</span>
                      <span className={active ? 'text-accent font-bold' : ''}>{m.speedRange}</span>
                    </div>
                    <div className="font-display font-bold text-lg text-fg mt-0.5">{m.label}</div>
                    <p className="text-xs text-fgMuted mt-1 leading-relaxed">{m.desc}</p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-8 border border-lineStrong bg-panel p-6 sm:p-8 flex flex-col justify-between theme-shadow">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent font-bold">
                  {mode.medium}
                </span>
                <h3 className="font-display font-bold text-2xl text-fg mt-0.5">
                  {mode.label} Insertion Schematic
                </h3>
              </div>

              <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase">
                {['1. Shedding', '2. Picking', '3. Beat-Up'].map((label, idx) => (
                  <span
                    key={label}
                    className={`px-3 py-1.5 border transition-all ${
                      activeStep === idx
                        ? 'bg-accent text-accentContrast border-accent font-bold'
                        : 'border-line text-fgSubtle'
                    }`}
                  >
                    {label}
                  </span>
                ))}
              </div>
            </div>

            <div className="border border-line bg-bg relative overflow-hidden p-2">
              <svg viewBox="0 0 600 240" className="w-full h-auto block">
                <defs>
                  <pattern id="dynGrid" width="24" height="24" patternUnits="userSpaceOnUse">
                    <path d="M 24 0 L 0 0 0 24" fill="none" stroke="var(--line)" strokeWidth="0.7" />
                  </pattern>
                </defs>
                <rect width="600" height="240" fill="url(#dynGrid)" />

                {/* Warp Beam */}
                <circle cx="52" cy="120" r="24" fill="var(--fg)" />
                <circle cx="52" cy="120" r="9" fill="var(--bg)" />
                <text x="52" y="164" textAnchor="middle" className="fill-fgMuted text-[8.5px] font-mono">
                  WARP
                </text>

                {/* Take-up Roll */}
                <circle cx="548" cy="120" r="22" fill="none" stroke="var(--fg)" strokeWidth="2.5" />
                <circle cx="548" cy="120" r="7" fill="var(--accent)" />
                <text x="548" y="164" textAnchor="middle" className="fill-fgMuted text-[8.5px] font-mono">
                  CLOTH
                </text>

                {/* Warp yarns */}
                <polyline points={`76,112 220,${warpTopY} 430,120`} fill="none" stroke="var(--fg)" strokeWidth="2.2" />
                <polyline
                  points={`76,128 220,${warpBotY} 430,120`}
                  fill="none"
                  stroke="var(--fg-muted)"
                  strokeWidth="2"
                  strokeDasharray="6 3"
                />

                {/* Woven Cloth */}
                <rect x="430" y="113" width="96" height="14" fill="var(--fg)" opacity="0.9" />
                <line x1="430" y1="120" x2="526" y2="120" stroke="var(--accent)" strokeWidth="1.5" strokeDasharray="4 4" />

                {/* Heddles */}
                <rect x="212" y={warpTopY - 22} width="16" height="44" fill="none" stroke="var(--fg)" strokeWidth="1.6" />
                <rect x="236" y={warpBotY - 22} width="16" height="44" fill="none" stroke="var(--accent-2)" strokeWidth="1.6" />
                <text x="230" y="28" textAnchor="middle" className="fill-fgSubtle text-[8.5px] font-mono">
                  HEALDS
                </text>

                {/* Reed */}
                <g transform={`translate(${reedOffset}, 0)`}>
                  <rect x="330" y="72" width="9" height="96" fill="var(--accent)" />
                  <text x="334" y="190" textAnchor="middle" className="fill-accent text-[8.5px] font-mono font-bold">
                    REED
                  </text>
                </g>

                {/* Insertion stream */}
                {activeStep === 1 && (mode.id === 'air-jet' || mode.id === 'water-jet') && (
                  <line
                    x1="110"
                    y1="120"
                    x2={weftX}
                    y2="120"
                    stroke="var(--accent)"
                    strokeWidth="6"
                    strokeDasharray={mode.id === 'air-jet' ? '10 6' : undefined}
                    opacity="0.45"
                  />
                )}
                {activeStep === 1 && mode.id === 'rapier' && (
                  <>
                    <line x1="100" y1="120" x2={Math.min(295, weftX)} y2="120" stroke="var(--accent)" strokeWidth="4" />
                    <line x1="490" y1="120" x2={Math.max(305, 600 - weftX)} y2="120" stroke="var(--accent-2)" strokeWidth="4" />
                  </>
                )}

                <motion.circle
                  cx={activeStep === 2 ? 426 - (1 - reedOffset / 58) * 14 : weftX}
                  cy="120"
                  r={mode.id === 'projectile' ? 7.5 : 6}
                  fill="var(--accent)"
                />
                {mode.id === 'projectile' && (
                  <polygon points={`${weftX - 10},114 ${weftX + 12},120 ${weftX - 10},126`} fill="var(--accent)" />
                )}

                <rect x="92" y="108" width="22" height="24" fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="1.2" />
                <text x="295" y="123" textAnchor="middle" className="fill-fgSubtle text-[8.5px] font-mono">
                  {shedOpen > 0.35 ? 'OPEN SHED' : 'CLOSED'}
                </text>
              </svg>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 font-mono text-[11px] text-fgMuted">
              <span>{mode.desc}</span>
              <span className="text-accent font-bold shrink-0">SPEED: {speedMult}x</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
