import { Pressable, View } from 'react-native';
import { T } from '@/components/ui';
import { Ionicons } from '@/components/icon';
import { suggestRoles } from '@/lib/roles';
import { useStore } from '@/lib/store';
import { useTheme } from '@/lib/theme';

export function RoleSuggestions({ taken, onAdd }: { taken: string[]; onAdd: (role: string) => void }) {
  const t = useTheme();
  const cv = useStore((s) => s.cv);
  const list = suggestRoles(cv, taken);
  if (!list.length) return null;
  return (
    <View style={{ gap: 8 }}>
      <T size={12} color="mute">SUGGESTED FROM YOUR RESUME</T>
      {list.map((s) => (
        <Pressable key={s.role} accessibilityRole="button" accessibilityLabel={`Add ${s.role}`} onPress={() => onAdd(s.role)}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: t.card, borderRadius: 12, borderWidth: 1, borderColor: t.line, padding: 12 }}>
          <View style={{ flex: 1, gap: 2 }}>
            <T size={15} weight="700">{s.role}</T>
            <T size={12} color="mute" lines={1}>Because: {s.because.join(', ')}</T>
          </View>
          <Ionicons name="add-circle" size={26} color={t.ok} />
        </Pressable>
      ))}
    </View>
  );
}
