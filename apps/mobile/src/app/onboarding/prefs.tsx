import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Chip, Chips, T } from '@/components/ui';
import { useStore } from '@/lib/store';
import { useTheme } from '@/lib/theme';
import { goBack } from '@/lib/nav';
import { RoleSuggestions } from '@/components/role-suggestions';

const MODES = [['On-site', 'Office'], ['Hybrid', 'Hybrid'], ['Remote', 'Remote']] as const;

function ListField({ label, hint, items, onChange }: { label: string; hint: string; items: string[]; onChange: (v: string[]) => void }) {
  const t = useTheme();
  const [v, setV] = useState('');
  const add = () => { const s = v.trim(); if (s && !items.includes(s)) onChange([...items, s]); setV(''); };
  return (
    <View style={{ gap: 8 }}>
      <T size={12} color="mute">{label}</T>
      <Chips>{items.map((s) => <Chip key={s} label={`${s}  ×`} on onPress={() => onChange(items.filter((k) => k !== s))} />)}</Chips>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <TextInput value={v} onChangeText={setV} onSubmitEditing={add} placeholder={hint} placeholderTextColor={t.mute} accessibilityLabel={label}
          style={{ flex: 1, borderWidth: 1.5, borderColor: t.line, borderRadius: 10, padding: 10, color: t.ink, fontSize: 15 }} />
        <Button label="Add" kind="outline" onPress={add} style={{ minHeight: 44 }} />
      </View>
    </View>
  );
}

export default function Prefs() {
  const t = useTheme();
  const prefs = useStore((s) => s.prefs);
  const setPrefs = useStore((s) => s.setPrefs);
  const editing = !!useStore((s) => s.deck.length);
  const toggle = (m: string) => setPrefs({ workModes: prefs.workModes.includes(m) ? prefs.workModes.filter((x) => x !== m) : [...prefs.workModes, m] });
  const go = () => (editing ? goBack() : router.push('/onboarding/building'));

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }}>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 18 }} keyboardShouldPersistTaps="handled">
        <T size={24} weight="800">What are you after?</T>
        <T size={13} color="mute">All optional except at least one role. These are your choices, and you can change them later.</T>
        <ListField label="ROLES YOU ARE APPLYING FOR" hint="e.g. Backend Engineer" items={prefs.roles} onChange={(roles) => setPrefs({ roles })} />
        <RoleSuggestions taken={prefs.roles} onAdd={(r) => !prefs.roles.includes(r) && setPrefs({ roles: [...prefs.roles, r] })} />
        <ListField label="LOCATIONS" hint="e.g. Bangalore" items={prefs.cities} onChange={(cities) => setPrefs({ cities })} />
        <View style={{ gap: 8 }}>
          <T size={12} color="mute">WORK MODE</T>
          <Chips>{MODES.map(([label, value]) => <Chip key={value} label={label} on={prefs.workModes.includes(value)} onPress={() => toggle(value)} />)}</Chips>
        </View>
        <Button label={editing ? 'Save' : 'Build my deck'} onPress={go} disabled={prefs.roles.length === 0} />
      </ScrollView>
    </SafeAreaView>
  );
}
