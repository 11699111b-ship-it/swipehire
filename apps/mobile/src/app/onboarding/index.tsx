import * as DocumentPicker from 'expo-document-picker';
import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Platform, ScrollView, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Banner, Button, T } from '@/components/ui';
import { demoResume, parseResumeFile, parseResumeText, sampleCandidate, type ParsedResume } from '@/lib/api';
import { useStore } from '@/lib/store';
import { useTheme } from '@/lib/theme';

const MIN_CHARS = 200;

export default function Start() {
  const t = useTheme();
  const { setCv, setPrefs } = useStore.getState();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [paste, setPaste] = useState(false);
  const [text, setText] = useState('');

  const run = async (job: () => Promise<void>) => {
    setBusy(true); setError(null);
    try { await job(); } catch (e) { setError(e instanceof Error ? e.message : 'Something went wrong.'); } finally { setBusy(false); }
  };
  const accept = (r: ParsedResume, fileName: string) => {
    setCv({ skills: r.skills, years: r.years, headline: r.headline, fileName });
    if (r.headline && useStore.getState().prefs.roles.length === 0) setPrefs({ roles: [r.headline] });
    router.push('/onboarding/check');
  };

  const pick = () => run(async () => {
    const res = await DocumentPicker.getDocumentAsync({ type: ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'], copyToCacheDirectory: true });
    if (res.canceled) return;
    const f = res.assets[0];
    accept(await parseResumeFile({ uri: f.uri, name: f.name, mimeType: f.mimeType, webFile: Platform.OS === 'web' ? f.file : undefined }), f.name);
  });
  const loadSample = (load: typeof sampleCandidate, label: string) => run(async () => {
    const s = await load();
    setCv({ ...s.cv, fileName: `${label}: ${s.name}` });
    setPrefs({ roles: s.prefs.roles, cities: s.prefs.cities, workModes: s.prefs.workModes, pausedRoles: [] });
    router.push('/onboarding/check');
  });
  const demo = () => loadSample(demoResume, 'Demo resume');
  const sample = () => loadSample(sampleCandidate, 'Sample candidate');

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }}>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }} keyboardShouldPersistTaps="handled">
        <View style={{ marginTop: 28, gap: 8 }}>
          <T size={30} weight="800">Find jobs that actually fit you</T>
          <T size={15} color="mute">Upload your resume. Get a deck of real jobs, scored for you.</T>
        </View>
        {error && <Banner tone="bad">{error}</Banner>}
        {busy ? (
          <View style={{ alignItems: 'center', padding: 40, gap: 12 }}><ActivityIndicator /><T color="mute">Reading your resume...</T></View>
        ) : (
          <>
            <Button label="Use the demo resume" onPress={demo} />
            <T size={12} color="mute" style={{ textAlign: 'center', marginTop: -8 }}>Aarav Mehta, Senior Backend Engineer, 5 years. A made-up resume so you can see the app in seconds.</T>
            <Button label="Upload your resume (PDF or Word)" kind="outline" onPress={pick} />
            {paste ? (
              <View style={{ gap: 10 }}>
                <TextInput multiline value={text} onChangeText={setText} placeholder="Paste your resume text here" placeholderTextColor={t.mute}
                  style={{ minHeight: 160, borderWidth: 1.5, borderColor: t.line, borderRadius: 12, padding: 12, color: t.ink, textAlignVertical: 'top' }} />
                <T size={12} color="mute">{text.trim().length < MIN_CHARS ? `Paste at least ${MIN_CHARS} characters so we can read your skills (${text.trim().length} so far).` : 'Ready.'}</T>
                <Button label="Use this text" disabled={text.trim().length < MIN_CHARS} onPress={() => run(async () => accept(await parseResumeText(text), 'Pasted text'))} />
              </View>
            ) : <Button label="Paste resume text instead" kind="ghost" onPress={() => setPaste(true)} />}
            <Button label="Try with a sample candidate" kind="ghost" onPress={sample} />
          </>
        )}
        <T size={12} color="mute" style={{ textAlign: 'center' }}>Your resume is sent securely to read your skills and score jobs. It is not stored on our server.</T>
      </ScrollView>
    </SafeAreaView>
  );
}
