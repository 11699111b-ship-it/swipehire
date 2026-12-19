import { useRef } from 'react';
import { Dimensions, Platform, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { interpolate, useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { useTheme } from '@/lib/theme';
import type { ScoredJob } from '@/lib/types';
import { JobCard } from './job-card';
import { T } from './ui';

const W = Dimensions.get('window').width;
const THRESHOLD = 110;

export function SwipeCard({ job, onSwipe, onOpen }: { job: ScoredJob; onSwipe: (dir: 'left' | 'right') => void; onOpen: () => void }) {
  const t = useTheme();
  const x = useSharedValue(0);
  const y = useSharedValue(0);

  const lastDrag = useRef(0);
  const markDrag = () => { lastDrag.current = Date.now(); };
  const open = () => { if (Date.now() - lastDrag.current > 500) onOpen(); };

  const pan = Gesture.Pan()
    .activeOffsetX([-12, 12])
    .onStart(() => { scheduleOnRN(markDrag); })
    .onUpdate((e) => { x.value = e.translationX; y.value = e.translationY * 0.3; })
    .onEnd((e) => {
      const go = Math.abs(e.translationX) > THRESHOLD || Math.abs(e.velocityX) > 900;
      if (go) {
        const dir = (e.translationX !== 0 ? e.translationX : e.velocityX) > 0 ? 'right' : 'left';
        x.value = withTiming(dir === 'right' ? W * 1.3 : -W * 1.3, { duration: 180 }, () => scheduleOnRN(onSwipe, dir));
      } else { x.value = withSpring(0); y.value = withSpring(0); }
    });

  const tap = Gesture.Tap().maxDistance(10).onEnd((_e, success) => { if (success) scheduleOnRN(open); });
  const gesture = Gesture.Exclusive(pan, tap);

  const style = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }, { translateY: y.value }, { rotate: `${interpolate(x.value, [-W, 0, W], [-12, 0, 12])}deg` }] }));
  const right = useAnimatedStyle(() => ({ opacity: interpolate(x.value, [0, THRESHOLD], [0, 1], 'clamp') }));
  const left = useAnimatedStyle(() => ({ opacity: interpolate(x.value, [-THRESHOLD, 0], [1, 0], 'clamp') }));

  const stamp = (text: string, color: string, side: 'left' | 'right', anim: object) => (
    <Animated.View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[{ position: 'absolute', top: 24, [side]: 16, zIndex: 3, borderWidth: 3, borderColor: color, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4, transform: [{ rotate: side === 'right' ? '10deg' : '-10deg' }], backgroundColor: t.card }, anim]}>
      <T size={16} weight="800" style={{ color }}>{text}</T>
    </Animated.View>
  );

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View style={style}>
        {stamp('INTERESTED', t.ok, 'right', right)}
        {stamp('SKIP', t.bad, 'left', left)}
        <View accessible role="button" aria-label={`${job.title} at ${job.company}. Open details`} onAccessibilityTap={Platform.OS === 'web' ? undefined : open}><JobCard job={job} /></View>
      </Animated.View>
    </GestureDetector>
  );
}

export function BehindCard() {
  const t = useTheme();
  return <View pointerEvents="none" style={{ position: 'absolute', left: 14, right: 14, top: 16, height: 300, borderRadius: 22, borderWidth: 1.5, borderColor: t.line, backgroundColor: t.card, opacity: 0.7 }} />;
}
