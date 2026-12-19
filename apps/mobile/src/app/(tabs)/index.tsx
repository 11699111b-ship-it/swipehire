import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { Logo } from '@/components/logo';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BehindCard, SwipeCard, type SwipeCommand } from '@/components/swipe-card';
import { Button, Chip, T } from '@/components/ui';
import { openApply } from '@/lib/apply';
import { useStore } from '@/lib/store';
import { useTheme } from '@/lib/theme';
import type { SkipReason } from '@/lib/types';

const REASONS: SkipReason[] = ['Salary', 'Stack', 'Location', 'Company', 'Other'];

function Circle({ label, icon, onPress, size, color, fill }: { label: string; icon: keyof typeof Ionicons.glyphMap; onPress: () => void; size: number; color: string; fill?: boolean }) {
  const t = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} hitSlop={6}
      style={({ pressed }) => ({ width: size, height: size, borderRadius: size / 2, borderWidth: 2.5, borderColor: color, backgroundColor: fill ? color : t.card, alignItems: 'center', justifyContent: 'center', transform: [{ scale: pressed ? 0.88 : 1 }], shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 8, shadowOffset: { width: 0, height: 3 } })}>
      <Ionicons name={icon} size={size * 0.46} color={fill ? '#fff' : color} />
    </Pressable>
  );
}

export default function Deck() {
  const t = useTheme();
  const { deck, swipes, prefs } = useStore();
  const { swipe, undo, setReason } = useStore.getState();
  const [role, setRole] = useState<string | null>(null);
  const [toast, setToast] = useState<{ id: number; dir: 'left' | 'right' } | null>(null);
  const [command, setCommand] = useState<SwipeCommand>(null);

  const active = prefs.roles.filter((r) => !prefs.pausedRoles.includes(r));
  const remaining = useMemo(() => deck.filter((j) => !swipes[j.id] && (!role || j.role === role)), [deck, swipes, role]);
  const left = deck.filter((j) => !swipes[j.id]).length;
  const current = remaining[0];
  const next = remaining[1];
  const toastJob = toast ? deck.find((j) => j.id === toast.id) : undefined;

  useEffect(() => { if (!toast) return; const h = setTimeout(() => setToast(null), 6000); return () => clearTimeout(h); }, [toast]);

  const doSwipe = useCallback((dir: 'left' | 'right') => { if (!current) return; swipe(current.id, dir); setToast({ id: current.id, dir }); }, [current, swipe]);
  const press = (dir: 'left' | 'right') => { if (current) setCommand({ dir, n: Date.now() }); };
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
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Logo size={30} />
          <T color="mute" size={14} weight="600">{deck.length - left + (current ? 1 : 0)} / {deck.length}</T>
        </View>
        {active.length > 1 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }} contentContainerStyle={{ gap: 6 }}>
            <Chip label="All roles" on={role === null} onPress={() => setRole(null)} />
            {active.map((r) => <Chip key={r} label={r} on={role === r} onPress={() => setRole(r)} />)}
          </ScrollView>
        )}
        <View style={{ flex: 1 }}>
          {current ? (
            <View style={{ flex: 1, paddingTop: 4, paddingBottom: 8 }}>
              {next && <BehindCard />}
              <SwipeCard key={current.id} job={current} command={command} onSwipe={doSwipe} onOpen={() => router.push(`/job/${current.id}`)} />
            </View>
          ) : (
            <View style={{ flex: 1, justifyContent: 'center', gap: 10 }}>
              <T size={20} weight="800" style={{ textAlign: 'center' }}>No {role} jobs left</T>
              <T color="mute" style={{ textAlign: 'center' }}>Try all roles, or change the roles you apply for.</T>
              <Button label="Show all roles" onPress={() => setRole(null)} />
              <Button label="Edit my roles" kind="outline" onPress={() => router.push('/roles')} />
            </View>
          )}
          {toast && toastJob && (
            <View style={{ position: 'absolute', left: 6, right: 6, bottom: 14, zIndex: 10, shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, backgroundColor: toast.dir === 'right' ? t.okBg : t.card, borderColor: toast.dir === 'right' ? t.ok : t.line, borderWidth: 1.5, borderRadius: 16, padding: 12, gap: 10 }}>
              {toast.dir === 'right' ? (
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 }}>
                    <Ionicons name="heart" size={20} color={t.ok} />
                    <T size={15} weight="700" lines={1} style={{ flex: 1 }}>Shortlisted</T>
                  </View>
                  <Pressable accessibilityRole="button" onPress={doUndo} hitSlop={10} style={{ paddingHorizontal: 6, paddingVertical: 8 }}><T size={15} color="mute" weight="600">Undo</T></Pressable>
                  <Pressable accessibilityRole="button" onPress={() => { setToast(null); openApply(toastJob); }} style={{ backgroundColor: t.ok, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 }}><T size={15} weight="800" style={{ color: '#fff' }}>Apply now</T></Pressable>
                </View>
              ) : (
                <>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <Ionicons name="close-circle" size={20} color={t.bad} />
                    <T size={15} weight="700" style={{ flex: 1 }}>Skipped. What put you off?</T>
                    <Pressable accessibilityRole="button" onPress={doUndo} hitSlop={10}><T size={15} color="mute" weight="600">Undo</T></Pressable>
                  </View>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>{REASONS.map((r) => <Chip key={r} label={r} on={swipes[toast.id]?.reason === r} onPress={() => { setReason(toast.id, r); setToast(null); }} />)}</ScrollView>
                </>
              )}
            </View>
          )}
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 28, paddingBottom: 10, paddingTop: 2 }}>
          <Circle label="Undo" icon="arrow-undo" size={48} color={t.mute} onPress={doUndo} />
          <Circle label="Skip" icon="close" size={70} color={t.bad} onPress={() => press('left')} />
          <Circle label="Interested" icon="heart" size={70} color={t.ok} fill onPress={() => press('right')} />
        </View>
      </View>
    </SafeAreaView>
  );
}
