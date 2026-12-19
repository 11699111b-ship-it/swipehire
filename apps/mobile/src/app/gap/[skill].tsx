import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, View } from 'react-native';
import { Ring, T } from '@/components/ui';
import { useStore } from '@/lib/store';
import { useTheme } from '@/lib/theme';

export default function GapDetail() {
  const t = useTheme();
  const { skill } = useLocalSearchParams<{ skill: string }>();
  const name = decodeURIComponent(skill ?? '');
  const { deck, applied } = useStore();
  const jobs = deck.filter((j) => applied[j.id] && j.missing.includes(name));
  const total = deck.filter((j) => applied[j.id]).length;
  return (
    <ScrollView style={{ backgroundColor: t.bg }} contentContainerStyle={{ padding: 16, gap: 12 }}>
      <T size={26} weight="800">{name}</T>
      <T color="mute">Missing in {jobs.length} of {total} jobs you applied to</T>
      <T size={14} weight="800">Jobs it affected</T>
      {jobs.map((j) => (
        <Pressable key={j.id} accessibilityRole="button" onPress={() => router.push(`/job/${j.id}`)} style={{ flexDirection: 'row', gap: 10, alignItems: 'center', backgroundColor: t.card, borderRadius: 14, borderWidth: 1, borderColor: t.line, padding: 12 }}>
          <Ring job={j} size={42} />
          <View style={{ flex: 1 }}><T size={14} weight="700" lines={2}>{j.title}</T><T size={12} color="mute">{j.company}</T></View>
        </Pressable>
      ))}
      <View style={{ backgroundColor: t.fill, borderRadius: 12, padding: 12 }}>
        <T size={13}>Your resume doesn't show {name}. If you have used it, add it to your resume. If you haven't, it's a skill to learn.</T>
      </View>
    </ScrollView>
  );
}
