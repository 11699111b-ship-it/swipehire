import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Banner, Button, Chip, Chips, Meter, T } from '@/components/ui';
import { profileStats, useStore } from '@/lib/store';
import { useTheme } from '@/lib/theme';

export default function Profile() {
  const t = useTheme();
  const { cv, deck, applied, swipes, prefs } = useStore();
  const [role, setRole] = useState<string | null>(null);
  const { jobs, strengths, gaps } = profileStats(deck, applied, role);
  const max = Math.max(jobs.length, 1);
  const skips = Object.values(swipes).filter((s) => s.dir === 'left' && s.reason);
  const reasons = ['Salary', 'Stack', 'Location', 'Company', 'Other'].map((r) => [r, skips.filter((s) => s.reason === r).length] as const).filter(([, n]) => n > 0);
  const card = { backgroundColor: t.card, borderRadius: 14, borderWidth: 1, borderColor: t.line, padding: 12, gap: 8 } as const;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <T size={22} weight="800">Profile</T>
          <Pressable accessibilityRole="button" accessibilityLabel="Settings" onPress={() => router.push('/settings')} hitSlop={12}><T size={13} color="mute">⚙ Settings</T></Pressable>
        </View>
        <View style={card}>
          <T size={14} weight="700" lines={1}>{cv?.fileName ?? 'Resume'}</T>
          <T size={12} color="mute">{cv?.years !== undefined ? `${cv.years} yrs · ` : ''}{cv?.skills.length ?? 0} skills</T>
          <Pressable accessibilityRole="button" onPress={() => router.push('/onboarding')}><T size={13} weight="700">Replace resume</T></Pressable>
        </View>
        <View style={card}>
          <T size={11} color="mute">APPLYING FOR</T>
          <Chips>{prefs.roles.map((r, i) => <Chip key={r} label={`${r}${i === 0 ? ' · main' : ''}${prefs.pausedRoles.includes(r) ? ' · paused' : ''}`} on={!prefs.pausedRoles.includes(r)} />)}<Chip label="Edit" onPress={() => router.push('/roles')} /></Chips>
        </View>
        {prefs.roles.length > 1 && (
          <Chips><Chip label="All roles" on={role === null} onPress={() => setRole(null)} />{prefs.roles.map((r) => <Chip key={r} label={r} on={role === r} onPress={() => setRole(r)} />)}</Chips>
        )}
        {jobs.length === 0 ? (
          <View style={{ padding: 24, gap: 10, alignItems: 'center' }}>
            <T size={18} weight="800" style={{ textAlign: 'center' }}>Your strengths and gaps show up here</T>
            <T color="mute" style={{ textAlign: 'center' }}>Apply to a job and mark it applied. We'll add up what each one said about you.</T>
            <Button label="Open my shortlist" kind="outline" onPress={() => router.push('/(tabs)/shortlist')} style={{ alignSelf: 'stretch' }} />
          </View>
        ) : (
          <>
            <T size={12} color="mute">Based on the {jobs.length} job{jobs.length === 1 ? '' : 's'} you applied to{role ? ` as ${role}` : ''}</T>
            {jobs.length === 1 && <Banner>Based on 1 job. Apply to more for a clearer picture.</Banner>}
            <View style={card}><T size={14} weight="800">Strengths</T>{strengths.length ? strengths.map(([s, n]) => <Meter key={s} label={s} n={n} max={max} tone="ok" />) : <T size={13} color="mute">None matched yet.</T>}</View>
            <View style={card}>
              <T size={14} weight="800">Gaps</T>
              {gaps.length ? gaps.map(([s, n]) => <Meter key={s} label={s} n={n} max={max} tone="bad" onPress={() => router.push(`/gap/${encodeURIComponent(s)}`)} />) : <T size={13} color="mute">No missing must-haves. Nice.</T>}
              {gaps.length > 0 && <T size={11} color="mute">Tap a gap to see which jobs it affected.</T>}
            </View>
          </>
        )}
        {reasons.length > 0 && <View style={card}><T size={14} weight="800">Why you skipped</T><Chips>{reasons.map(([r, n]) => <Chip key={r} label={`${r} ${n}`} />)}</Chips></View>}
      </ScrollView>
    </SafeAreaView>
  );
}
