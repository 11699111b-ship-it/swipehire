export type ScoredJob = {
  id: number; title: string; company: string; cities: string[]; workMode: string | null;
  minExp: number | null; maxExp: number | null; minSalary: number | null; maxSalary: number | null;
  postedAt?: string; status: string; applicationsCount: number; role: string;
  score: number; band: 'strong' | 'partly' | 'stretch'; reason: string;
  matched: string[]; missing: string[]; niceMatched: string[]; niceMissing: string[];
  honesty: { salaryStated: boolean; stackSpecific: boolean; notes: string[] };
  description: string; url: string | null;
};
export type Cv = { skills: string[]; years?: number; headline?: string; fileName?: string };
export type Prefs = { roles: string[]; pausedRoles: string[]; cities: string[]; workModes: string[] };
export type SkipReason = 'Salary' | 'Stack' | 'Location' | 'Company' | 'Other';
export type Swipe = { dir: 'left' | 'right'; reason?: SkipReason; at: number };
