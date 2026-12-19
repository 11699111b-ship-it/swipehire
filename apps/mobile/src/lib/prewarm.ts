import { voiceAgent } from './api';
import { useStore } from './store';

// Creating a voice agent takes a few seconds; do it when a job is shortlisted so the call opens at once.
const done = new Set<number>();
useStore.subscribe((s) => {
  if (!s.cv) return;
  for (const [id, sw] of Object.entries(s.swipes)) {
    const n = Number(id);
    if (sw.dir !== 'right' || done.has(n)) continue;
    const job = s.deck.find((j) => j.id === n);
    if (!job) continue;
    done.add(n);
    voiceAgent(job, 'hr', s.cv).catch(() => done.delete(n));
    voiceAgent(job, 'manager', s.cv).catch(() => {});
  }
});
