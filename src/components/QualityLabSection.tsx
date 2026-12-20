import { motion } from 'framer-motion';
import { ShieldCheck, ScanEye, FlaskConical, Gauge, Check } from 'lucide-react';
import { siteConfig } from '../data/siteConfig';
import { QA_PROCESS_STEPS } from '../data/millData';

const icons = [Gauge, ShieldCheck, ScanEye, FlaskConical];

const DEFECT_MATRIX = [
  { defect: 'Broken Ends', cause: 'Warp yarn break during shedding', control: 'Auto warp-stop motion' },
  { defect: 'Broken / Missing Picks', cause: 'Weft insertion interruption', control: 'Optical weft feeler' },
  { defect: 'Slubs & Thick Places', cause: 'Irregular yarn spin mass', control: 'Pre-warping CV% audit' },
  { defect: 'Oil Stains', cause: 'Lubrication drip contamination', control: 'Sealed head & vision cam' },
  { defect: 'Reed Marks', cause: 'Tension drift across beam width', control: 'Electronic let-off sync' },
];

export function QualityLabSection() {
  return (
    <section id="quality" className="py-20 lg:py-28 bg-bgAlt border-b border-line weave-hatch">
      <div className="max-w-[1380px] mx-auto px-5 sm:px-8">
        <div className="max-w-2xl mb-12 glass-surface border border-line p-6 inline-block">
          <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-accent font-bold">
            05 / Quality Control &amp; Testing
          </span>
          <h2 className="mt-2 font-display font-bold text-4xl sm:text-5xl leading-[0.98] tracking-[-0.03em] text-fg">
            Tested at Every Stage.
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {QA_PROCESS_STEPS.map((step, idx) => {
            const Icon = icons[idx];
            return (
              <motion.div
                key={step.code}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                className="p-6 bg-panel border border-line hover:border-accentBorder transition-colors flex flex-col justify-between gap-6"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] text-accent font-bold">{step.code}</span>
                    <div className="w-9 h-9 bg-accentSoft text-accent flex items-center justify-center">
                      <Icon className="w-4 h-4" />
                    </div>
                  </div>
                  <h3 className="mt-4 font-display font-bold text-lg text-fg">{step.title}</h3>
                  <p className="mt-2 text-xs text-fgMuted leading-relaxed">{step.detail}</p>
                </div>
                <div className="pt-3 border-t border-line font-mono text-xs font-bold text-live">
                  {step.metric}
                </div>
              </motion.div>
            );
          })}
        </div>

        <div className="grid lg:grid-cols-12 gap-4">
          <div className="lg:col-span-8 bg-panel border border-line p-6 overflow-x-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-bold text-lg text-fg">Defect Prevention Matrix</h3>
              <span className="font-mono text-[10px] font-bold text-live bg-liveSoft border border-liveBorder px-2.5 py-0.5">
                D65 STANDARD
              </span>
            </div>
            <table className="w-full text-left border-collapse min-w-[460px] text-xs">
              <thead>
                <tr className="border-b border-lineStrong font-mono text-[10px] uppercase text-fgSubtle">
                  <th className="pb-2.5 pr-4">Defect Class</th>
                  <th className="pb-2.5 pr-4">Root Cause</th>
                  <th className="pb-2.5">Mill Control</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {DEFECT_MATRIX.map((row) => (
                  <tr key={row.defect}>
                    <td className="py-3 pr-4 font-semibold text-fg">{row.defect}</td>
                    <td className="py-3 pr-4 text-fgMuted">{row.cause}</td>
                    <td className="py-3 font-mono text-[11px] text-accent font-bold">{row.control}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="lg:col-span-4 bg-panel border border-line p-6">
            <h3 className="font-display font-bold text-lg text-fg">Certifications</h3>
            <p className="mt-2 text-xs text-fgMuted leading-relaxed">
              Export-grade lab documentation delivered with every production lot.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {siteConfig.certifications.map((cert) => (
                <span
                  key={cert}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-bgAlt border border-line text-xs font-medium text-fg"
                >
                  <Check className="w-3.5 h-3.5 text-live" />
                  {cert}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
