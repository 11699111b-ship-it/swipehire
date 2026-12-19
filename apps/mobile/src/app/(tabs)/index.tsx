import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BehindCard, SwipeCard } from '@/components/swipe-card';
import { Button, Chip, Chips, T } from '@/components/ui';
import { openApply } from '@/lib/apply';
import { useStore } from '@/lib/store';
import { useTheme } from '@/lib/theme';
import type { SkipReason } from '@/lib/types';

const REASONS: SkipReason[] = ['Salary', 'Stack', 'Location', 'Company', 'Other'];

function Circle({ label, onPress, big, fill }: { label: string; onPress: () => void; big?: boolean; fill?: boolean }) {
  const t = useTheme();
  const s = big ? 64 : 44;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress}
      style={{ minWidth: s, height: s, borderRadius: s / 2, paddingHorizontal: big ? 18 : 0, borderWidth: 2, borderColor: fill ? t.ink : big ? t.ink : t.mute, backgroundColor: fill ? t.ink : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
      <T size={big ? 13 : 11} weight="700" style={{ color: fill ? t.onInk : big ? t.ink : t.mute }}>{label}</T>
    </Pressable>
  );
}

export default function Deck() {
  const t = useTheme();
  const { deck, swipes, prefs } = useStore();
  const { swipe, undo, setReason } = useStore.getState();
  const [role, setRole] = useState<string | null>(null);
  const [toast, setToast] = useState<{ id: number; dir: 'left' | 'right' } | null>(null);

  const active = prefs.roles.filter((r) => !prefs.pausedRoles.includes(r));
  const remaining = useMemo(() => deck.filter((j) => !swipes[j.id] && (!role || j.role === role)), [deck, swipes, role]);
  const left = deck.filter((j) => !swipes[j.id]).length;
  const current = remaining[0];
  const next = remaining[1];
  const toastJob = toast ? deck.find((j) => j.id === toast.id) : undefined;

  useEffect(() => { if (!toast) return; const h = setTimeout(() => setToast(null), 6000); return () => clearTimeout(h); }, [toast]);

  const doSwipe = (dir: 'left' | 'right') => { if (!current) return; swipe(current.id, dir); setToast({ id: current.id, dir }); };
  const doUndo = () => { const id = undo(); if (id !== null) setToast(null); };

  if (deck.length > 0 && left === 0) {
    const right = Object.values(swipes).filter((s) => s.dir === 'right').length;
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: t.bg, padding: 24, justifyContent: 'center', gap: 12 }}>
        <T size={26} weight="800" style={{ textAlign: 'center' }}>That's today's {deck.length}</T>
        <T color="mute" style={{ textAlign: 'center' }}>{right} interested · {Object.keys(swipes).length - right} skipped</T>
        <Button label="Open my shortlist" onPress={() => router.push('/(tabs)/shortlist')} />
        <Button label="See my profile" kind="outline" onPress={() => router.push('/(tabs)/profile')} />
        <Button label="Undo last swipe" kind="ghost" onPress={doUndo} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }}>
      <View style={{ paddingHorizontal: 16, paddingTop: 8, gap: 10, flex: 1 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <T size={22} weight="800">Today's deck</T>
          <T color="mute" size={13}>{deck.length - left + (current ? 1 : 0)} / {deck.length}</T>
        </View>
        {active.length > 1 && (
          <Chips>
            <Chip label="All roles" on={role === null} onPress={() => setRole(null)} />
            {active.map((r) => <Chip key={r} label={r} on={role === r} onPress={() => setRole(r)} />)}
          </Chips>
        )}
        <View style={{ flex: 1 }}>
          {current ? (
            <View style={{ paddingTop: 6 }}>
              {next && <BehindCard />}
              <SwipeCard key={current.id} job={current} onSwipe={doSwipe} onOpen={() => router.push(`/job/${current.id}`)} />
            </View>
          ) : (
            <View style={{ flex: 1, justifyContent: 'center', gap: 10 }}>
              <T size={20} weight="800" style={{ textAlign: 'center' }}>No {role} jobs left</T>
              <T color="mute" style={{ textAlign: 'center' }}>Try all roles, or change the roles you apply for.</T>
              <Button label="Show all roles" onPress={() => setRole(null)} />
              <Button label="Edit my roles" kind="outline" onPress={() => router.push('/roles')} />
            </View>
          )}
        </View>
        {toast && toastJob && (
          <View style={{ backgroundColor: t.ink, borderRadius: 14, padding: 12, gap: 8 }}>
            {toast.dir === 'right' ? (
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <T size={13} style={{ color: t.onInk }}>Added to shortlist</T>
                <View style={{ flexDirection: 'row', gap: 16 }}>
                  <Pressable accessibilityRole="button" onPress={doUndo} hitSlop={10}><T size={13} style={{ color: t.onInk }}>Undo</T></Pressable>
                  <Pressable accessibilityRole="button" onPress={() => { setToast(null); openApply(toastJob); }} hitSlop={10}><T size={13} weight="800" style={{ color: t.onInk }}>Apply now</T></Pressable>
                </View>
              </View>
            ) : (
              <>
                <T size={13} style={{ color: t.onInk }}>Skipped. What put you off? (optional)</T>
                <Chips>{REASONS.map((r) => <Chip key={r} label={r} on={swipes[toast.id]?.reason === r} onPress={() => { setReason(toast.id, r); setToast(null); }} />)}</Chips>
              </>
            )}
          </View>
        )}
        <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 16, paddingBottom: 10 }}>
          <Circle label="Undo" onPress={doUndo} />
          <Circle label="Skip" big onPress={() => doSwipe('left')} />
          <Circle label="Interested" big fill onPress={() => doSwipe('right')} />
        </View>
      </View>
    </SafeAreaView>
  );
}
