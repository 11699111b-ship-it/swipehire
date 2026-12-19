import * as WebBrowser from 'expo-web-browser';
import { create } from 'zustand';
import { useStore } from './store';
import type { ScoredJob } from './types';

export const useAsk = create<{ asking: number | null; ask: (id: number | null) => void }>((set) => ({ asking: null, ask: (asking) => set({ asking }) }));

export async function openApply(job: ScoredJob): Promise<void> {
  const s = useStore.getState();
  if (!s.swipes[job.id]) s.swipe(job.id, 'right');
  s.setPending(job.id);
  if (job.url) await WebBrowser.openBrowserAsync(job.url);
  useAsk.getState().ask(job.id);
}
