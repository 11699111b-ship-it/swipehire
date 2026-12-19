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

const emptyPrefs: Prefs = { roles: [], pausedRoles: [], cities: [], workModes: ['Office'] };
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

export type ThemeGroup = { name: string; kind: string; members: string[] };
export type ThemeCount = { name: string; kind: string; members: string[]; n: number };

export const isShortlisted = (id: number, swipes: Record<number, { dir: string }>, applied: Record<number, number>) => !!applied[id] || swipes[id]?.dir === 'right';

export function profileStats(deck: ScoredJob[], applied: Record<number, number>, swipes: Record<number, { dir: string }>, role: string | null, themes: ThemeGroup[] = []) {
  const jobs = deck.filter((j) => isShortlisted(j.id, swipes, applied) && (!role || j.role === role));
  const themeOf = new Map<string, ThemeGroup>();
  for (const th of themes) for (const m of th.members) themeOf.set(m, th);
  const count = (pick: (j: ScoredJob) => string[]): ThemeCount[] => {
    const m = new Map<string, ThemeCount>();
    for (const j of jobs) {
      const seen = new Set<string>();
      for (const s of pick(j)) {
        const th = themeOf.get(s) ?? { name: s, kind: 'skill', members: [s] };
        if (seen.has(th.name)) continue;
        seen.add(th.name);
        const c = m.get(th.name) ?? { name: th.name, kind: th.kind, members: [], n: 0 };
        c.n++; if (!c.members.includes(s)) c.members.push(s);
        m.set(th.name, c);
      }
    }
    return [...m.values()].sort((a, b) => b.n - a.n).slice(0, 8);
  };
  const appliedCount = jobs.filter((j) => applied[j.id]).length;
  return { jobs, appliedCount, strengths: count((j) => j.matched), gaps: count((j) => j.missing) };
}
