import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { useTheme } from '@/lib/theme';

export default function TabsLayout() {
  const t = useTheme();
  const icon = (name: keyof typeof Ionicons.glyphMap) => ({ color, size }: { color: any; size: number }) => <Ionicons name={name} size={size} color={color} />;
  return (
    <Tabs screenOptions={{ tabBarLabelStyle: { fontFamily: 'PlusJakartaSans_600SemiBold' }, headerShown: false, tabBarActiveTintColor: t.ink, tabBarInactiveTintColor: t.mute, tabBarStyle: { backgroundColor: t.card, borderTopColor: t.line } }}>
      <Tabs.Screen name="index" options={{ title: 'Deck', tabBarIcon: icon('layers-outline') }} />
      <Tabs.Screen name="shortlist" options={{ title: 'Shortlist', tabBarIcon: icon('bookmark-outline') }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile', tabBarIcon: icon('person-outline') }} />
    </Tabs>
  );
}
