
const light = { bg: '#f6f6f8', card: '#ffffff', ink: '#1c1c1e', mute: '#6b6b70', line: '#d4d4d9', fill: '#ececef', ok: '#2e8b57', warn: '#c47a00', bad: '#c0392b', accent: '#2f6df6', onInk: '#ffffff', okBg: '#e8f5ee', badBg: '#fbeceb', warnBg: '#fff4e0' };
const dark = { bg: '#0f0f11', card: '#1b1b1e', ink: '#f2f2f4', mute: '#9a9aa2', line: '#34343a', fill: '#26262b', ok: '#4cc283', warn: '#e0a030', bad: '#ef6b5b', accent: '#6b9bff', onInk: '#111111', okBg: '#16301f', badBg: '#3a1f1c', warnBg: '#3a2c10' };

export type Theme = typeof light;
// Owner chose the light theme for every device; `dark` is kept for later.
export const useTheme = (): Theme => light;
export const darkTheme = dark;
export const bandColor = (t: Theme, band: 'strong' | 'partly' | 'stretch') => (band === 'strong' ? t.ok : band === 'partly' ? t.warn : t.bad);
export const bandLabel = { strong: 'Strong fit', partly: 'Partly fits', stretch: 'Stretch' } as const;
