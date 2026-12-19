import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Banner, Button, Chip, Chips, Meter, T } from '@/components/ui';
import { fetchThemes } from '@/lib/api';
import { isShortlisted, profileStats, type ThemeGroup, useStore } from '@/lib/store';
import { useTheme } from '@/lib/theme';

export default function Profile() {
  const t = useTheme();
  const { cv, deck, applied, swipes, prefs } = useStore();
  const [role, setRole] = useState<string | null>(null);
  const [themes, setThemes] = useState<ThemeGroup[]>([]);
  const [grouped, setGrouped] = useState(false);
  const items = useMemo(() => [...new Set(deck.filter((j) => isShortlisted(j.id, swipes, applied)).flatMap((j) => [...j.matched, ...j.missing]))].sort(), [deck, swipes, applied]);
  const itemsKey = items.join('|');
  useEffect(() => {
    if (items.length < 2) return;
    let live = true;
    fetchThemes(items).then((r) => { if (live) { setThemes(r.themes); setGrouped(r.grouped); } }).catch(() => {});
    return () => { live = false; };
  }, [itemsKey]); // eslint-disable-line react-hooks/exhaustive-deps
  const { jobs, appliedCount, strengths, gaps } = profileStats(deck, applied, swipes, role, themes);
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
            <T color="mute" style={{ textAlign: 'center' }}>Swipe right on jobs you like. We add up what each one says about your resume.</T>
            <Button label="Go to my deck" kind="outline" onPress={() => router.push('/(tabs)')} style={{ alignSelf: 'stretch' }} />
          </View>
        ) : (
          <>
            <T size={13} color="mute">Across your {jobs.length} shortlisted job{jobs.length === 1 ? '' : 's'}{appliedCount ? ` (${appliedCount} applied)` : ''}{role ? ` as ${role}` : ''}. Bars show how many of them ask for it.{grouped ? ' Similar skill names are grouped.' : ''}</T>
            {jobs.length < 3 && <Banner>{`Based on ${jobs.length} job${jobs.length === 1 ? '' : 's'}. Shortlist a few more for a clearer picture.`}</Banner>}
            <View style={card}><T size={16} weight="800">Strengths</T>{strengths.length ? strengths.map((g) => <Meter key={g.name} label={g.name} n={g.n} max={max} tone="ok" />) : <T size={13} color="mute">None matched yet.</T>}</View>
            <View style={card}>
              <T size={16} weight="800">Gaps</T>
              {gaps.length ? gaps.map((g) => <Meter key={g.name} label={g.name} n={g.n} max={max} tone="bad" onPress={() => router.push({ pathname: '/gap/[skill]', params: { skill: g.members.join('|'), name: g.name } })} />) : <T size={13} color="mute">No missing must-haves. Nice.</T>}
              {gaps.length > 0 && <T size={11} color="mute">Tap a gap to see which jobs it affected.</T>}
            </View>
          </>
        )}
        {reasons.length > 0 && <View style={card}><T size={14} weight="800">Why you skipped</T><Chips>{reasons.map(([r, n]) => <Chip key={r} label={`${r} ${n}`} />)}</Chips></View>}
      </ScrollView>
    </SafeAreaView>
  );
}
