import Ionicons from '@expo/vector-icons/Ionicons';
import { View } from 'react-native';
import { T } from '@/components/ui';
import { useTheme } from '@/lib/theme';

export const BRAND = '#1f8f5a';

// Two stacked job cards, the front one already liked.
export function LogoMark({ size = 64 }: { size?: number }) {
  const card = { position: 'absolute', width: size * 0.46, height: size * 0.6, borderRadius: size * 0.09, top: size * 0.2 } as const;
  return (
    <View style={{ width: size, height: size, borderRadius: size * 0.26, backgroundColor: BRAND, overflow: 'hidden' }}>
      <View style={{ ...card, left: size * 0.17, backgroundColor: 'rgba(255,255,255,0.35)', transform: [{ rotate: '-14deg' }] }} />
      <View style={{ ...card, left: size * 0.36, backgroundColor: '#fff', transform: [{ rotate: '8deg' }], alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name="heart" size={size * 0.24} color={BRAND} />
      </View>
    </View>
  );
}

export function Wordmark({ size = 22 }: { size?: number }) {
  return <T size={size} weight="800">Swipe<T size={size} weight="800" style={{ color: BRAND }}>Hire</T></T>;
}

export function Logo({ size = 32 }: { size?: number }) {
  return <View style={{ flexDirection: 'row', alignItems: 'center', gap: size * 0.3 }}><LogoMark size={size} /><Wordmark size={size * 0.62} /></View>;
}

export function Splash() {
  const t = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: t.bg, alignItems: 'center', justifyContent: 'center', gap: 14 }}>
      <LogoMark size={96} />
      <Wordmark size={34} />
      <T color="mute">Jobs that actually fit you</T>
    </View>
  );
}
