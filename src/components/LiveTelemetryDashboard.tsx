import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Activity, Pause, Play, Gauge, Zap, Droplets, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { FACTORIES, FactoryId } from '../data/millData';

interface LiveTelemetryDashboardProps {
  tick: number;
  paused: boolean;
  onTogglePause: () => void;
  liveOee: number;
  liveActiveLooms: number;
}

type ShiftType = 'Morning' | 'Evening' | 'Night';
type LoomState = 'running' | 'idle' | 'alert' | 'maint';

interface BayLoom {
  id: string;
  factoryId: FactoryId;
  unitLabel: string;
  state: LoomState;
  rpm: number;
  shiftMeters: number;
  warpBreaks: number;
  weftBreaks: number;
  vibrationMm: number;
  tempC: number;
  operator: string;
}

const SHIFT_MULT: Record<ShiftType, number> = {
  Morning: 1.0,
  Evening: 0.97,
  Night: 0.94,
};

function buildBayLooms(unitFilter: 'all' | FactoryId, shift: ShiftType, tick: number): BayLoom[] {
  const source = unitFilter === 'all' ? FACTORIES : FACTORIES.filter((f) => f.id === unitFilter);
  const items: BayLoom[] = [];
  const mult = SHIFT_MULT[shift];

  source.forEach((f) => {
    const sampleCount = unitFilter === 'all' ? 8 : 24;
    for (let i = 1; i <= sampleCount; i++) {
      const hash = (f.loomCount * 7 + i * 13 + Math.floor(tick / 4)) % 29;
      let state: LoomState = 'running';
      if (hash === 0) state = 'maint';
      else if (hash === 5) state = 'alert';
      else if (hash === 17) state = 'idle';

      const prefix =
        f.id === 'air-jet' ? 'AJ' : f.id === 'rapier' ? 'RP' : f.id === 'water-jet' ? 'WJ' : 'PR';
      const jitter = ((i * 7 + tick) % 19) - 9;
      const rpm = state === 'running' ? Math.round(f.avgRpm * mult + jitter * 2.5) : 0;
      const shiftMeters = Math.round(
        f.avgRpm * 0.42 * mult + ((i * 11) % 45) + (state === 'running' ? tick % 12 : 0)
      );

      items.push({
        id: `${prefix}-${String(i).padStart(3, '0')}`,
        factoryId: f.id,
        unitLabel: f.shortName,
        state,
        rpm,
        shiftMeters,
        warpBreaks: (i + (state === 'alert' ? 6 : 0)) % 7,
        weftBreaks: (i * 2 + (state === 'alert' ? 4 : 0)) % 5,
        vibrationMm: Number((state === 'alert' ? 4.8 + (tick % 3) * 0.2 : 1.7 + (i % 8) * 0.14).toFixed(2)),
        tempC: Math.round((state === 'alert' ? 54 : 38) + (i % 7) * 1.1),
        operator: `OP-${String(10 + ((i * 3) % 38)).padStart(2, '0')}`,
      });
    }
  });

  return items;
}

export function LiveTelemetryDashboard({
  tick,
  paused,
  onTogglePause,
  liveOee,
  liveActiveLooms,
}: LiveTelemetryDashboardProps) {
  const [unitFilter, setUnitFilter] = useState<'all' | FactoryId>('all');
  const [shift, setShift] = useState<ShiftType>('Morning');
  const [selectedLoomId, setSelectedLoomId] = useState<string>('AJ-001');
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const shiftMult = SHIFT_MULT[shift];
  const scoped = useMemo(
    () => (unitFilter === 'all' ? FACTORIES : FACTORIES.filter((f) => f.id === unitFilter)),
    [unitFilter]
  );

  const summary = useMemo(() => {
    const jitter = Math.sin(tick * 0.7) * 0.35;
    const totalLooms = scoped.reduce((a, f) => a + f.loomCount, 0);
    const activeLooms =
      unitFilter === 'all'
        ? liveActiveLooms
        : Math.min(totalLooms, Math.round(totalLooms * 0.945 + Math.cos(tick * 0.6) * 1.5));
    const avgOee =
      unitFilter === 'all'
        ? Number((liveOee * shiftMult).toFixed(1))
        : Number((scoped[0].baseOee * shiftMult + jitter).toFixed(1));
    const avgRpm = Math.round(
      (scoped.reduce((a, f) => a + f.avgRpm, 0) / scoped.length) * shiftMult + jitter * 6
    );
    const dailyMeters = Math.round(
      (scoped.reduce((a, f) => a + f.monthlyMeters, 0) / 30) * shiftMult + (tick % 20) * 14
    );
    const avgWarpBreaks = Number(
      (scoped.reduce((a, f) => a + f.baseWarpBreaksPer100k, 0) / scoped.length).toFixed(1)
    );
    const defectRate = Number(
      (scoped.reduce((a, f) => a + f.defectRatePct, 0) / scoped.length).toFixed(2)
    );
    return { totalLooms, activeLooms, avgOee, avgRpm, dailyMeters, avgWarpBreaks, defectRate };
  }, [scoped, unitFilter, tick, liveOee, liveActiveLooms, shiftMult]);

  const chartData = useMemo(() => {
    const hours = ['06h', '07h', '08h', '09h', '10h', '11h', '12h', '13h', '14h', '15h', '16h', '17h'];
    return hours.map((label, idx) => {
      const base = scoped.reduce((a, f) => a + f.hourlyOutput[idx], 0) / scoped.length;
      const val = Number((base * shiftMult + (idx === 11 ? Math.sin(tick * 0.5) * 0.8 : 0)).toFixed(1));
      return { label, value: Math.min(98.5, Math.max(72, val)) };
    });
  }, [scoped, shiftMult, tick]);

  const bayLooms = useMemo(() => buildBayLooms(unitFilter, shift, tick), [unitFilter, shift, tick]);
  const selectedLoom = bayLooms.find((l) => l.id === selectedLoomId) ?? bayLooms[0];

  const W = 640;
  const H = 205;
  const padX = 36;
  const padY = 24;
  const minVal = 74;
  const maxVal = 98;
  const pts = chartData.map((d, i) => ({
    ...d,
    x: padX + (i / (chartData.length - 1)) * (W - padX * 2),
    y: padY + (1 - (d.value - minVal) / (maxVal - minVal)) * (H - padY * 2),
  }));
  const linePath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaPath = `${linePath} L ${pts[pts.length - 1].x} ${H - padY} L ${pts[0].x} ${H - padY} Z`;

  const stateStyle: Record<LoomState, string> = {
    running: 'border-liveBorder bg-liveSoft text-live hover:opacity-90',
    idle: 'border-line bg-bgAlt text-fgMuted hover:border-lineStrong',
    alert: 'border-warn bg-warnSoft text-warn hover:opacity-90',
    maint: 'border-rose-500/50 bg-rose-500/10 text-rose-400 hover:bg-rose-500/20',
  };

  return (
    <section id="telemetry" className="py-20 lg:py-28 bg-bg border-b border-line relative overflow-hidden">
      <div className="max-w-[1380px] mx-auto px-5 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-accent font-bold">
              <span className="relative flex h-2 w-2">
                {!paused && (
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-live opacity-75" />
                )}
                <span className={`relative inline-flex rounded-full h-2 w-2 ${paused ? 'bg-fgSubtle' : 'bg-live'}`} />
              </span>
              <span>02 / Live Mill Operations</span>
            </div>
            <h2 className="mt-2 font-display font-bold text-4xl sm:text-5xl leading-[0.98] tracking-[-0.03em] text-fg">
              Real-Time Loom Pulse.
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex border border-line bg-panel p-1 font-mono text-[11px]">
              {(['Morning', 'Evening', 'Night'] as ShiftType[]).map((s) => (
                <button
                  key={s}
                  onClick={() => setShift(s)}
                  className={`px-3.5 py-1.5 transition-colors ${
                    shift === s
                      ? 'bg-accent text-accentContrast font-bold'
                      : 'text-fgMuted hover:text-fg'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
            <button
              onClick={onTogglePause}
              className="inline-flex items-center gap-2 border border-lineStrong bg-panel hover:border-accent px-4 py-2 font-mono text-[11px] uppercase tracking-wider text-fg transition-colors"
            >
              {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
              {paused ? 'Resume' : 'Pause'}
            </button>
          </div>
        </div>

        {/* Unit Filter Pills */}
        <div className="flex flex-wrap gap-2 mb-6">
          <button
            onClick={() => setUnitFilter('all')}
            className={`px-4 py-2 rounded-full font-mono text-[10px] uppercase tracking-[0.16em] border transition-all ${
              unitFilter === 'all'
                ? 'bg-fg text-bg border-fg font-bold'
                : 'border-line text-fgMuted hover:border-accent hover:text-fg'
            }`}
          >
            All 4 Mills (348)
          </button>
          {FACTORIES.map((f) => (
            <button
              key={f.id}
              onClick={() => setUnitFilter(f.id)}
              className={`px-4 py-2 rounded-full font-mono text-[10px] uppercase tracking-[0.16em] border transition-all ${
                unitFilter === f.id
                  ? 'bg-accent text-accentContrast border-accent font-bold'
                  : 'border-line text-fgMuted hover:border-accent hover:text-fg'
              }`}
            >
              {f.shortName} ({f.loomCount})
            </button>
          ))}
        </div>

        {/* Animated KPI Bento */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
          {[
            { label: 'Overall OEE', value: `${summary.avgOee}%`, icon: Activity, hi: true },
            { label: 'Active Looms', value: `${summary.activeLooms}/${summary.totalLooms}`, icon: CheckCircle2 },
            { label: 'Avg Picks/Min', value: `${summary.avgRpm}`, icon: Gauge },
            { label: 'Shift Output', value: `${(summary.dailyMeters / 1000).toFixed(1)}k m`, icon: Zap },
            { label: 'Warp Breaks', value: `${summary.avgWarpBreaks}`, icon: AlertTriangle },
            { label: 'Defect Rate', value: `${summary.defectRate}%`, icon: CheckCircle2 },
          ].map((kpi) => (
            <div
              key={kpi.label}
              className={`p-4 border transition-colors ${
                kpi.hi ? 'border-accent bg-accentSoft' : 'border-line bg-panel'
              }`}
            >
              <div className="flex items-center justify-between text-fgSubtle">
                <span className="font-mono text-[9px] uppercase tracking-[0.16em]">{kpi.label}</span>
                <kpi.icon className={`w-3.5 h-3.5 ${kpi.hi ? 'text-accent' : 'text-fgSubtle'}`} />
              </div>
              <div className="mt-2 font-display font-bold text-2xl sm:text-[26px] text-fg tabular-nums">
                {kpi.value}
              </div>
            </div>
          ))}
        </div>

        {/* Chart + Mill Load */}
        <div className="grid lg:grid-cols-12 gap-4 mb-4">
          <div className="lg:col-span-7 border border-line bg-panel p-5 sm:p-6">
            <div className="flex items-center justify-between gap-4 mb-4">
              <div>
                <h3 className="font-display font-bold text-lg text-fg">
                  12-Hour Efficiency Waveform
                </h3>
                <p className="text-xs text-fgMuted">Hover any node for exact efficiency</p>
              </div>
              <span className="font-mono text-xs font-bold text-live bg-liveSoft border border-liveBorder px-2.5 py-1 tabular-nums">
                {summary.avgOee}% LIVE
              </span>
            </div>

            <div className="relative">
              <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto overflow-visible">
                <defs>
                  <linearGradient id="kineticArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.34" />
                    <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
                  </linearGradient>
                </defs>

                {[75, 82, 89, 96].map((v) => {
                  const y = padY + (1 - (v - minVal) / (maxVal - minVal)) * (H - padY * 2);
                  return (
                    <g key={v}>
                      <line x1={padX} y1={y} x2={W - padX} y2={y} stroke="var(--line)" strokeDasharray="3 4" />
                      <text x={padX - 8} y={y + 3} textAnchor="end" className="fill-fgSubtle text-[9px] font-mono">
                        {v}%
                      </text>
                    </g>
                  );
                })}

                <path d={areaPath} fill="url(#kineticArea)" />
                <motion.path
                  initial={{ pathLength: 0 }}
                  whileInView={{ pathLength: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 1.2, ease: 'easeOut' }}
                  d={linePath}
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="2.8"
                  strokeLinejoin="round"
                />

                {pts.map((p, idx) => (
                  <g
                    key={p.label}
                    onMouseEnter={() => setHoverIdx(idx)}
                    onMouseLeave={() => setHoverIdx(null)}
                    className="cursor-pointer"
                  >
                    <circle cx={p.x} cy={p.y} r="10" fill="transparent" />
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={hoverIdx === idx ? 5.5 : 3.2}
                      fill={hoverIdx === idx ? 'var(--fg)' : 'var(--accent)'}
                      stroke="var(--panel)"
                      strokeWidth="1.5"
                    />
                    {idx % 2 === 0 && (
                      <text x={p.x} y={H - 4} textAnchor="middle" className="fill-fgSubtle text-[9px] font-mono">
                        {p.label}
                      </text>
                    )}
                  </g>
                ))}
              </svg>

              {hoverIdx !== null && (
                <div className="pointer-events-none absolute top-0 right-0 bg-fg text-bg px-3 py-1.5 font-mono text-xs font-bold">
                  {pts[hoverIdx].label} · {pts[hoverIdx].value}%
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-5 border border-line bg-panel p-5 sm:p-6 flex flex-col justify-between">
            <h3 className="font-display font-bold text-lg text-fg mb-4">
              Unit Load &amp; Energy Balance
            </h3>
            <div className="space-y-5">
              {FACTORIES.map((f) => {
                const oeeNow = Number(
                  (f.baseOee * shiftMult + Math.sin(tick * 0.5 + f.loomCount) * 0.45).toFixed(1)
                );
                const activeUnit = unitFilter === 'all' || unitFilter === f.id;
                return (
                  <button
                    key={f.id}
                    onClick={() => setUnitFilter(unitFilter === f.id ? 'all' : f.id)}
                    className={`w-full text-left transition-opacity ${activeUnit ? 'opacity-100' : 'opacity-35 hover:opacity-75'}`}
                  >
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="font-semibold text-fg">{f.unitNumber} · {f.shortName}</span>
                      <span className="font-mono font-bold text-accent tabular-nums">{oeeNow}%</span>
                    </div>
                    <div className="w-full h-2 bg-bgAlt overflow-hidden border border-line">
                      <motion.div
                        animate={{ width: `${oeeNow}%` }}
                        transition={{ duration: 0.6 }}
                        className="h-full bg-gradient-to-r from-[var(--accent)] to-[var(--accent-2)]"
                      />
                    </div>
                    <div className="mt-1.5 flex items-center justify-between font-mono text-[10px] text-fgSubtle">
                      <span className="inline-flex items-center gap-1">
                        <Zap className="w-3 h-3" /> {f.powerPerMeterKwh} kWh/m
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Droplets className="w-3 h-3" /> {f.waterPerKgLiters} L/kg
                      </span>
                      <span>{f.avgRpm} RPM</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Interactive Floor Bay Grid */}
        <div className="grid lg:grid-cols-12 gap-4">
          <div className="lg:col-span-8 border border-line bg-panel p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <h3 className="font-display font-bold text-base text-fg">
                Live Loom Floor Bay ({bayLooms.length} sampled)
              </h3>
              <div className="flex flex-wrap items-center gap-3 font-mono text-[10px] text-fgMuted">
                <span className="inline-flex items-center gap-1.5"><span className="w-2 h-2 bg-live" /> Run</span>
                <span className="inline-flex items-center gap-1.5"><span className="w-2 h-2 bg-warn" /> Alert</span>
                <span className="inline-flex items-center gap-1.5"><span className="w-2 h-2 bg-fgSubtle" /> Idle</span>
                <span className="inline-flex items-center gap-1.5"><span className="w-2 h-2 bg-rose-400" /> Maint</span>
              </div>
            </div>
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
              {bayLooms.map((loom) => {
                const isSel = selectedLoom?.id === loom.id;
                return (
                  <button
                    key={loom.id}
                    onClick={() => setSelectedLoomId(loom.id)}
                    className={`border p-2 text-left transition-all ${stateStyle[loom.state]} ${
                      isSel ? 'ring-2 ring-accent scale-[1.03]' : ''
                    }`}
                  >
                    <span className="block font-mono text-[10px] font-bold leading-none">{loom.id}</span>
                    <span className="block font-mono text-[9px] opacity-80 mt-1 tabular-nums">
                      {loom.state === 'running' ? loom.rpm : loom.state.toUpperCase()}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-4 border border-accentBorder bg-panel p-5 sm:p-6 flex flex-col justify-between">
            {selectedLoom && (
              <>
                <div>
                  <div className="flex items-start justify-between gap-2 pb-3 border-b border-line">
                    <div>
                      <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-accent font-bold">
                        {selectedLoom.unitLabel} · Sensor Node
                      </span>
                      <div className="font-display font-bold text-3xl text-fg mt-0.5">
                        {selectedLoom.id}
                      </div>
                    </div>
                    <span className={`font-mono text-[10px] uppercase font-bold px-2.5 py-1 border ${stateStyle[selectedLoom.state]}`}>
                      {selectedLoom.state}
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2.5 text-xs">
                    {[
                      { k: 'Live RPM', v: `${selectedLoom.rpm}` },
                      { k: 'Shift Output', v: `${selectedLoom.shiftMeters} m` },
                      { k: 'Warp / Weft', v: `${selectedLoom.warpBreaks} / ${selectedLoom.weftBreaks}` },
                      { k: 'Vib / Temp', v: `${selectedLoom.vibrationMm} · ${selectedLoom.tempC}°C` },
                    ].map((s) => (
                      <div key={s.k} className="p-2.5 bg-bgAlt border border-line">
                        <span className="block font-mono text-[9px] uppercase text-fgSubtle">{s.k}</span>
                        <span className="font-mono font-bold text-sm text-fg tabular-nums">{s.v}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="mt-4 pt-3 border-t border-line flex items-center justify-between font-mono text-[10px] text-fgMuted">
                  <span>OP: {selectedLoom.operator}</span>
                  <span className={selectedLoom.state === 'alert' ? 'text-warn font-bold' : 'text-live font-bold'}>
                    {selectedLoom.state === 'alert' ? 'CHECK QUEUED' : 'NOMINAL'}
                  </span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
