import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, T } from '@/components/ui';
import { fetchDeck } from '@/lib/api';
import { useStore } from '@/lib/store';
import { useTheme } from '@/lib/theme';
import { goBack } from '@/lib/nav';

export default function Building() {
  const t = useTheme();
  const [error, setError] = useState<string | null>(null);
  const [empty, setEmpty] = useState(false);

  const build = useCallback(async () => {
    const { cv, prefs, setDeck } = useStore.getState();
    if (!cv) return router.replace('/onboarding');
    setError(null); setEmpty(false);
    try {
      const res = await fetchDeck(cv, prefs);
      if (res.jobs.length === 0) return setEmpty(true);
      setDeck(res.jobs);
      router.replace('/(tabs)');
    } catch (e) { setError(e instanceof Error ? e.message : 'Something went wrong.'); }
  }, []);
  useEffect(() => { build(); }, [build]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.bg, padding: 24, justifyContent: 'center' }}>
      {error || empty ? (
        <View style={{ gap: 14 }}>
          <T size={22} weight="800">{empty ? 'No jobs matched yet' : "Couldn't build your deck"}</T>
          <T color="mute">{empty ? 'Nothing in the job data matched those roles and places. Try broader roles or fewer filters.' : error}</T>
          {!empty && <Button label="Try again" onPress={build} />}
          <Button label={empty ? 'Change my preferences' : 'Back'} kind="outline" onPress={() => goBack()} />
        </View>
      ) : (
        <View style={{ alignItems: 'center', gap: 14 }}>
          <ActivityIndicator size="large" />
          <T size={20} weight="800">Building your deck</T>
          <T color="mute" style={{ textAlign: 'center' }}>Finding real jobs, then scoring each one against your skills and experience.</T>
        </View>
      )}
    </SafeAreaView>
  );
}
