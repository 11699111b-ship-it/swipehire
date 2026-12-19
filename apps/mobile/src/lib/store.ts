import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { Cv, Prefs, ScoredJob, SkipReason, Swipe } from './types';

type State = {
  cv: Cv | null;
  prefs: Prefs;
  deck: ScoredJob[];
  swipes: Record<number, Swipe>;
  applied: Record<number, number>;
  pending: number | null;
  lastSwiped: number[];
  setCv: (cv: Cv) => void;
  setPrefs: (p: Partial<Prefs>) => void;
  setDeck: (jobs: ScoredJob[]) => void;
  swipe: (id: number, dir: 'left' | 'right') => void;
  setReason: (id: number, reason: SkipReason) => void;
  undo: () => number | null;
  setPending: (id: number | null) => void;
  markApplied: (id: number) => void;
  unmarkApplied: (id: number) => void;
  removeFromShortlist: (id: number) => void;
  reset: () => void;
};

const emptyPrefs: Prefs = { roles: [], pausedRoles: [], cities: [], workModes: [] };
const initial = { cv: null, prefs: emptyPrefs, deck: [], swipes: {}, applied: {}, pending: null, lastSwiped: [] };

export const useStore = create<State>()(
  persist(
    (set, get) => ({
      ...initial,
      setCv: (cv) => set({ cv }),
      setPrefs: (p) => set({ prefs: { ...get().prefs, ...p } }),
      setDeck: (deck) => set({ deck }),
      swipe: (id, dir) => set((s) => ({ swipes: { ...s.swipes, [id]: { dir, at: Date.now() } }, lastSwiped: [...s.lastSwiped, id] })),
      setReason: (id, reason) => set((s) => (s.swipes[id] ? { swipes: { ...s.swipes, [id]: { ...s.swipes[id], reason } } } : s)),
      undo: () => {
        const ids = get().lastSwiped;
        const id = ids[ids.length - 1];
        if (id === undefined) return null;
        const { [id]: _removed, ...rest } = get().swipes;
        set({ swipes: rest, lastSwiped: ids.slice(0, -1) });
        return id;
      },
      setPending: (pending) => set({ pending }),
      markApplied: (id) => set((s) => ({ applied: { ...s.applied, [id]: Date.now() }, pending: s.pending === id ? null : s.pending, swipes: s.swipes[id] ? s.swipes : { ...s.swipes, [id]: { dir: 'right', at: Date.now() } } })),
      unmarkApplied: (id) => set((s) => { const { [id]: _r, ...rest } = s.applied; return { applied: rest }; }),
      removeFromShortlist: (id) => set((s) => { const { [id]: _a, ...applied } = s.applied; return { applied, swipes: { ...s.swipes, [id]: { dir: 'left', at: Date.now() } }, pending: s.pending === id ? null : s.pending }; }),
      reset: () => set({ ...initial }),
    }),
    { name: 'swipehire-v2', storage: createJSONStorage(() => AsyncStorage) },
  ),
);

export function useHydrated(): boolean {
  const [done, setDone] = useState(useStore.persist.hasHydrated());
  useEffect(() => useStore.persist.onFinishHydration(() => setDone(true)), []);
  return done;
}

export const jobsById = (deck: ScoredJob[]) => new Map(deck.map((j) => [j.id, j]));

export function profileStats(deck: ScoredJob[], applied: Record<number, number>, role: string | null) {
  const jobs = deck.filter((j) => applied[j.id] && (!role || j.role === role));
  const count = (pick: (j: ScoredJob) => string[]) => {
    const m = new Map<string, number>();
    for (const j of jobs) for (const s of new Set(pick(j))) m.set(s, (m.get(s) ?? 0) + 1);
    return [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);
  };
  return { jobs, strengths: count((j) => j.matched), gaps: count((j) => j.missing) };
}
