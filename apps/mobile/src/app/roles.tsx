import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, TextInput, View } from 'react-native';
import { Button, Chip, Sheet, T } from '@/components/ui';
import { fetchDeck } from '@/lib/api';
import { useStore } from '@/lib/store';
import { useTheme } from '@/lib/theme';
import { goBack } from '@/lib/nav';
import { RoleSuggestions } from '@/components/role-suggestions';

export default function Roles() {
  const t = useTheme();
  const { prefs, cv } = useStore();
  const { setPrefs, setDeck } = useStore.getState();
  const [draft, setDraft] = useState(prefs);
  const [v, setV] = useState('');
  const [ask, setAsk] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const add = () => { const s = v.trim(); if (s && !draft.roles.includes(s)) setDraft({ ...draft, roles: [...draft.roles, s] }); setV(''); };
  const toggle = (r: string) => setDraft({ ...draft, pausedRoles: draft.pausedRoles.includes(r) ? draft.pausedRoles.filter((x) => x !== r) : [...draft.pausedRoles, r] });
  const main = (r: string) => setDraft({ ...draft, roles: [r, ...draft.roles.filter((x) => x !== r)] });
  const remove = (r: string) => setDraft({ ...draft, roles: draft.roles.filter((x) => x !== r), pausedRoles: draft.pausedRoles.filter((x) => x !== r) });
  const changed = JSON.stringify(draft.roles) !== JSON.stringify(prefs.roles) || JSON.stringify(draft.pausedRoles) !== JSON.stringify(prefs.pausedRoles);
  const valid = draft.roles.some((r) => !draft.pausedRoles.includes(r));

  const save = (rebuild: boolean) => async () => {
    setPrefs(draft);
    if (!rebuild || !cv) return goBack();
    setBusy(true); setError(null);
    try { const res = await fetchDeck(cv, draft); if (res.jobs.length) setDeck(res.jobs); goBack(); }
    catch (e) { setError(e instanceof Error ? e.message : 'Something went wrong.'); setBusy(false); }
  };

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 10 }} keyboardShouldPersistTaps="handled">
        <T size={13} color="mute">Add every kind of role you are applying for. Turn one off to pause it.</T>
        {draft.roles.map((r, i) => (
          <View key={r} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: t.card, borderRadius: 12, borderWidth: 1, borderColor: t.line, padding: 10 }}>
            <View style={{ flex: 1 }}><T size={14} weight="700" lines={2}>{r}</T>{draft.pausedRoles.includes(r) && <T size={11} color="mute">Paused</T>}</View>
            {i === 0 ? <Chip label="Main" on /> : <Chip label="Make main" onPress={() => main(r)} />}
            <Chip label={draft.pausedRoles.includes(r) ? 'Resume' : 'Pause'} onPress={() => toggle(r)} />
            <Pressable accessibilityRole="button" accessibilityLabel={`Remove ${r}`} onPress={() => remove(r)} hitSlop={10}><T color="bad" weight="700">✕</T></Pressable>
          </View>
        ))}
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <TextInput value={v} onChangeText={setV} onSubmitEditing={add} placeholder="Add a role, e.g. Platform Engineer" placeholderTextColor={t.mute} accessibilityLabel="Add a role"
            style={{ flex: 1, borderWidth: 1.5, borderColor: t.line, borderRadius: 10, padding: 10, color: t.ink, fontSize: 15 }} />
          <Button label="Add" kind="outline" onPress={add} style={{ minHeight: 44 }} />
        </View>
        <RoleSuggestions taken={draft.roles} onAdd={(r) => !draft.roles.includes(r) && setDraft({ ...draft, roles: [...draft.roles, r] })} />
        {error && <T color="bad" size={13}>{error}</T>}
      </ScrollView>
      <View style={{ padding: 16 }}><Button label={busy ? 'Updating deck...' : 'Save'} disabled={!valid || busy} onPress={() => (changed ? setAsk(true) : goBack())} /></View>
      <Sheet visible={ask} onClose={() => setAsk(false)}>
        <T size={17} weight="700">Update your deck for these roles?</T>
        <T size={13} color="mute">We will find and score jobs for your roles. Your swipes, shortlist and applied jobs stay.</T>
        <Button label="Update deck" onPress={() => { setAsk(false); save(true)(); }} />
        <Button label="Save, update later" kind="outline" onPress={() => { setAsk(false); save(false)(); }} />
      </Sheet>
    </View>
  );
}
