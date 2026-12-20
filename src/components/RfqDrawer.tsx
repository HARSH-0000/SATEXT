import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Trash2, CheckCircle2, ArrowRight, PackageCheck } from 'lucide-react';
import { FACTORIES, FabricSwatch, FactoryId } from '../data/millData';
import { siteConfig } from '../data/siteConfig';

interface RfqDrawerProps {
  open: boolean;
  onClose: () => void;
  selectedSwatches: FabricSwatch[];
  onRemoveSwatch: (id: string) => void;
  preselectedFactoryId: FactoryId | null;
}

export function RfqDrawer({
  open,
  onClose,
  selectedSwatches,
  onRemoveSwatch,
  preselectedFactoryId,
}: RfqDrawerProps) {
  const [company, setCompany] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [factoryId, setFactoryId] = useState<FactoryId>(preselectedFactoryId ?? 'air-jet');
  const [meters, setMeters] = useState<number>(5000);
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (preselectedFactoryId) setFactoryId(preselectedFactoryId);
  }, [preselectedFactoryId]);

  const factory = FACTORIES.find((f) => f.id === factoryId) ?? FACTORIES[0];
  const estimatedRolls = Math.max(1, Math.ceil(meters / 100));
  const estimatedLeadDays = meters <= 5000 ? factory.leadTimeDays : '30 – 40 days';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  const resetAndClose = () => {
    setSubmitted(false);
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0"
            onClick={resetAndClose}
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 36 }}
            className="relative z-10 w-full max-w-lg bg-panel text-fg h-full overflow-y-auto border-l border-lineStrong shadow-2xl flex flex-col"
          >
            <div className="sticky top-0 bg-panel z-10 px-6 py-5 border-b border-line flex items-center justify-between">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-accent font-bold">
                  {siteConfig.brandName} · Mill Desk
                </span>
                <h2 className="font-display font-bold text-2xl text-fg mt-0.5">
                  Request Quote / Swatches
                </h2>
              </div>
              <button
                onClick={resetAndClose}
                className="p-2 border border-line hover:border-accent text-fg"
                aria-label="Close RFQ drawer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {submitted ? (
              <div className="p-8 flex-1 flex flex-col items-center justify-center text-center">
                <CheckCircle2 className="w-12 h-12 text-live" />
                <h3 className="mt-5 font-display font-bold text-2xl text-fg">
                  Inquiry Logged — {factory.unitNumber}
                </h3>
                <p className="mt-2 text-sm text-fgMuted max-w-sm leading-relaxed">
                  Our mill team will contact <strong className="text-fg">{email || 'you'}</strong>{' '}
                  with swatch dispatch details and mill pricing.
                </p>
                <div className="mt-6 w-full max-w-sm p-4 bg-bgAlt border border-line text-left font-mono text-xs space-y-2">
                  <div className="flex justify-between">
                    <span className="text-fgSubtle">Unit</span>
                    <span className="font-bold text-fg">{factory.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-fgSubtle">Volume</span>
                    <span className="font-bold text-fg tabular-nums">{meters.toLocaleString()} m</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-fgSubtle">Est. Rolls</span>
                    <span className="font-bold text-fg tabular-nums">~{estimatedRolls}</span>
                  </div>
                </div>
                <button
                  onClick={resetAndClose}
                  className="mt-7 bg-accent text-accentContrast text-xs font-bold uppercase tracking-wider px-6 py-3"
                >
                  Back to {siteConfig.brandName}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="p-6 space-y-5 flex-1">
                {selectedSwatches.length > 0 && (
                  <div className="border border-line bg-bgAlt p-4">
                    <div className="flex items-center gap-2 font-mono text-[10px] uppercase text-accent font-bold mb-3">
                      <PackageCheck className="w-3.5 h-3.5" />
                      Selected Swatches ({selectedSwatches.length})
                    </div>
                    <div className="space-y-2">
                      {selectedSwatches.map((sw) => (
                        <div key={sw.id} className="flex items-center justify-between gap-2 bg-panel border border-line p-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <img src={sw.image} alt={sw.name} className="w-10 h-10 object-cover shrink-0" />
                            <div className="min-w-0">
                              <span className="block text-xs font-semibold text-fg truncate">{sw.name}</span>
                              <span className="block font-mono text-[10px] text-fgSubtle">{sw.code} · {sw.gsm} GSM</span>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => onRemoveSwatch(sw.id)}
                            className="p-1.5 text-fgSubtle hover:text-rose-400"
                            aria-label={`Remove ${sw.name}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.16em] text-fgMuted mb-1.5">
                    Primary Mill / Loom Unit
                  </label>
                  <select
                    value={factoryId}
                    onChange={(e) => setFactoryId(e.target.value as FactoryId)}
                    className="w-full px-3 py-2.5 text-xs bg-bgAlt border border-line text-fg focus:outline-none focus:border-accent"
                  >
                    {FACTORIES.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.unitNumber} — {f.name} ({f.gsmRange})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="p-4 bg-bgAlt border border-line">
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="font-mono text-[10px] uppercase text-fgMuted">Volume (Metres)</span>
                    <span className="font-mono font-bold text-accent tabular-nums">
                      {meters.toLocaleString()} m
                    </span>
                  </div>
                  <input
                    type="range"
                    min={1000}
                    max={50000}
                    step={500}
                    value={meters}
                    onChange={(e) => setMeters(Number(e.target.value))}
                    className="w-full accent-[var(--accent)]"
                  />
                  <div className="mt-3 pt-3 border-t border-line flex justify-between font-mono text-[11px] text-fgMuted">
                    <span>Est. Rolls: <strong className="text-fg">~{estimatedRolls}</strong></span>
                    <span>Dispatch: <strong className="text-fg">{estimatedLeadDays}</strong></span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-mono text-[10px] uppercase text-fgMuted mb-1.5">
                      Full Name *
                    </label>
                    <input
                      required
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="w-full px-3 py-2.5 text-xs bg-bgAlt border border-line text-fg focus:outline-none focus:border-accent"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase text-fgMuted mb-1.5">
                      Company *
                    </label>
                    <input
                      required
                      type="text"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder="Brand or buyer"
                      className="w-full px-3 py-2.5 text-xs bg-bgAlt border border-line text-fg focus:outline-none focus:border-accent"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-mono text-[10px] uppercase text-fgMuted mb-1.5">
                    Business Email *
                  </label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="w-full px-3 py-2.5 text-xs bg-bgAlt border border-line text-fg focus:outline-none focus:border-accent"
                  />
                </div>

                <div>
                  <label className="block font-mono text-[10px] uppercase text-fgMuted mb-1.5">
                    Specifications &amp; Notes
                  </label>
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Target GSM, weave, width, finishing..."
                    className="w-full px-3 py-2.5 text-xs bg-bgAlt border border-line text-fg focus:outline-none focus:border-accent resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full flex items-center justify-center gap-2 bg-accent hover:opacity-90 text-accentContrast text-sm font-bold uppercase tracking-wider py-3.5 transition-opacity"
                >
                  Submit Inquiry
                  <ArrowRight className="w-4 h-4" />
                </button>

                <p className="text-[11px] text-center text-fgSubtle">
                  Direct phone:{' '}
                  <a href={siteConfig.phoneHref} className="font-mono text-fg hover:text-accent">
                    {siteConfig.phone}
                  </a>
                </p>
              </form>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
