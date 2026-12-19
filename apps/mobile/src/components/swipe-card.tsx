import { useEffect, useRef } from 'react';
import { Dimensions, Platform, StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { interpolate, useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { useTheme } from '@/lib/theme';
import type { ScoredJob } from '@/lib/types';
import { JobCard } from './job-card';
import { T } from './ui';

const W = Dimensions.get('window').width;
const THRESHOLD = 110;
const FLY_MS = 260;

export type SwipeCommand = { dir: 'left' | 'right'; n: number } | null;

export function SwipeCard({ job, command, onSwipe, onOpen }: { job: ScoredJob; command: SwipeCommand; onSwipe: (dir: 'left' | 'right') => void; onOpen: () => void }) {
  const t = useTheme();
  const x = useSharedValue(0);
  const y = useSharedValue(0);

  const lastDrag = useRef(0);
  const markDrag = () => { lastDrag.current = Date.now(); };
  const open = () => { if (Date.now() - lastDrag.current > 500) onOpen(); };

  const seen = useRef(command?.n);
  useEffect(() => {
    if (!command || command.n === seen.current) return;
    seen.current = command.n;
    const dir = command.dir;
    x.value = withTiming(dir === 'right' ? W * 1.4 : -W * 1.4, { duration: FLY_MS + 120 }, () => scheduleOnRN(onSwipe, dir));
    y.value = withTiming(-30, { duration: FLY_MS + 120 });
  }, [command, onSwipe, x, y]);

  const pan = Gesture.Pan()
    .activeOffsetX([-12, 12])
    .onStart(() => { scheduleOnRN(markDrag); })
    .onUpdate((e) => { x.value = e.translationX; y.value = e.translationY * 0.3; })
    .onEnd((e) => {
      const go = Math.abs(e.translationX) > THRESHOLD || Math.abs(e.velocityX) > 900;
      if (go) {
        const dir = (e.translationX !== 0 ? e.translationX : e.velocityX) > 0 ? 'right' : 'left';
        x.value = withTiming(dir === 'right' ? W * 1.4 : -W * 1.4, { duration: FLY_MS }, () => scheduleOnRN(onSwipe, dir));
      } else { x.value = withSpring(0); y.value = withSpring(0); }
    });

  const tap = Gesture.Tap().maxDistance(10).onEnd((_e, success) => { if (success) scheduleOnRN(open); });
  const gesture = Gesture.Exclusive(pan, tap);

  const style = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }, { translateY: y.value }, { rotate: `${interpolate(x.value, [-W, 0, W], [-14, 0, 14])}deg` }] }));
  const rightTint = useAnimatedStyle(() => ({ opacity: interpolate(x.value, [0, THRESHOLD], [0, 0.22], 'clamp') }));
  const leftTint = useAnimatedStyle(() => ({ opacity: interpolate(x.value, [-THRESHOLD, 0], [0.22, 0], 'clamp') }));
  const rightStamp = useAnimatedStyle(() => ({ opacity: interpolate(x.value, [20, THRESHOLD * 0.8], [0, 1], 'clamp'), transform: [{ rotate: '-14deg' }, { scale: interpolate(x.value, [20, THRESHOLD], [0.7, 1], 'clamp') }] }));
  const leftStamp = useAnimatedStyle(() => ({ opacity: interpolate(x.value, [-THRESHOLD * 0.8, -20], [1, 0], 'clamp'), transform: [{ rotate: '14deg' }, { scale: interpolate(x.value, [-THRESHOLD, -20], [1, 0.7], 'clamp') }] }));

  const hidden = { pointerEvents: 'none' as const, accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' as const };
  const stamp = (text: string, color: string, side: 'left' | 'right', anim: object) => (
    <Animated.View {...hidden} style={[{ position: 'absolute', top: 30, [side === 'right' ? 'left' : 'right']: 18, zIndex: 4, borderWidth: 5, borderColor: color, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 6, backgroundColor: t.card }, anim]}>
      <T size={24} weight="900" style={{ color, letterSpacing: 2 }}>{text}</T>
    </Animated.View>
  );

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View style={[{ flex: 1 }, style]}>
        <View accessible role="button" aria-label={`${job.title} at ${job.company}. Open details`} onAccessibilityTap={Platform.OS === 'web' ? undefined : open} style={{ flex: 1 }}>
          <JobCard job={job} />
        </View>
        <Animated.View {...hidden} style={[StyleSheet.absoluteFill, { borderRadius: 24, backgroundColor: t.ok, zIndex: 3 }, rightTint]} />
        <Animated.View {...hidden} style={[StyleSheet.absoluteFill, { borderRadius: 24, backgroundColor: t.bad, zIndex: 3 }, leftTint]} />
        {stamp('INTERESTED', t.ok, 'right', rightStamp)}
        {stamp('SKIP', t.bad, 'left', leftStamp)}
      </Animated.View>
    </GestureDetector>
  );
}

export function BehindCard() {
  const t = useTheme();
  return <View pointerEvents="none" style={{ position: 'absolute', left: 10, right: 10, top: 14, bottom: -8, borderRadius: 24, borderWidth: 1.5, borderColor: t.line, backgroundColor: t.card, opacity: 0.6 }} />;
}
