import { View } from 'react-native';
import { bandColor, bandLabel, useTheme } from '@/lib/theme';
import type { ScoredJob } from '@/lib/types';
import { Chip, Chips, cleanTitle, placeText, Ring, salaryText, T } from './ui';

const expText = (j: ScoredJob) => (j.minExp !== null && j.maxExp !== null ? `${j.minExp}-${j.maxExp} yrs` : null);

export function JobCard({ job }: { job: ScoredJob }) {
  const t = useTheme();
  const salary = salaryText(job);
  const flags = job.honesty.notes.filter((n) => n !== 'Salary not stated');
  const facts = [salary ?? 'Salary not stated', expText(job)].filter(Boolean).join('  ·  ');
  return (
    <View style={{ flex: 1, backgroundColor: t.card, borderRadius: 24, borderWidth: 1.5, borderColor: t.line, padding: 20, gap: 16, overflow: 'hidden', shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 16, shadowOffset: { width: 0, height: 6 } }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <Ring job={job} size={72} />
        <View style={{ flex: 1, gap: 2 }}>
          <T size={16} weight="800" style={{ color: bandColor(t, job.band) }}>{bandLabel[job.band]}</T>
          <T size={15} color={salary ? undefined : 'warn'} weight="600">{facts}</T>
        </View>
      </View>

      <View style={{ gap: 4 }}>
        <T size={24} weight="800" lines={3}>{cleanTitle(job.title)}</T>
        <T size={16} color="mute" lines={1}>{job.company}</T>
        <T size={15} color="mute" lines={1}>{placeText(job)}</T>
      </View>

      <T size={17} lines={3}>{job.reason}</T>

      <View style={{ gap: 8 }}>
        {job.matched.length > 0 && <Chips>{job.matched.slice(0, 4).map((s) => <Chip key={s} label={`✓ ${s}`} tone="ok" />)}</Chips>}
        {job.missing.length > 0 && <Chips>{job.missing.slice(0, 3).map((s) => <Chip key={s} label={`✗ ${s}`} tone="bad" />)}</Chips>}
      </View>

      <View style={{ flex: 1 }} />
      {flags.length > 0 && <T size={14} color="warn" lines={2}>⚠ {flags.join(' · ')}</T>}
      <T size={13} color="mute" style={{ textAlign: 'center' }}>Tap for full details · {job.role}</T>
    </View>
  );
}
