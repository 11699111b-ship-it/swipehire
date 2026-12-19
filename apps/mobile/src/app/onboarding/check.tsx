import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Chip, Chips, T } from '@/components/ui';
import { useStore } from '@/lib/store';
import { useTheme } from '@/lib/theme';

export default function Check() {
  const t = useTheme();
  const cv = useStore((s) => s.cv);
  const setCv = useStore((s) => s.setCv);
  const [years, setYears] = useState(cv?.years !== undefined ? String(cv.years) : '');
  const [add, setAdd] = useState('');
  if (!cv) return null;

  const addSkill = () => { const s = add.trim(); if (s && !cv.skills.some((k) => k.toLowerCase() === s.toLowerCase())) setCv({ ...cv, skills: [...cv.skills, s] }); setAdd(''); };
  const next = () => { const n = parseFloat(years); setCv({ ...cv, years: Number.isFinite(n) ? n : undefined }); router.push('/onboarding/prefs'); };
  const field = { borderWidth: 1.5, borderColor: t.line, borderRadius: 10, padding: 10, color: t.ink, fontSize: 15 } as const;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }}>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 14 }} keyboardShouldPersistTaps="handled">
        <T size={24} weight="800">Is this you?</T>
        <T size={13} color="mute">{cv.fileName}. Everything here was read from your resume. Tap a skill to remove it.</T>
        <View style={{ gap: 6 }}>
          <T size={12} color="mute">YEARS OF EXPERIENCE</T>
          <TextInput value={years} onChangeText={setYears} keyboardType="decimal-pad" placeholder="e.g. 4" placeholderTextColor={t.mute} style={field} accessibilityLabel="Years of experience" />
        </View>
        <View style={{ gap: 8 }}>
          <T size={12} color="mute">SKILLS WE FOUND ({cv.skills.length})</T>
          {cv.skills.length === 0 && <T size={13} color="warn">We found no skills. Add the ones you have below.</T>}
          <Chips>{cv.skills.map((s) => <Chip key={s} label={`${s}  ×`} on onPress={() => setCv({ ...cv, skills: cv.skills.filter((k) => k !== s) })} />)}</Chips>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <TextInput value={add} onChangeText={setAdd} onSubmitEditing={addSkill} placeholder="Add a skill" placeholderTextColor={t.mute} style={[field, { flex: 1 }]} accessibilityLabel="Add a skill" />
            <Button label="Add" kind="outline" onPress={addSkill} style={{ minHeight: 44 }} />
          </View>
        </View>
        <Button label="Looks right" onPress={next} disabled={cv.skills.length === 0} />
      </ScrollView>
    </SafeAreaView>
  );
}
