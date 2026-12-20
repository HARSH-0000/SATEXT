export type ThemeId = 'obsidian' | 'cobalt' | 'emerald' | 'acid';

export interface ThemeOption {
  id: ThemeId;
  name: string;
  vibe: string;
  previewBg: string;
  previewAccent: string;
  previewAccent2: string;
  isLight?: boolean;
}

export const THEME_OPTIONS: ThemeOption[] = [
  {
    id: 'obsidian',
    name: 'Obsidian Molten',
    vibe: 'Carbon & Molten Amber',
    previewBg: '#07080B',
    previewAccent: '#FF5E1A',
    previewAccent2: '#E9B86C',
  },
  {
    id: 'cobalt',
    name: 'Arctic Cobalt',
    vibe: 'Swiss White & Electric Blue',
    previewBg: '#F3F6FB',
    previewAccent: '#1D4ED8',
    previewAccent2: '#0EA5E9',
    isLight: true,
  },
  {
    id: 'emerald',
    name: 'Emerald Titanium',
    vibe: 'Midnight Forest & Mint',
    previewBg: '#050D0B',
    previewAccent: '#10B981',
    previewAccent2: '#D8C79E',
  },
  {
    id: 'acid',
    name: 'Raw Chrome Acid',
    vibe: 'Graphite & Volt Lime',
    previewBg: '#0E0F11',
    previewAccent: '#C8F31D',
    previewAccent2: '#E5E7EB',
  },
];
