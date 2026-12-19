import { Stack, useLocalSearchParams } from 'expo-router';
import { createElement, useEffect, useMemo } from 'react';
import { Platform, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { callHtml, type CallInfo } from '@/lib/call-html';
import { goBack } from '@/lib/nav';
import { useTheme } from '@/lib/theme';

export default function Call() {
  const t = useTheme();
  const p = useLocalSearchParams<{ agentId: string; name: string; title: string; company: string; persona: 'hr' | 'manager' }>();
  const info: CallInfo = { agentId: p.agentId, name: p.name ?? 'Interviewer', title: p.title ?? '', company: p.company ?? '', persona: p.persona === 'hr' ? 'hr' : 'manager' };
  const html = useMemo(() => callHtml(info, t), [info.agentId, t]); // eslint-disable-line react-hooks/exhaustive-deps

  const onMessage = (raw: string) => {
    try { if (JSON.parse(raw).type === 'close') goBack(); } catch {}
  };

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const h = (e: MessageEvent) => typeof e.data === 'string' && onMessage(e.data);
    window.addEventListener('message', h);
    return () => window.removeEventListener('message', h);
  }, []);

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <Stack.Screen options={{ headerShown: false, title: info.persona === 'hr' ? 'HR call' : 'Hiring manager call' }} />
      {Platform.OS === 'web'
        ? createElement('iframe', { srcDoc: html, allow: 'microphone; autoplay', style: { border: 0, width: '100%', height: '100%' } })
        : <WebView originWhitelist={['*']} source={{ html, baseUrl: 'https://swipehire.app/' }} onMessage={(e) => onMessage(e.nativeEvent.data)}
            mediaCapturePermissionGrantType="grant" allowsInlineMediaPlayback mediaPlaybackRequiresUserAction={false} javaScriptEnabled style={{ flex: 1, backgroundColor: t.bg }} />}
    </View>
  );
}
