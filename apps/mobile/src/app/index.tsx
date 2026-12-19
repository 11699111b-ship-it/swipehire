import { Redirect } from 'expo-router';
import { useHydrated, useStore } from '@/lib/store';

export default function Index() {
  const hydrated = useHydrated();
  const ready = useStore((s) => !!s.cv && s.deck.length > 0);
  if (!hydrated) return null;
  return <Redirect href={ready ? '/(tabs)' : '/onboarding'} />;
}
