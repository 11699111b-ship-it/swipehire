import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';
import { voiceAgent, type Persona } from '@/lib/api';
import { useStore } from '@/lib/store';
import { useTheme } from '@/lib/theme';
import type { ScoredJob } from '@/lib/types';
import { T } from './ui';

const PEOPLE: Record<Persona, { title: string; icon: keyof typeof Ionicons.glyphMap; ask: string }> = {
  hr: { title: 'HR', icon: 'people', ask: 'The company, pay band and process, which other roles there fit you. Or an HR screening.' },
  manager: { title: 'Hiring manager', icon: 'briefcase', ask: 'The real work and stack, what to improve to get this job. Or a mock interview.' },
};

export function TalkSection({ job, unlocked }: { job: ScoredJob; unlocked: boolean }) {
  const t = useTheme();
  const cv = useStore((s) => s.cv);
  const [busy, setBusy] = useState<Persona | null>(null);
  const [error, setError] = useState<string | null>(null);

  const call = async (p: Persona) => {
    setBusy(p); setError(null);
    try { const a = await voiceAgent(job, p, cv); router.push({ pathname: '/call', params: { agentId: a.agentId, name: a.name, title: a.title, company: job.company, persona: p } }); }
    catch (e) { setError(e instanceof Error ? e.message : 'Could not start the call.'); }
    finally { setBusy(null); }
  };

  return (
    <View style={{ gap: 10 }}>
      <T size={16} weight="800">Talk to {job.company}</T>
      {!unlocked ? (
        <T size={14} color="mute">Shortlist this job to talk to its HR and hiring manager by voice.</T>
      ) : (
        <>
          {(Object.keys(PEOPLE) as Persona[]).map((p) => (
            <Pressable key={p} accessibilityRole="button" accessibilityLabel={`Voice call with ${PEOPLE[p].title}`} disabled={busy !== null} onPress={() => call(p)}
              style={({ pressed }) => ({ flexDirection: 'row', gap: 12, alignItems: 'center', backgroundColor: t.card, borderWidth: 1.5, borderColor: t.line, borderRadius: 16, padding: 14, opacity: pressed ? 0.7 : 1 })}>
              <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: t.okBg, alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name={PEOPLE[p].icon} size={24} color={t.ok} />
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <T size={16} weight="800">{PEOPLE[p].title}</T>
                <T size={13} color="mute">{PEOPLE[p].ask}</T>
              </View>
              {busy === p ? <ActivityIndicator /> : <Ionicons name="mic" size={26} color={t.ok} />}
            </Pressable>
          ))}
          {error && <T size={13} color="bad">{error}</T>}
          <T size={12} color="mute">Each job has its own HR and hiring manager, briefed on this job description and the company's hirist data. They are AI practice personas, not real employees. Uses your microphone.</T>
        </>
      )}
    </View>
  );
}
