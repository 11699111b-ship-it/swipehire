import { Redirect } from 'expo-router';
import { Splash } from '@/components/logo';
import { useHydrated, useStore } from '@/lib/store';

export default function Index() {
  const hydrated = useHydrated();
  const ready = useStore((s) => !!s.cv && s.deck.length > 0);
  if (!hydrated) return <Splash />;
  return <Redirect href={ready ? '/(tabs)' : '/onboarding'} />;
}
