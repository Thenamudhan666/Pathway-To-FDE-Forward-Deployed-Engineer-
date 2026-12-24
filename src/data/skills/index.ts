import type { SkillDefinition, WingId } from '@/types/fde';
import { SDE_SKILLS } from './sdeSkills';
import { AI_SKILLS } from './aiSkills';
import { CUSTOMER_SKILLS } from './customerSkills';
import { ARCHITECTURE_SKILLS, CONSULTING_SKILLS, MLOPS_SKILLS } from './overlapSkills';

export const ALL_SKILLS: SkillDefinition[] = [
  ...SDE_SKILLS,
  ...AI_SKILLS,
  ...CUSTOMER_SKILLS,
  ...MLOPS_SKILLS,
  ...ARCHITECTURE_SKILLS,
  ...CONSULTING_SKILLS,
];

export const SKILLS_BY_ID: Record<string, SkillDefinition> = Object.fromEntries(
  ALL_SKILLS.map((s) => [s.id, s])
);

export const SKILLS_BY_WING: Record<WingId, SkillDefinition[]> = {
  sde: SDE_SKILLS,
  ai: AI_SKILLS,
  customer: CUSTOMER_SKILLS,
  mlops: MLOPS_SKILLS,
  architecture: ARCHITECTURE_SKILLS,
  consulting: CONSULTING_SKILLS,
};

export function getDomainsForWing(wingId: WingId): { code: string; name: string; skills: SkillDefinition[] }[] {
  const map = new Map<string, { code: string; name: string; skills: SkillDefinition[] }>();
  for (const s of SKILLS_BY_WING[wingId]) {
    const key = `${s.domainCode}:${s.domain}`;
    const existing = map.get(key);
    if (existing) {
      existing.skills.push(s);
    } else {
      map.set(key, { code: s.domainCode, name: s.domain, skills: [s] });
    }
  }
  return Array.from(map.values());
}

export { SDE_SKILLS, AI_SKILLS, CUSTOMER_SKILLS, MLOPS_SKILLS, ARCHITECTURE_SKILLS, CONSULTING_SKILLS };
