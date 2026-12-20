import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Palette, X, Check } from 'lucide-react';
import { THEME_OPTIONS, ThemeId } from '../data/themes';

interface ThemeSwitcherProps {
  theme: ThemeId;
  onChangeTheme: (id: ThemeId) => void;
}

export function ThemeSwitcher({ theme, onChangeTheme }: ThemeSwitcherProps) {
  const [open, setOpen] = useState(false);
  const current = THEME_OPTIONS.find((t) => t.id === theme) ?? THEME_OPTIONS[0];

  return (
    <div className="fixed bottom-5 right-5 z-[60] flex flex-col items-end gap-2.5">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
            className="w-[272px] border border-lineStrong p-3.5 theme-shadow rounded-xl"
            style={{ backgroundColor: 'var(--panel)' }}
          >
            <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-line">
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-fgMuted">
                Theme Studio · 4 Looks
              </span>
              <button
                onClick={() => setOpen(false)}
                className="text-fgMuted hover:text-fg p-0.5"
                aria-label="Close theme switcher"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-1.5">
              {THEME_OPTIONS.map((opt) => {
                const active = opt.id === theme;
                return (
                  <button
                    key={opt.id}
                    onClick={() => onChangeTheme(opt.id)}
                    className={`w-full text-left p-2.5 flex items-center justify-between gap-3 border transition-all ${
                      active
                        ? 'border-accent bg-accentSoft'
                        : 'border-transparent hover:border-line hover:bg-panelHover'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className="w-8 h-8 shrink-0 border border-white/15 flex items-end justify-end p-1 relative overflow-hidden"
                        style={{ backgroundColor: opt.previewBg }}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full"
                          style={{ backgroundColor: opt.previewAccent }}
                        />
                        <span
                          className="w-2 h-2 rounded-full absolute top-1 left-1"
                          style={{ backgroundColor: opt.previewAccent2 }}
                        />
                      </div>
                      <div className="min-w-0">
                        <span className="block text-xs font-semibold text-fg truncate">
                          {opt.name}
                        </span>
                        <span className="block text-[10px] text-fgMuted truncate">
                          {opt.vibe}
                        </span>
                      </div>
                    </div>
                    {active && <Check className="w-4 h-4 text-accent shrink-0" />}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.96 }}
        onClick={() => setOpen((v) => !v)}
        style={{ backgroundColor: 'var(--panel)' }}
        className="border border-lineStrong hover:border-accent text-fg px-4 py-2.5 rounded-full flex items-center gap-2.5 theme-shadow transition-colors"
      >
        <Palette className="w-4 h-4 text-accent" />
        <span className="font-mono text-[10px] uppercase tracking-[0.16em] font-bold">
          {open ? 'Close' : current.name}
        </span>
        <span
          className="w-2.5 h-2.5 rounded-full ring-2 ring-line"
          style={{ backgroundColor: current.previewAccent }}
        />
      </motion.button>
    </div>
  );
}
