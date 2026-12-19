import type { Cv } from './types';

// Role families and the resume skills that point to them. Code picks; no model involved.
const FAMILIES: { role: string; skills: string[] }[] = [
  { role: 'Backend Engineer', skills: ['java', 'spring boot', 'spring', 'node.js', 'go', 'golang', 'django', 'flask', 'fastapi', 'microservices', 'microservices architecture', 'kafka', 'postgresql', 'mysql', 'redis', 'rest api', 'restful apis'] },
  { role: 'Java Developer', skills: ['java', 'spring boot', 'spring', 'hibernate', 'j2ee', 'jpa'] },
  { role: 'Platform Engineer', skills: ['kubernetes', 'docker', 'terraform', 'aws', 'ci/cd', 'helm'] },
  { role: 'DevOps Engineer', skills: ['jenkins', 'ci/cd', 'docker', 'kubernetes', 'terraform', 'ansible', 'aws', 'git'] },
  { role: 'Cloud Engineer', skills: ['aws', 'azure', 'gcp', 'terraform', 'kubernetes'] },
  { role: 'Site Reliability Engineer', skills: ['kubernetes', 'prometheus', 'grafana', 'linux', 'aws', 'docker'] },
  { role: 'Data Engineer', skills: ['kafka', 'spark', 'airflow', 'sql', 'python', 'hadoop', 'snowflake', 'etl'] },
  { role: 'Full Stack Developer', skills: ['react', 'node.js', 'javascript', 'typescript', 'java', 'python', 'html', 'css'] },
  { role: 'Frontend Developer', skills: ['react', 'angular', 'vue', 'javascript', 'typescript', 'html', 'css', 'next.js'] },
  { role: 'Mobile Developer', skills: ['react native', 'flutter', 'swift', 'kotlin', 'android', 'ios'] },
  { role: 'Data Scientist', skills: ['python', 'machine learning', 'pandas', 'statistics', 'sql', 'scikit-learn'] },
  { role: 'Machine Learning Engineer', skills: ['machine learning', 'deep learning', 'tensorflow', 'pytorch', 'python', 'computer vision', 'nlp'] },
  { role: 'QA Automation Engineer', skills: ['selenium', 'cypress', 'playwright', 'testng', 'appium', 'automation testing'] },
];

export type RoleSuggestion = { role: string; because: string[] };

export function suggestRoles(cv: Cv | null, taken: string[], max = 5): RoleSuggestion[] {
  if (!cv?.skills.length) return [];
  const mine = new Map(cv.skills.map((s) => [s.toLowerCase(), s]));
  const senior = (cv.years ?? 0) >= 5;
  const takenKeys = new Set(taken.map((r) => r.toLowerCase().replace(/^(senior|sr\.?|lead)\s+/, '')));
  const out: (RoleSuggestion & { n: number })[] = [];
  const head = cv.headline?.trim();
  if (head && !takenKeys.has(head.toLowerCase().replace(/^(senior|sr\.?|lead)\s+/, ''))) out.push({ role: head, because: ['your resume title'], n: 99 });
  for (const f of FAMILIES) {
    const because = f.skills.filter((s) => mine.has(s)).map((s) => mine.get(s)!);
    if (because.length < 2 || takenKeys.has(f.role.toLowerCase()) || out.some((o) => o.role.toLowerCase().endsWith(f.role.toLowerCase()))) continue;
    out.push({ role: senior ? `Senior ${f.role}` : f.role, because: because.slice(0, 4), n: because.length });
  }
  return out.sort((a, b) => b.n - a.n).slice(0, max).map(({ role, because }) => ({ role, because }));
}
