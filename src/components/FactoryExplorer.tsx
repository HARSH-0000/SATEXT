import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight, Gauge, Ruler, Layers, Zap, Droplets, Clock } from 'lucide-react';
import { FACTORIES, FactoryId, FactoryUnit } from '../data/millData';
import { TiltCard } from './TiltCard';

interface FactoryExplorerProps {
  selectedFactoryId: FactoryId;
  onSelectFactory: (id: FactoryId) => void;
  onRequestQuoteForFactory: (factory: FactoryUnit) => void;
}

export function FactoryExplorer({
  selectedFactoryId,
  onSelectFactory,
  onRequestQuoteForFactory,
}: FactoryExplorerProps) {
  const active = FACTORIES.find((f) => f.id === selectedFactoryId) ?? FACTORIES[0];

  return (
    <section id="factories" className="py-20 lg:py-28 bg-bgAlt border-b border-line relative overflow-hidden">
      <div className="max-w-[1380px] mx-auto px-5 sm:px-8">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12"
        >
          <div className="max-w-2xl">
            <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-accent font-bold">
              01 / Manufacturing Fleet
            </span>
            <h2 className="mt-2 font-display font-bold text-4xl sm:text-5xl lg:text-[54px] leading-[0.98] tracking-[-0.03em] text-fg">
              Four Factories.<br />
              <span className="text-fgMuted">Four Loom Worlds.</span>
            </h2>
          </div>
          <p className="text-sm text-fgMuted max-w-md leading-relaxed">
            Every fabric category runs inside its own dedicated weaving hall — calibrated for yarn
            tension, humidity, speed, and zero cross-contamination.
          </p>
        </motion.div>

        {/* 4 Interactive Tilt Selector Cards */}
        <div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8"
          role="tablist"
          aria-label="Select textile factory"
        >
          {FACTORIES.map((factory, idx) => {
            const isSelected = factory.id === active.id;
            return (
              <motion.div
                key={factory.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.06 }}
              >
                <TiltCard
                  maxTilt={6}
                  className={`border transition-all cursor-pointer ${
                    isSelected
                      ? 'border-accent bg-panel accent-glow'
                      : 'border-line bg-panel hover:border-lineStrong'
                  }`}
                >
                  <button
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => onSelectFactory(factory.id)}
                    className="w-full h-full text-left flex flex-col"
                  >
                    <div className="relative aspect-[16/9] overflow-hidden">
                      <img
                        src={factory.image}
                        alt={factory.name}
                        className={`w-full h-full object-cover transition-transform duration-700 ${
                          isSelected ? 'scale-105' : 'opacity-70 hover:opacity-100 hover:scale-105'
                        }`}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                      <span className="absolute top-2.5 left-2.5 font-mono text-[10px] font-bold px-2 py-0.5 bg-black/70 text-white backdrop-blur-sm">
                        {factory.unitNumber}
                      </span>
                      {isSelected && (
                        <motion.span
                          layoutId="activeFactoryDot"
                          className="absolute top-3 right-3 w-2.5 h-2.5 rounded-full bg-accent shadow-[0_0_12px_var(--accent)]"
                        />
                      )}
                      <span className="absolute bottom-2 left-3 font-mono text-[11px] text-white/90 font-bold tabular-nums">
                        {factory.loomCount} looms · {factory.avgRpm} RPM
                      </span>
                    </div>

                    <div className="p-4 flex-1 flex flex-col justify-between">
                      <div>
                        <h3 className="font-display font-bold text-lg text-fg">
                          {factory.shortName}
                        </h3>
                        <p className="text-xs text-fgMuted mt-0.5 line-clamp-1">
                          {factory.specialtyHeadline}
                        </p>
                      </div>
                      <div className="mt-3 pt-2.5 border-t border-line flex items-center justify-between font-mono text-[10px] text-fgSubtle">
                        <span>{factory.gsmRange}</span>
                        <span className={isSelected ? 'text-accent font-bold' : ''}>
                          {isSelected ? 'ACTIVE' : 'INSPECT →'}
                        </span>
                      </div>
                    </div>
                  </button>
                </TiltCard>
              </motion.div>
            );
          })}
        </div>

        {/* Active Factory Full Cinema Detail Panel */}
        <AnimatePresence mode="wait">
          <motion.div
            key={active.id}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="border border-lineStrong bg-panel theme-shadow overflow-hidden"
          >
            <div className="grid lg:grid-cols-12">
              {/* Left Cinema Media */}
              <div className="lg:col-span-6 relative min-h-[340px] sm:min-h-[420px] overflow-hidden bg-black">
                <motion.img
                  key={active.image}
                  initial={{ scale: 1.08, opacity: 0.6 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.7 }}
                  src={active.image}
                  alt={active.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />

                <div className="absolute top-5 left-5 flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] bg-accent text-accentContrast px-3 py-1">
                    {active.unitNumber}
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-wider bg-black/65 backdrop-blur-md text-white px-3 py-1 border border-white/15">
                    {active.loomCategory}
                  </span>
                </div>

                {/* Macro Fabric Preview Overlay */}
                <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4">
                  <div className="text-white">
                    <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/65">
                      {active.location}
                    </span>
                    <h3 className="font-display font-bold text-2xl sm:text-3xl mt-0.5">
                      {active.name}
                    </h3>
                  </div>

                  <div className="hidden sm:flex items-center gap-3 bg-black/70 backdrop-blur-md border border-white/20 p-2 shrink-0">
                    <img
                      src={active.fabricImage}
                      alt={`${active.shortName} macro fabric`}
                      className="w-16 h-14 object-cover"
                    />
                    <div className="pr-2 text-white leading-tight">
                      <span className="block font-mono text-[9px] uppercase text-white/60">
                        Weave Macro
                      </span>
                      <span className="block text-xs font-semibold mt-0.5">
                        {active.primaryFabrics[0]}
                      </span>
                      <span className="block font-mono text-[10px] text-white/70">
                        {active.gsmRange}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Tech Specs */}
              <div className="lg:col-span-6 p-6 sm:p-9 flex flex-col justify-between gap-7">
                <div>
                  <p className="text-xs font-mono uppercase tracking-[0.18em] text-accent font-bold">
                    {active.specialtyHeadline}
                  </p>
                  <p className="mt-3 text-sm sm:text-[15px] text-fgMuted leading-relaxed">
                    {active.description}
                  </p>

                  {/* Weft Principle */}
                  <div className="mt-5 p-4 bg-bgAlt border-l-2 border-accent">
                    <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-fgSubtle block">
                      Weft Insertion Principle
                    </span>
                    <p className="mt-1 text-xs text-fg leading-relaxed">
                      {active.insertionPrinciple}
                    </p>
                  </div>

                  {/* Specs Bento */}
                  <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {[
                      { icon: Gauge, label: 'Avg Speed', value: `${active.avgRpm} RPM` },
                      { icon: Ruler, label: 'Reed Width', value: active.reedWidth },
                      {
                        icon: Layers,
                        label: 'Capacity',
                        value: `${(active.monthlyMeters / 1_000_000).toFixed(2)}M m/mo`,
                      },
                      { icon: Clock, label: 'Lead Time', value: active.leadTimeDays },
                      { icon: Zap, label: 'Energy', value: `${active.powerPerMeterKwh} kWh/m` },
                      { icon: Droplets, label: 'Water', value: `${active.waterPerKgLiters} L/kg` },
                    ].map((s) => (
                      <div key={s.label} className="p-3 bg-bgAlt border border-line">
                        <span className="flex items-center gap-1.5 font-mono text-[9px] uppercase text-fgSubtle">
                          <s.icon className="w-3 h-3 text-accent" />
                          {s.label}
                        </span>
                        <span className="mt-1.5 block font-mono text-sm font-bold text-fg tabular-nums">
                          {s.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Fabrics + CTA */}
                <div className="pt-5 border-t border-line flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div className="flex flex-wrap gap-1.5">
                    {active.primaryFabrics.map((fab) => (
                      <span
                        key={fab}
                        className="text-[11px] font-medium px-2.5 py-1 bg-bgAlt border border-line text-fg"
                      >
                        {fab}
                      </span>
                    ))}
                  </div>
                  <button
                    onClick={() => onRequestQuoteForFactory(active)}
                    className="shrink-0 inline-flex items-center justify-center gap-2 bg-accent hover:opacity-90 text-accentContrast text-xs font-bold uppercase tracking-wider px-5 py-3 transition-opacity"
                  >
                    Quote Unit
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Bottom Installed Fleet & QA */}
            <div className="border-t border-line grid lg:grid-cols-12 bg-bgAlt">
              <div className="lg:col-span-8 p-6 sm:p-8 border-b lg:border-b-0 lg:border-r border-line overflow-x-auto">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="font-mono text-[10px] uppercase tracking-[0.2em] text-fg font-bold">
                    Installed Loom Fleet · {active.unitNumber}
                  </h4>
                  <span className="font-mono text-[10px] text-fgSubtle">
                    MOQ: {active.moqMeters}
                  </span>
                </div>
                <div className="space-y-4">
                  {active.looms.map((loom) => (
                    <div
                      key={loom.id}
                      className="p-4 bg-panel border border-line flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2.5">
                          <span className="font-display font-bold text-base text-fg">
                            {loom.model}
                          </span>
                          <span className="font-mono text-[10px] px-2 py-0.5 bg-accentSoft text-accent font-bold tabular-nums">
                            {loom.activeNow}/{loom.count} ON
                          </span>
                        </div>
                        <p className="text-xs text-fgMuted mt-1">
                          {loom.sheddingType} · {loom.weftInsertion}
                        </p>
                      </div>
                      <div className="flex items-center gap-5 shrink-0 font-mono text-xs tabular-nums">
                        <div>
                          <span className="block text-[9px] text-fgSubtle">WIDTH</span>
                          <span className="font-bold text-fg">{loom.widthCm} cm</span>
                        </div>
                        <div>
                          <span className="block text-[9px] text-fgSubtle">SPEED</span>
                          <span className="font-bold text-fg">{loom.rpmNominal} RPM</span>
                        </div>
                        <div>
                          <span className="block text-[9px] text-fgSubtle">EFF.</span>
                          <span className="font-bold text-live">{loom.efficiencyPct}%</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-4 p-6 sm:p-8">
                <h4 className="font-mono text-[10px] uppercase tracking-[0.2em] text-fg font-bold mb-4">
                  ISO Lab Benchmarks
                </h4>
                <div className="space-y-3">
                  {active.qaHighlights.map((item) => (
                    <div
                      key={item.metric}
                      className="flex items-center justify-between py-2 border-b border-line last:border-b-0"
                    >
                      <div>
                        <span className="block text-xs font-medium text-fg">{item.metric}</span>
                        <span className="font-mono text-[9px] text-fgSubtle">{item.standard}</span>
                      </div>
                      <span className="font-mono text-xs font-bold text-accent tabular-nums">
                        {item.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
