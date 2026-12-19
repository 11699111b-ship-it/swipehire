import Ionicons from '@expo/vector-icons/Ionicons';
import { useFonts, PlusJakartaSans_400Regular, PlusJakartaSans_500Medium, PlusJakartaSans_600SemiBold, PlusJakartaSans_700Bold, PlusJakartaSans_800ExtraBold } from '@expo-google-fonts/plus-jakarta-sans';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Button, Sheet, T } from '@/components/ui';
import { useAsk } from '@/lib/apply';
import { jobsById, useStore } from '@/lib/store';
import '@/lib/prewarm';

function DidYouApply() {
  const { asking, ask } = useAsk();
  const deck = useStore((s) => s.deck);
  const { markApplied, removeFromShortlist } = useStore.getState();
  const job = asking ? jobsById(deck).get(asking) : undefined;
  const close = () => ask(null);
  return (
    <Sheet visible={!!job} onClose={close}>
      <T size={17} weight="700">Did you apply to {job?.company}?</T>
      <T size={13} color="mute">We can't see your hirist account, so tell us.</T>
      <Button label="Yes, I applied" onPress={() => { if (job) markApplied(job.id); close(); }} />
      <Button label="Not yet, keep on shortlist" kind="outline" onPress={close} />
      <Button label="No, remove it" kind="ghost" onPress={() => { if (job) removeFromShortlist(job.id); close(); }} />
    </Sheet>
  );
}

export default function Root() {
  const [fontsReady] = useFonts({ ...Ionicons.font, PlusJakartaSans_400Regular, PlusJakartaSans_500Medium, PlusJakartaSans_600SemiBold, PlusJakartaSans_700Bold, PlusJakartaSans_800ExtraBold });
  const dark = useColorScheme() === 'dark';
  if (!fontsReady) return null;
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider value={dark ? DarkTheme : DefaultTheme}>
        <StatusBar style="auto" />
        <View style={{ flex: 1 }}>
          <Stack screenOptions={{ headerBackButtonDisplayMode: 'minimal', headerTitleStyle: { fontFamily: 'PlusJakartaSans_700Bold' }, headerTransparent: false, headerShadowVisible: false, headerStyle: { backgroundColor: dark ? '#0f0f11' : '#f6f6f8' }, contentStyle: { backgroundColor: dark ? '#0f0f11' : '#f6f6f8' } }}>
            <Stack.Screen name="index" options={{ headerShown: false }} />
            <Stack.Screen name="onboarding" options={{ headerShown: false }} />
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="job/[id]" options={{ title: '' }} />
            <Stack.Screen name="roles" options={{ title: 'Applying for' }} />
            <Stack.Screen name="settings" options={{ title: 'Settings' }} />
            <Stack.Screen name="gap/[skill]" options={{ title: '' }} />
          </Stack>
          <DidYouApply />
        </View>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
