/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: 'var(--bg)',
        bgAlt: 'var(--bg-alt)',
        panel: 'var(--panel)',
        panelHover: 'var(--panel-hover)',
        fg: 'var(--fg)',
        fgMuted: 'var(--fg-muted)',
        fgSubtle: 'var(--fg-subtle)',
        accent: 'var(--accent)',
        accent2: 'var(--accent-2)',
        accentContrast: 'var(--accent-contrast)',
        accentSoft: 'var(--accent-soft)',
        accentBorder: 'var(--accent-border)',
        line: 'var(--line)',
        lineStrong: 'var(--line-strong)',
        live: 'var(--live)',
        liveSoft: 'var(--live-soft)',
        liveBorder: 'var(--live-border)',
        warn: 'var(--warn)',
        warnSoft: 'var(--warn-soft)',
      },
      fontFamily: {
        display: ['"Syne"', 'system-ui', 'sans-serif'],
        sans: ['"Outfit"', 'system-ui', 'sans-serif'],
        mono: ['"Space Mono"', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
};
