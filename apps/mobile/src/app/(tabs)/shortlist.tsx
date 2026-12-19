import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Banner, Button, Chip, Ring, Sheet, T } from '@/components/ui';
import { openApply, useAsk } from '@/lib/apply';
import { useStore } from '@/lib/store';
import { useTheme } from '@/lib/theme';
import type { ScoredJob } from '@/lib/types';

export default function Shortlist() {
  const t = useTheme();
  const { deck, swipes, applied, pending } = useStore();
  const { unmarkApplied, removeFromShortlist } = useStore.getState();
  const [tab, setTab] = useState<'interested' | 'applied'>('interested');
  const [menu, setMenu] = useState<ScoredJob | null>(null);

  const liked = deck.filter((j) => swipes[j.id]?.dir === 'right').sort((a, b) => b.score - a.score);
  const rows = liked.filter((j) => (tab === 'applied' ? applied[j.id] : !applied[j.id]));
  const pendingJob = pending ? deck.find((j) => j.id === pending) : undefined;
  const seg = (k: 'interested' | 'applied', label: string) => (
    <Pressable accessibilityRole="button" onPress={() => setTab(k)} style={{ flex: 1, padding: 10, alignItems: 'center', backgroundColor: tab === k ? t.ink : 'transparent' }}>
      <T size={13} weight="700" style={{ color: tab === k ? t.onInk : t.ink }}>{label}</T>
    </Pressable>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 10 }}>
        <T size={22} weight="800">Shortlist</T>
        <View style={{ flexDirection: 'row', borderWidth: 1.5, borderColor: t.ink, borderRadius: 10, overflow: 'hidden' }}>
          {seg('interested', `Interested ${liked.filter((j) => !applied[j.id]).length}`)}{seg('applied', `Applied ${liked.filter((j) => applied[j.id]).length}`)}
        </View>
        {pendingJob && !applied[pendingJob.id] && (
          <Banner>
            <T size={13}>You opened {pendingJob.title}. <T size={13} weight="800">Did you apply?</T></T>
            <View style={{ flexDirection: 'row', gap: 16, marginTop: 6 }}>
              <Pressable accessibilityRole="button" onPress={() => useAsk.getState().ask(pendingJob.id)}><T size={13} weight="700">Answer</T></Pressable>
            </View>
          </Banner>
        )}
        {rows.length === 0 && (
          <View style={{ padding: 30, gap: 10, alignItems: 'center' }}>
            <T size={18} weight="800">{tab === 'applied' ? 'Nothing applied yet' : 'Nothing here yet'}</T>
            <T color="mute" style={{ textAlign: 'center' }}>{tab === 'applied' ? 'Apply to a job and confirm it here.' : 'Swipe right on a job you like and it lands here.'}</T>
            <Button label="Go to my deck" onPress={() => router.push('/(tabs)')} style={{ alignSelf: 'stretch' }} />
          </View>
        )}
        {rows.map((j) => (
          <View key={j.id} style={{ flexDirection: 'row', gap: 10, alignItems: 'center', backgroundColor: t.card, borderRadius: 14, borderWidth: 1, borderColor: t.line, padding: 12 }}>
            <Pressable accessibilityRole="button" accessibilityLabel={`${j.title} at ${j.company}`} onPress={() => router.push(`/job/${j.id}`)} onLongPress={() => setMenu(j)} style={{ flex: 1, flexDirection: 'row', gap: 10, alignItems: 'center' }}>
              <Ring job={j} size={42} />
              <View style={{ flex: 1 }}>
                <T size={14} weight="700" lines={2}>{j.title}</T>
                <T size={12} color="mute" lines={1}>{j.company}{applied[j.id] ? ` · Applied ${new Date(applied[j.id]).toLocaleDateString()}` : ''}</T>
              </View>
            </Pressable>
            {applied[j.id] ? <Chip label="Applied" tone="ok" onPress={() => setMenu(j)} /> : pending === j.id ? <Chip label="Pending" tone="warn" /> : <Chip label="Apply" onPress={() => openApply(j)} />}
          </View>
        ))}
      </ScrollView>
      <Sheet visible={!!menu} onClose={() => setMenu(null)}>
        <T size={16} weight="700" lines={2}>{menu?.title}</T>
        {menu && applied[menu.id] && <Button label="Mark as not applied" onPress={() => { unmarkApplied(menu.id); setMenu(null); }} />}
        <Button label="Remove from shortlist" kind="outline" onPress={() => { if (menu) removeFromShortlist(menu.id); setMenu(null); }} />
        <Button label="Cancel" kind="ghost" onPress={() => setMenu(null)} />
      </Sheet>
    </SafeAreaView>
  );
}
