import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import { siteConfig } from '../data/siteConfig';

interface NavbarProps {
  onOpenRfq: () => void;
  sampleCount: number;
}

const navLinks = [
  { label: 'Factories', href: '#factories' },
  { label: 'Telemetry', href: '#telemetry' },
  { label: 'Mechanics', href: '#mechanics' },
  { label: 'Fabrics', href: '#catalog' },
  { label: 'Quality', href: '#quality' },
];

export function Navbar({ onOpenRfq, sampleCount }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 px-4 sm:px-6 pt-3 sm:pt-4 pointer-events-none">
      <div
        className={`max-w-[1380px] mx-auto pointer-events-auto transition-all duration-300 border ${
          scrolled
            ? 'glass-surface border-lineStrong theme-shadow px-4 sm:px-6 h-14'
            : 'bg-transparent border-transparent px-2 sm:px-4 h-16'
        } flex items-center justify-between gap-4`}
      >
        {/* Brand */}
        <a href="#top" className="flex items-center gap-3 shrink-0 group">
          <div className="w-8 h-8 bg-accent text-accentContrast flex items-center justify-center relative overflow-hidden">
            <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" aria-hidden="true">
              <path d="M4 5H20M4 12H20M4 19H20" stroke="currentColor" strokeWidth="2.2" />
              <path d="M8 3V21M16 3V21" stroke="currentColor" strokeWidth="1.6" opacity="0.6" />
            </svg>
          </div>
          <div className="leading-none">
            <span className="font-display text-[17px] sm:text-[18px] font-bold tracking-tight text-fg">
              {siteConfig.brandName}
            </span>
            <span className="hidden sm:block font-mono text-[9px] uppercase tracking-[0.22em] text-fgMuted mt-0.5">
              Ichalkaranji · 4 Units
            </span>
          </div>
        </a>

        {/* Nav */}
        <nav
          className="hidden lg:flex items-center gap-1 border border-line glass-surface px-1.5 py-1 rounded-full"
          aria-label="Primary navigation"
        >
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="px-4 py-1.5 rounded-full text-[12px] font-medium text-fgMuted hover:text-fg hover:bg-panelHover transition-colors"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2.5">
          <div className="hidden xl:flex items-center gap-2 px-3 py-1.5 rounded-full border border-line glass-surface text-[10px] font-mono uppercase tracking-wider text-fgMuted">
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-live opacity-75" />
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-live" />
            </span>
            <span>348 Looms Live</span>
          </div>

          <button
            onClick={onOpenRfq}
            className="hidden sm:inline-flex items-center gap-2 bg-accent hover:opacity-90 text-accentContrast text-[12px] font-semibold px-4 py-2 transition-all"
          >
            <span>Request RFQ</span>
            {sampleCount > 0 && (
              <span className="font-mono text-[10px] bg-black/25 px-1.5 py-0.5 leading-none">
                {sampleCount}
              </span>
            )}
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden p-2 glass-surface border border-lineStrong text-fg"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="lg:hidden mt-2 pointer-events-auto glass-surface border border-lineStrong p-5 space-y-2 theme-shadow"
          >
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="block py-2.5 text-sm font-medium text-fg border-b border-line"
              >
                {link.label}
              </a>
            ))}
            <button
              onClick={() => {
                setMobileOpen(false);
                onOpenRfq();
              }}
              className="w-full mt-3 flex items-center justify-center gap-2 bg-accent text-accentContrast text-sm font-semibold py-3"
            >
              Request Bulk Quote / Samples {sampleCount > 0 ? `(${sampleCount})` : ''}
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
