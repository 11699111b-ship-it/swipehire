import { router, useLocalSearchParams } from 'expo-router';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Banner, Button, Chip, Chips, placeText, Ring, salaryText, T } from '@/components/ui';
import { openApply } from '@/lib/apply';
import { useStore } from '@/lib/store';
import { bandLabel, useTheme } from '@/lib/theme';
import { goBack } from '@/lib/nav';
import { TalkSection } from '@/components/talk';

export default function JobDetail() {
  const t = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const job = useStore((s) => s.deck.find((j) => j.id === Number(id)));
  const applied = useStore((s) => (job ? s.applied[job.id] : undefined));
  const swiped = useStore((s) => (job ? s.swipes[job.id] : undefined));
  const { swipe } = useStore.getState();
  if (!job) return <Screen404 />;

  const salary = salaryText(job);
  const closed = job.status !== 'active';
  const desc = job.description.replace(/\n{3,}/g, '\n\n').trim();

  return (
    <SafeAreaView edges={['bottom']} style={{ flex: 1, backgroundColor: t.bg }}>
      <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={{ padding: 16, gap: 12 }}>
        <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
          <Ring job={job} />
          <View style={{ flex: 1 }}>
            <T size={18} weight="800">{job.title}</T>
            <T size={13} color="mute">{job.company} · {placeText(job)}</T>
            <T size={12} color="mute">{bandLabel[job.band]}{job.minExp !== null ? ` · ${job.minExp}-${job.maxExp} yrs` : ''}</T>
          </View>
        </View>
        {closed && <Banner tone="bad">This job is closed on hirist. You can't apply.</Banner>}
        {!job.url && !closed && !applied && <Banner>This posting comes from hirist's sample job data and has no live apply page. Apply wherever you normally would, then mark it applied here.</Banner>}
        <View style={{ backgroundColor: t.fill, borderRadius: 12, padding: 12 }}><T size={14}>Why {job.score}: {job.reason}</T></View>
        <TalkSection job={job} unlocked={swiped?.dir === 'right' || !!applied} />
        <T size={14} weight="800">You match</T>
        <Chips>{job.matched.length ? job.matched.map((s) => <Chip key={s} label={s} tone="ok" />) : <T size={13} color="mute">None of the must-haves yet.</T>}{job.niceMatched.map((s) => <Chip key={s} label={s} tone="ok" />)}</Chips>
        <T size={14} weight="800">Missing</T>
        <Chips>{job.missing.length ? job.missing.map((s) => <Chip key={s} label={s} tone="bad" />) : <T size={13} color="ok">No must-haves missing.</T>}</Chips>
        <T size={14} weight="800">Honesty check</T>
        <Chips>
          {salary ? <Chip label={`Salary stated: ${salary}`} tone="ok" /> : null}
          {job.honesty.notes.map((n) => <Chip key={n} label={n} tone="warn" />)}
          {job.honesty.stackSpecific && <Chip label="Stack is specific" tone="ok" />}
        </Chips>
        <T size={14} weight="800">From the posting</T>
        {desc.split(/\n+/).map((line) => line.trim()).filter(Boolean).map((line, i) => {
          const bullet = /^[-*•·]\s*/.test(line);
          const head = !bullet && line.length < 60 && /:$|^[A-Z][A-Za-z &/]+$/.test(line);
          const text = line.replace(/^[-*•·]\s*/, '');
          return head
            ? <T key={i} size={16} weight="800" style={{ marginTop: 10 }}>{text.replace(/:$/, '')}</T>
            : <View key={i} style={{ flexDirection: 'row', gap: 8 }}>{bullet && <T size={15}>•</T>}<T size={15} style={{ flex: 1, lineHeight: 23 }}>{text}</T></View>;
        })}
      </ScrollView>
      <View style={{ flexDirection: 'row', gap: 8, padding: 16, borderTopWidth: 1, borderTopColor: t.line, backgroundColor: t.card }}>
        {swiped?.dir === 'right' || applied ? (
          <Button label={applied ? 'Applied' : closed ? 'Apply unavailable' : job.url ? 'Apply on hirist' : 'Mark as applied'} disabled={closed || !!applied} style={{ flex: 1 }} onPress={() => openApply(job)} />
        ) : (
          <>
            <Button label={swiped ? 'Skipped' : 'Skip'} kind="outline" disabled={!!swiped} style={{ flex: 1 }} onPress={() => { swipe(job.id, 'left'); goBack(); }} />
            <Button label={swiped ? 'Save instead' : 'Save to shortlist'} style={{ flex: 1.4 }} onPress={() => { swipe(job.id, 'right'); goBack(); }} />
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

function Screen404() {
  const t = useTheme();
  return <View style={{ flex: 1, backgroundColor: t.bg, padding: 24, justifyContent: 'center' }}><T size={18} weight="800" style={{ textAlign: 'center' }}>That job isn't in your deck.</T><Button label="Back" onPress={() => goBack()} style={{ marginTop: 12 }} /></View>;
}
