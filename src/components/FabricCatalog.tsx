import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, SlidersHorizontal, X, Plus, Check, ArrowUpRight } from 'lucide-react';
import { FABRIC_SWATCHES, FabricSwatch, FactoryId } from '../data/millData';
import { TiltCard } from './TiltCard';

interface FabricCatalogProps {
  selectedSampleIds: string[];
  onToggleSample: (swatch: FabricSwatch) => void;
  onOpenRfq: () => void;
}

const FILTERS: { id: 'all' | FactoryId; label: string }[] = [
  { id: 'all', label: 'All Fabrics' },
  { id: 'air-jet', label: 'Air-Jet' },
  { id: 'rapier', label: 'Rapier' },
  { id: 'water-jet', label: 'Water-Jet' },
  { id: 'projectile', label: 'Denim & Canvas' },
];

export function FabricCatalog({
  selectedSampleIds,
  onToggleSample,
  onOpenRfq,
}: FabricCatalogProps) {
  const [filter, setFilter] = useState<'all' | FactoryId>('all');
  const [query, setQuery] = useState('');
  const [gsmCap, setGsmCap] = useState<number>(600);
  const [activeSwatch, setActiveSwatch] = useState<FabricSwatch | null>(null);

  const filtered = useMemo(() => {
    return FABRIC_SWATCHES.filter((sw) => {
      if (filter !== 'all' && sw.factoryId !== filter) return false;
      if (sw.gsm > gsmCap) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        return (
          sw.name.toLowerCase().includes(q) ||
          sw.code.toLowerCase().includes(q) ||
          sw.weave.toLowerCase().includes(q) ||
          sw.composition.toLowerCase().includes(q) ||
          sw.loomType.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [filter, query, gsmCap]);

  return (
    <section id="catalog" className="py-20 lg:py-28 bg-bg border-b border-line">
      <div className="max-w-[1380px] mx-auto px-5 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-accent font-bold">
              04 / Swatch Library
            </span>
            <h2 className="mt-2 font-display font-bold text-4xl sm:text-5xl leading-[0.98] tracking-[-0.03em] text-fg">
              Engineered Fabrics.
            </h2>
          </div>

          {selectedSampleIds.length > 0 && (
            <button
              onClick={onOpenRfq}
              className="inline-flex items-center gap-2 bg-accent hover:opacity-90 text-accentContrast font-mono text-xs font-bold uppercase tracking-wider px-5 py-3 self-start lg:self-auto"
            >
              View {selectedSampleIds.length} Selected Swatch{selectedSampleIds.length > 1 ? 'es' : ''}
              <ArrowUpRight className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Filters */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8 pb-6 border-b border-line">
          <div className="flex flex-wrap gap-2">
            {FILTERS.map((item) => (
              <button
                key={item.id}
                onClick={() => setFilter(item.id)}
                className={`px-4 py-2 rounded-full text-xs font-semibold border transition-all ${
                  filter === item.id
                    ? 'bg-accent text-accentContrast border-accent'
                    : 'border-line bg-panel text-fgMuted hover:border-accent hover:text-fg'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-fgSubtle absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search code, weave, fiber..."
                className="pl-9 pr-3 py-2 text-xs bg-panel border border-line text-fg placeholder:text-fgSubtle focus:outline-none focus:border-accent w-56"
              />
            </div>

            <div className="flex items-center gap-2.5 px-3 py-1.5 bg-panel border border-line text-xs">
              <SlidersHorizontal className="w-3.5 h-3.5 text-accent" />
              <span className="font-mono text-[10px] text-fgSubtle">MAX GSM</span>
              <input
                type="range"
                min={100}
                max={600}
                step={20}
                value={gsmCap}
                onChange={(e) => setGsmCap(Number(e.target.value))}
                className="w-20 accent-[var(--accent)]"
              />
              <span className="font-mono text-[11px] font-bold text-fg w-9 text-right tabular-nums">
                {gsmCap}
              </span>
            </div>
          </div>
        </div>

        {/* 3D Tilt Swatch Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {filtered.map((swatch, idx) => {
            const isAdded = selectedSampleIds.includes(swatch.id);
            return (
              <motion.div
                layout
                key={swatch.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.4, delay: (idx % 4) * 0.05 }}
              >
                <TiltCard
                  maxTilt={5}
                  className="border border-line hover:border-accentBorder bg-panel transition-colors flex flex-col"
                >
                  <button
                    onClick={() => setActiveSwatch(swatch)}
                    className="relative aspect-[4/3] overflow-hidden bg-bgAlt text-left border-b border-line group"
                  >
                    <img
                      src={swatch.image}
                      alt={swatch.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                    />
                    <span className="absolute top-2.5 left-2.5 bg-black/75 backdrop-blur-sm text-white px-2 py-0.5 font-mono text-[10px] font-bold">
                      {swatch.code}
                    </span>
                    <span className="absolute bottom-2.5 right-2.5 bg-accent text-accentContrast px-2 py-0.5 font-mono text-[10px] font-bold tabular-nums">
                      {swatch.gsm} GSM
                    </span>
                  </button>

                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between font-mono text-[10px] text-fgSubtle uppercase">
                        <span>{swatch.factoryUnit}</span>
                        <span>{swatch.loomType}</span>
                      </div>
                      <h3 className="mt-1.5 font-display font-bold text-[17px] text-fg leading-snug">
                        {swatch.name}
                      </h3>
                      <p className="mt-1 text-xs text-fgMuted line-clamp-2">{swatch.composition}</p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-line flex items-center gap-2">
                      <button
                        onClick={() => setActiveSwatch(swatch)}
                        className="flex-1 py-2 text-xs font-semibold border border-line hover:border-accent text-fg transition-colors"
                      >
                        Specs
                      </button>
                      <button
                        onClick={() => onToggleSample(swatch)}
                        className={`px-3 py-2 text-xs font-bold inline-flex items-center gap-1 transition-all border ${
                          isAdded
                            ? 'bg-liveSoft border-live text-live'
                            : 'bg-accent border-accent text-accentContrast hover:opacity-90'
                        }`}
                      >
                        {isAdded ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                        <span>{isAdded ? 'Added' : 'Sample'}</span>
                      </button>
                    </div>
                  </div>
                </TiltCard>
              </motion.div>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <div className="mt-8 p-12 border border-dashed border-lineStrong text-center text-sm text-fgMuted">
            No fabrics match your current filter.
          </div>
        )}
      </div>

      {/* Spec Sheet Modal */}
      <AnimatePresence>
        {activeSwatch && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
            onClick={() => setActiveSwatch(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-panel border border-lineStrong max-w-2xl w-full max-h-[90vh] overflow-y-auto theme-shadow"
            >
              <div className="grid sm:grid-cols-12">
                <div className="sm:col-span-5 relative bg-bgAlt min-h-[220px]">
                  <img
                    src={activeSwatch.image}
                    alt={activeSwatch.name}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-3 left-3 bg-accent text-accentContrast px-2.5 py-1 font-mono text-[10px] font-bold">
                    {activeSwatch.code}
                  </span>
                </div>

                <div className="sm:col-span-7 p-6 sm:p-7">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-accent font-bold">
                        {activeSwatch.factoryUnit} · {activeSwatch.loomType}
                      </span>
                      <h3 className="mt-1 font-display font-bold text-2xl text-fg">
                        {activeSwatch.name}
                      </h3>
                    </div>
                    <button
                      onClick={() => setActiveSwatch(null)}
                      className="p-1.5 border border-line hover:border-accent text-fg"
                      aria-label="Close spec sheet"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="mt-3 text-xs text-fgMuted leading-relaxed">
                    {activeSwatch.composition}
                  </p>

                  <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-b border-line py-4 text-xs">
                    {[
                      { k: 'Weave', v: activeSwatch.weave },
                      { k: 'Weight', v: `${activeSwatch.gsm} GSM` },
                      { k: 'Width', v: `${activeSwatch.widthCm} cm` },
                      { k: 'Tensile', v: `${activeSwatch.tensileN} N` },
                      { k: 'Shrinkage', v: activeSwatch.shrinkagePct },
                      { k: 'Finish', v: activeSwatch.finish },
                      { k: 'Colorways', v: activeSwatch.colorTone },
                      { k: 'Certification', v: activeSwatch.certification },
                    ].map((row) => (
                      <div key={row.k}>
                        <dt className="font-mono text-[9px] uppercase text-fgSubtle">{row.k}</dt>
                        <dd className="mt-0.5 font-medium text-fg">{row.v}</dd>
                      </div>
                    ))}
                  </dl>

                  <button
                    onClick={() => onToggleSample(activeSwatch)}
                    className="mt-6 w-full bg-accent hover:opacity-90 text-accentContrast text-xs font-bold uppercase tracking-wider py-3 transition-opacity"
                  >
                    {selectedSampleIds.includes(activeSwatch.id)
                      ? 'Saved in Sample Bag ✓'
                      : `Add to Sample / RFQ (MOQ ${activeSwatch.moq})`}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
