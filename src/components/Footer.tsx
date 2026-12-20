import { Phone, MapPin, ArrowUpRight } from 'lucide-react';
import { siteConfig } from '../data/siteConfig';
import { FACTORIES } from '../data/millData';

interface FooterProps {
  onOpenRfq: () => void;
}

export function Footer({ onOpenRfq }: FooterProps) {
  return (
    <footer className="bg-bg text-fg border-t border-line">
      <div className="border-b border-line">
        <div className="max-w-[1380px] mx-auto px-5 sm:px-8 py-16 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <h2 className="font-display font-extrabold text-4xl sm:text-5xl lg:text-6xl leading-[0.95] tracking-[-0.03em] max-w-3xl">
            Let&apos;s weave your next{' '}
            <span className="text-accent">production run.</span>
          </h2>
          <button
            onClick={onOpenRfq}
            className="shrink-0 inline-flex items-center gap-2 bg-accent hover:opacity-90 text-accentContrast text-xs font-bold uppercase tracking-[0.16em] px-7 py-4 transition-opacity self-start lg:self-auto"
          >
            Request Swatch Kit &amp; Quote
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="max-w-[1380px] mx-auto px-5 sm:px-8 py-14 grid sm:grid-cols-2 lg:grid-cols-4 gap-10">
        <div>
          <div className="font-display font-bold text-2xl text-fg">{siteConfig.brandName}</div>
          <p className="mt-3 text-xs text-fgMuted leading-relaxed max-w-xs">
            {siteConfig.tagline}
          </p>
        </div>

        <div>
          <h3 className="font-mono text-[10px] uppercase tracking-[0.18em] text-fgSubtle mb-4">
            Four Weaving Units
          </h3>
          <ul className="space-y-2.5 text-xs text-fgMuted">
            {FACTORIES.map((f) => (
              <li key={f.id}>
                <a href="#factories" className="hover:text-accent transition-colors">
                  {f.unitNumber} · {f.name}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="font-mono text-[10px] uppercase tracking-[0.18em] text-fgSubtle mb-4">
            Navigation
          </h3>
          <ul className="space-y-2.5 text-xs text-fgMuted">
            <li><a href="#factories" className="hover:text-accent">Factories &amp; Looms</a></li>
            <li><a href="#telemetry" className="hover:text-accent">Live Loom Pulse</a></li>
            <li><a href="#mechanics" className="hover:text-accent">Loom Physics</a></li>
            <li><a href="#catalog" className="hover:text-accent">Fabric Library</a></li>
            <li><a href="#quality" className="hover:text-accent">Quality &amp; Testing</a></li>
          </ul>
        </div>

        <div>
          <h3 className="font-mono text-[10px] uppercase tracking-[0.18em] text-fgSubtle mb-4">
            Contact
          </h3>
          <ul className="space-y-3.5 text-xs text-fg">
            <li className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-accent shrink-0 mt-0.5" />
              <span>{siteConfig.headquarters}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-accent shrink-0" />
              <a
                href={siteConfig.phoneHref}
                className="font-mono hover:text-accent transition-colors"
              >
                {siteConfig.phone}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-line py-5">
        <div className="max-w-[1380px] mx-auto px-5 sm:px-8 font-mono text-[11px] text-fgSubtle">
          © {new Date().getFullYear()} {siteConfig.fullLegalName}. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
