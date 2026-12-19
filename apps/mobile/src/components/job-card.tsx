import { View } from 'react-native';
import { bandColor, bandLabel, useTheme } from '@/lib/theme';
import type { ScoredJob } from '@/lib/types';
import { Chip, Chips, cleanTitle, placeText, Ring, salaryText, T } from './ui';

export function JobCard({ job }: { job: ScoredJob }) {
  const t = useTheme();
  const salary = salaryText(job);
  const flags = job.honesty.notes.filter((n) => n !== 'Salary not stated');
  return (
    <View style={{ backgroundColor: t.card, borderRadius: 22, borderWidth: 1.5, borderColor: t.ink, padding: 16, gap: 10 }}>
      <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
        <Ring job={job} />
        <View style={{ flex: 1 }}>
          <T size={17} weight="700" lines={2}>{cleanTitle(job.title)}</T>
          <T size={12} color="mute" lines={1}>{job.company} · {placeText(job)}</T>
        </View>
      </View>
      <Chips>
        <Chip label={bandLabel[job.band]} tone={job.band === 'strong' ? 'ok' : job.band === 'partly' ? 'warn' : 'bad'} />
        {salary ? <Chip label={salary} /> : <Chip label="Salary not stated" tone="warn" />}
        <Chip label={job.role} />
      </Chips>
      <View style={{ backgroundColor: t.fill, borderRadius: 12, padding: 10 }}><T size={13}>{job.reason}</T></View>
      <Chips>
        {job.matched.slice(0, 4).map((s) => <Chip key={s} label={s} tone="ok" />)}
        {job.missing.slice(0, 3).map((s) => <Chip key={s} label={s} tone="bad" />)}
      </Chips>
      <View style={{ borderRadius: 8, borderWidth: 1, borderStyle: 'dashed', borderColor: flags.length ? t.warn : t.ok, padding: 6 }}>
        <T size={12} style={{ color: flags.length ? t.warn : t.ok }} lines={2}>{flags.length ? flags.join(' · ') : 'Stack specific · no red flags in the posting'}</T>
      </View>
      <T size={11} color="mute" style={{ textAlign: 'center' }}>Tap for details</T>
    </View>
  );
}
