import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { Button, Sheet, T } from '@/components/ui';
import { useStore } from '@/lib/store';
import { useTheme } from '@/lib/theme';

export default function Settings() {
  const t = useTheme();
  const { prefs, cv } = useStore();
  const [replace, setReplace] = useState(false);
  const [clear, setClear] = useState(false);
  const row = { backgroundColor: t.card, borderRadius: 14, borderWidth: 1, borderColor: t.line, padding: 12, gap: 6 } as const;
  return (
    <ScrollView style={{ backgroundColor: t.bg }} contentContainerStyle={{ padding: 16, gap: 12 }}>
      <View style={row}><T size={14} weight="700">Resume</T><T size={12} color="mute">{cv?.fileName}</T><Button label="Replace" kind="outline" onPress={() => setReplace(true)} /></View>
      <View style={row}><T size={14} weight="700">Preferences</T><T size={12} color="mute">{[prefs.cities.join(', '), prefs.workModes.join(', ')].filter(Boolean).join(' · ') || 'No location or work mode set'}</T><Button label="Edit locations and work mode" kind="outline" onPress={() => router.push('/onboarding/prefs')} /></View>
      <View style={row}><T size={14} weight="700">Your data</T><T size={12} color="mute">Resume skills, swipes and your shortlist are saved on this phone. Your resume text is sent to our server to be read and is not stored there. Jobs come from hirist. Scores are computed from each posting's skills and experience range, not decided by hirist.</T></View>
      <Button label="Clear all my data" kind="danger" onPress={() => setClear(true)} />
      <Sheet visible={replace} onClose={() => setReplace(false)}>
        <T size={17} weight="700">Replace your resume?</T>
        <T size={13} color="mute">We will re-score your deck. Your swipes, shortlist and applied jobs stay.</T>
        <Button label="Choose new resume" onPress={() => { setReplace(false); router.push('/onboarding'); }} />
        <Button label="Cancel" kind="ghost" onPress={() => setReplace(false)} />
      </Sheet>
      <Sheet visible={clear} onClose={() => setClear(false)}>
        <T size={17} weight="700">Clear everything?</T>
        <T size={13} color="mute">This removes your resume, swipes, shortlist and applied list from this phone. It cannot be undone.</T>
        <Button label="Clear all data" kind="danger" onPress={() => { useStore.getState().reset(); setClear(false); router.replace('/onboarding'); }} />
        <Button label="Cancel" kind="ghost" onPress={() => setClear(false)} />
      </Sheet>
    </ScrollView>
  );
}
