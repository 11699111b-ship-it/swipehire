import { type ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, Text, type TextStyle, useWindowDimensions, View, type ViewStyle } from 'react-native';
import { bandColor, useTheme } from '@/lib/theme';

export const useScale = () => { const { width } = useWindowDimensions(); return Math.min(Math.max(width / 390, 1), 1.2) * 1.1; };

const FACES: Record<string, string> = { '300': 'PlusJakartaSans_400Regular', '400': 'PlusJakartaSans_400Regular', normal: 'PlusJakartaSans_400Regular', '500': 'PlusJakartaSans_500Medium', '600': 'PlusJakartaSans_600SemiBold', '700': 'PlusJakartaSans_700Bold', bold: 'PlusJakartaSans_700Bold', '800': 'PlusJakartaSans_800ExtraBold', '900': 'PlusJakartaSans_800ExtraBold' };
// One family per weight: custom fonts on iOS ignore fontWeight.
export const face = (weight: TextStyle['fontWeight'] = '400', size = 14): TextStyle => ({ fontFamily: FACES[String(weight)] ?? FACES['400'], letterSpacing: size >= 22 ? -0.4 : size >= 17 ? -0.2 : 0 });

export function T({ children, size = 14, weight = '400', color, style, lines }: { children: ReactNode; size?: number; weight?: TextStyle['fontWeight']; color?: 'mute' | 'ok' | 'bad' | 'warn' | 'onInk'; style?: TextStyle; lines?: number }) {
  const t = useTheme();
  const k = useScale();
  return <Text numberOfLines={lines} style={[{ fontSize: size * k, ...face(weight, size), lineHeight: size >= 17 ? undefined : Math.round(size * k * 1.45), color: color ? t[color] : t.ink }, style]}>{children}</Text>;
}

export function Button({ label, onPress, kind = 'fill', disabled, style }: { label: string; onPress: () => void; kind?: 'fill' | 'outline' | 'ghost' | 'danger'; disabled?: boolean; style?: ViewStyle }) {
  const t = useTheme();
  const fill = kind === 'fill';
  const k = useScale();
  const border = kind === 'danger' ? t.bad : kind === 'ghost' ? t.line : t.ink;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} disabled={disabled} onPress={onPress}
      style={({ pressed }) => [{ minHeight: 52, borderRadius: 14, borderWidth: 2, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16, backgroundColor: fill ? t.ink : 'transparent', borderColor: disabled ? t.line : border, opacity: pressed ? 0.7 : 1 }, style]}>
      <Text style={{ ...face('700', 16), fontSize: 16 * k, color: disabled ? t.line : fill ? t.onInk : kind === 'danger' ? t.bad : kind === 'ghost' ? t.mute : t.ink }}>{label}</Text>
    </Pressable>
  );
}

export function Chip({ label, tone = 'plain', on, onPress }: { label: string; tone?: 'plain' | 'ok' | 'bad' | 'warn'; on?: boolean; onPress?: () => void }) {
  const t = useTheme();
  const k = useScale();
  const c = tone === 'ok' ? t.ok : tone === 'bad' ? t.bad : tone === 'warn' ? t.warn : t.mute;
  const body = (
    <View style={{ minHeight: onPress ? 40 : undefined, justifyContent: 'center', borderRadius: 999, borderWidth: 1, borderColor: on ? t.ink : tone === 'plain' ? t.line : c, backgroundColor: on ? t.ink : 'transparent', paddingHorizontal: 12, paddingVertical: 5 }}>
      <Text style={{ ...face('600', 13), fontSize: 13 * k, color: on ? t.onInk : tone === 'plain' ? t.ink : c }}>{label}</Text>
    </View>
  );
  return onPress ? <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress}>{body}</Pressable> : body;
}

export const Chips = ({ children }: { children: ReactNode }) => <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>{children}</View>;

export function Ring({ job, size = 54 }: { job: { score: number; band: 'strong' | 'partly' | 'stretch' }; size?: number }) {
  const t = useTheme();
  const k = useScale();
  size = size * Math.min(k, 1.15);
  return (
    <View accessibilityLabel={`Score ${job.score} out of 10`} style={{ width: size, height: size, borderRadius: size / 2, borderWidth: 5, borderColor: bandColor(t, job.band), alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ ...face('800', 22), fontSize: size * 0.32, color: t.ink }}>{job.score}<Text style={{ ...face('600'), fontSize: size * 0.18, color: t.mute }}>/10</Text></Text>
    </View>
  );
}

export function Meter({ label, n, max, tone, onPress }: { label: string; n: number; max: number; tone: 'ok' | 'bad'; onPress?: () => void }) {
  const t = useTheme();
  const k = useScale();
  const body = (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 32 }}>
      <Text style={{ ...face('500'), width: 150 * Math.min(k, 1.1), fontSize: 14 * k, color: t.ink }} numberOfLines={1}>{label}</Text>
      <View style={{ flex: 1, height: 10, borderRadius: 6, backgroundColor: t.fill, overflow: 'hidden' }}><View style={{ width: `${(n / Math.max(max, 1)) * 100}%`, height: '100%', backgroundColor: t[tone] }} /></View>
      <Text style={{ ...face('600'), width: 26, textAlign: 'right', fontSize: 13 * k, color: t.mute }}>{n}</Text>
    </View>
  );
  return onPress ? <Pressable accessibilityRole="button" onPress={onPress}>{body}</Pressable> : body;
}

export function Banner({ children, tone = 'warn' }: { children: ReactNode; tone?: 'warn' | 'bad' | 'ok' }) {
  const t = useTheme();
  const bg = tone === 'warn' ? t.warnBg : tone === 'bad' ? t.badBg : t.okBg;
  return <View style={{ borderRadius: 10, borderWidth: 1.5, borderColor: t[tone], backgroundColor: bg, padding: 10 }}>{typeof children === 'string' ? <T size={13}>{children}</T> : children}</View>;
}

export function Sheet({ visible, onClose, children }: { visible: boolean; onClose: () => void; children: ReactNode }) {
  const t = useTheme();
  return (
    <Modal transparent visible={visible} animationType="slide" onRequestClose={onClose}>
      <Pressable style={StyleSheet.absoluteFill} onPress={onClose}><View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' }} /></Pressable>
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: t.card, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 18, paddingBottom: 34, gap: 10 }}>{children}</View>
    </Modal>
  );
}

export const Screen = ({ children, pad = 16 }: { children: ReactNode; pad?: number }) => {
  const t = useTheme();
  return <View style={{ flex: 1, backgroundColor: t.bg, padding: pad }}>{children}</View>;
};

export const salaryText = (j: { minSalary: number | null; maxSalary: number | null; honesty: { salaryStated: boolean } }) =>
  j.honesty.salaryStated ? (j.minSalary === j.maxSalary ? `₹${j.maxSalary} LPA` : `₹${j.minSalary}-${j.maxSalary} LPA`) : null;
export const placeText = (j: { cities: string[]; workMode: string | null }) => [j.cities.slice(0, 2).join(', ') + (j.cities.length > 2 ? ` +${j.cities.length - 2}` : ''), j.workMode === 'Office' ? 'On-site' : j.workMode].filter(Boolean).join(' · ');

export const cleanTitle = (title: string) => title.replace(/\s*\(\d+\s*-\s*\d+\s*yrs?\)\s*$/i, '');
