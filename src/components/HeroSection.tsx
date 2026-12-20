import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowDownRight, ArrowRight, Sparkles } from 'lucide-react';
import { siteConfig } from '../data/siteConfig';
import { ThemeId } from '../data/themes';
import { WeaveCanvas } from './WeaveCanvas';

interface HeroSectionProps {
  onOpenRfq: () => void;
  liveOee: number;
  liveActiveLooms: number;
  theme: ThemeId;
}

const TICKER = [
  'AIR-JET SHIRTING',
  'RAPIER JACQUARD',
  'WATER-JET RIPSTOP',
  'SELVEDGE DENIM',
  'DUCK CANVAS',
  'COMBED POPLIN',
  'HERRINGBONE TWILL',
  '348 ACTIVE LOOMS',
  '4.6M METRES / MONTH',
];

export function HeroSection({ onOpenRfq, liveOee, liveActiveLooms, theme }: HeroSectionProps) {
  const heroRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '18%']);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.02, 1.14]);
  const contentY = useTransform(scrollYProgress, [0, 1], ['0%', '22%']);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.25]);

  return (
    <section
      id="top"
      ref={heroRef}
      className="relative min-h-[100svh] flex flex-col justify-between overflow-hidden bg-bg border-b border-line"
    >
      {/* Full-Bleed Parallax Factory Photograph */}
      <motion.div
        style={{ y: bgY, scale: bgScale }}
        className="absolute inset-0 z-0 will-change-transform"
      >
        <img
          src="/images/hero-mill.jpg"
          alt="Satvik Textile high-speed weaving hall"
          className="w-full h-full object-cover opacity-55"
        />
        <div className="hero-scrim absolute inset-0" />
      </motion.div>

      {/* Interactive Live Warp & Weft Thread Simulation */}
      <div className="absolute inset-0 z-[1]">
        <WeaveCanvas theme={theme} />
      </div>

      {/* Main Centered/Asymmetric Kinetic Content */}
      <motion.div
        style={{ y: contentY, opacity: contentOpacity }}
        className="relative z-10 max-w-[1380px] w-full mx-auto px-5 sm:px-8 pt-28 sm:pt-36 pb-12 flex-1 flex flex-col justify-center"
      >
        {/* Top Meta Badge */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2.5 self-start glass-surface border border-lineStrong px-3.5 py-1.5 rounded-full mb-7"
        >
          <Sparkles className="w-3.5 h-3.5 text-accent" />
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-fg">
            {siteConfig.headquarters}
          </span>
        </motion.div>

        {/* Bold Avant-Garde Kinetic Headline */}
        <div className="grid lg:grid-cols-12 gap-8 items-end">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-9"
          >
            <h1 className="font-display font-extrabold text-[clamp(2.9rem,8.4vw,7.4rem)] leading-[0.9] tracking-[-0.04em] text-fg">
              WEAVE
              <span className="text-accent">.</span>
              <br />
              SCALE<span className="text-accent2">.</span>{' '}
              <span className="inline-block text-transparent bg-clip-text bg-gradient-to-r from-[var(--accent)] to-[var(--accent-2)]">
                PRECISION
              </span>
            </h1>
          </motion.div>

          {/* Animated Rotating Loom Seal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.25 }}
            className="hidden lg:flex lg:col-span-3 justify-end pb-3"
          >
            <a
              href="#factories"
              className="relative w-32 h-32 flex items-center justify-center group"
              aria-label="Scroll to 4 factories"
            >
              <svg viewBox="0 0 120 120" className="w-full h-full animate-slow-spin">
                <defs>
                  <path
                    id="sealCircle"
                    d="M 60, 60 m -44, 0 a 44,44 0 1,1 88,0 a 44,44 0 1,1 -88,0"
                  />
                </defs>
                <text className="fill-fgMuted text-[9.5px] font-mono uppercase tracking-[0.26em]">
                  <textPath href="#sealCircle">
                    • SATVIK TEXTILE • 4 MILLS • 348 LOOMS
                  </textPath>
                </text>
              </svg>
              <div className="absolute w-12 h-12 rounded-full bg-accent text-accentContrast flex items-center justify-center group-hover:scale-110 transition-transform">
                <ArrowDownRight className="w-5 h-5" />
              </div>
            </a>
          </motion.div>
        </div>

        {/* Subtext + CTAs + Live Mini Telemetry Strip */}
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.18 }}
          className="mt-10 pt-8 border-t border-lineStrong grid lg:grid-cols-12 gap-8 items-center"
        >
          <p className="lg:col-span-5 text-[15px] sm:text-base text-fgMuted leading-relaxed">
            Four dedicated weaving factories engineered around{' '}
            <strong className="text-fg font-semibold">Air-Jet, Rapier, Water-Jet,</strong> and{' '}
            <strong className="text-fg font-semibold">Projectile &amp; Shuttle</strong> loom fleets
            — delivering 4.6M linear metres every month.
          </p>

          <div className="lg:col-span-4 flex flex-wrap items-center gap-3">
            <a
              href="#factories"
              className="inline-flex items-center gap-2 bg-accent hover:opacity-90 text-accentContrast text-sm font-semibold px-6 py-3.5 transition-all"
            >
              Explore 4 Factories
              <ArrowRight className="w-4 h-4" />
            </a>
            <button
              onClick={onOpenRfq}
              className="inline-flex items-center gap-2 glass-surface border border-lineStrong hover:border-accent text-fg text-sm font-medium px-5 py-3.5 transition-colors"
            >
              Request Swatches
            </button>
          </div>

          {/* Live Compact Metrics */}
          <div className="lg:col-span-3 flex items-center lg:justify-end gap-6">
            <div>
              <span className="block font-mono text-[9px] uppercase tracking-[0.18em] text-fgSubtle">
                Live OEE
              </span>
              <span className="font-display text-2xl font-bold text-live tabular-nums">
                {liveOee.toFixed(1)}%
              </span>
            </div>
            <div className="h-9 w-px bg-lineStrong" />
            <div>
              <span className="block font-mono text-[9px] uppercase tracking-[0.18em] text-fgSubtle">
                Running Now
              </span>
              <span className="font-display text-2xl font-bold text-fg tabular-nums">
                {liveActiveLooms}
                <span className="text-sm text-fgMuted font-normal">/348</span>
              </span>
            </div>
          </div>
        </motion.div>

        {/* Bottom 4 Bento Stat Counters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.3 }}
          className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-3"
        >
          {siteConfig.heroStats.map((stat, idx) => (
            <div
              key={stat.label}
              className="glass-surface border border-line hover:border-accentBorder p-4 sm:p-5 transition-colors"
            >
              <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.18em] text-fgSubtle">
                <span>{stat.label}</span>
                <span className="text-accent">0{idx + 1}</span>
              </div>
              <div className="mt-1.5 font-display text-3xl sm:text-4xl font-bold text-fg tabular-nums">
                {stat.value}
              </div>
              <p className="text-[11px] text-fgMuted mt-1">{stat.detail}</p>
            </div>
          ))}
        </motion.div>
      </motion.div>

      {/* Kinetic Ticker Strip */}
      <div className="relative z-10 border-t border-line bg-accent text-accentContrast py-2.5 overflow-hidden">
        <div className="animate-kinetic-ticker font-mono text-[11px] font-bold uppercase tracking-[0.2em]">
          {[...TICKER, ...TICKER].map((item, i) => (
            <span key={`${item}-${i}`} className="flex items-center shrink-0">
              <span className="px-7">{item}</span>
              <span className="opacity-50">✦</span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
