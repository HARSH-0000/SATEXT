import { useState, useEffect, useMemo } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { FactoryExplorer } from './components/FactoryExplorer';
import { LiveTelemetryDashboard } from './components/LiveTelemetryDashboard';
import { LoomMechanicsSection } from './components/LoomMechanicsSection';
import { FabricCatalog } from './components/FabricCatalog';
import { QualityLabSection } from './components/QualityLabSection';
import { RfqDrawer } from './components/RfqDrawer';
import { Footer } from './components/Footer';
import { ThemeSwitcher } from './components/ThemeSwitcher';
import { SatvikChatbot } from './components/SatvikChatbot';
import { FABRIC_SWATCHES, FabricSwatch, FactoryId, FactoryUnit } from './data/millData';
import { ThemeId } from './data/themes';

const VALID_THEMES: ThemeId[] = ['obsidian', 'cobalt', 'emerald', 'acid'];

export default function App() {
  const [theme, setTheme] = useState<ThemeId>(() => {
    try {
      const saved = window.localStorage.getItem('satvik-theme') as ThemeId | null;
      return saved && VALID_THEMES.includes(saved) ? saved : 'obsidian';
    } catch {
      return 'obsidian';
    }
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      window.localStorage.setItem('satvik-theme', theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  const [selectedFactoryId, setSelectedFactoryId] = useState<FactoryId>('air-jet');
  const [selectedSampleIds, setSelectedSampleIds] = useState<string[]>([]);
  const [rfqOpen, setRfqOpen] = useState(false);
  const [preselectedFactoryId, setPreselectedFactoryId] = useState<FactoryId | null>(null);

  const [tick, setTick] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => setTick((t) => t + 1), 2400);
    return () => window.clearInterval(id);
  }, [paused]);

  const liveOee = useMemo(() => Number((89.8 + Math.sin(tick * 0.65) * 0.65).toFixed(1)), [tick]);
  const liveActiveLooms = useMemo(() => 331 + Math.round(Math.cos(tick * 0.5) * 3), [tick]);

  const selectedSwatches = useMemo(
    () => FABRIC_SWATCHES.filter((sw) => selectedSampleIds.includes(sw.id)),
    [selectedSampleIds]
  );

  const handleToggleSample = (swatch: FabricSwatch) => {
    setSelectedSampleIds((prev) =>
      prev.includes(swatch.id) ? prev.filter((id) => id !== swatch.id) : [...prev, swatch.id]
    );
  };

  const handleRemoveSwatch = (id: string) => {
    setSelectedSampleIds((prev) => prev.filter((item) => item !== id));
  };

  const handleRequestQuoteForFactory = (factory: FactoryUnit) => {
    setPreselectedFactoryId(factory.id);
    setRfqOpen(true);
  };

  const handleOpenRfq = () => {
    setPreselectedFactoryId(selectedFactoryId);
    setRfqOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-bg text-fg">
      <Navbar onOpenRfq={handleOpenRfq} sampleCount={selectedSampleIds.length} />

      <main className="flex-1">
        <HeroSection
          onOpenRfq={handleOpenRfq}
          liveOee={liveOee}
          liveActiveLooms={liveActiveLooms}
          theme={theme}
        />

        <FactoryExplorer
          selectedFactoryId={selectedFactoryId}
          onSelectFactory={setSelectedFactoryId}
          onRequestQuoteForFactory={handleRequestQuoteForFactory}
        />

        <LiveTelemetryDashboard
          tick={tick}
          paused={paused}
          onTogglePause={() => setPaused((p) => !p)}
          liveOee={liveOee}
          liveActiveLooms={liveActiveLooms}
        />

        <LoomMechanicsSection />

        <FabricCatalog
          selectedSampleIds={selectedSampleIds}
          onToggleSample={handleToggleSample}
          onOpenRfq={handleOpenRfq}
        />

        <QualityLabSection />
      </main>

      <Footer onOpenRfq={handleOpenRfq} />

      <RfqDrawer
        open={rfqOpen}
        onClose={() => setRfqOpen(false)}
        selectedSwatches={selectedSwatches}
        onRemoveSwatch={handleRemoveSwatch}
        preselectedFactoryId={preselectedFactoryId}
      />

      <SatvikChatbot />

      <ThemeSwitcher theme={theme} onChangeTheme={setTheme} />
    </div>
  );
}
