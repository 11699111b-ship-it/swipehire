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
  const row = { backgroundColor: t.card, borderRadius: 14, borderWidth: 1, borderColor: t.line, padding: 16, gap: 10 } as const;
  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic" style={{ backgroundColor: t.bg }} contentContainerStyle={{ padding: 16, paddingTop: 20, gap: 14 }}>
      <View style={row}><T size={17} weight="800">Resume</T><T size={14} color="mute">{cv?.fileName}</T><Button label="Replace" kind="outline" onPress={() => setReplace(true)} /></View>
      <View style={row}><T size={17} weight="800">Preferences</T><T size={14} color="mute">{[prefs.cities.join(', '), prefs.workModes.join(', ')].filter(Boolean).join(' · ') || 'No location or work mode set'}</T><Button label="Edit locations and work mode" kind="outline" onPress={() => router.push('/onboarding/prefs')} /></View>
      <View style={row}><T size={17} weight="800">Your data</T><T size={14} color="mute" style={{ lineHeight: 20 }}>Resume skills, swipes and your shortlist are saved on this phone. Your resume text is read on our server and not stored there. Jobs come from hirist. Scores come from each posting's skills and experience range. Voice calls and skill grouping use ElevenLabs and Divyam.</T></View>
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
