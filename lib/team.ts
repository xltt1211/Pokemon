import { TYPE_ORDER } from "@/lib/constants";

export type TeamMember = {
  id: number;
  nameZh: string;
  nameEn: string;
  type1: string;
  type2: string | null;
};

export type TypeMap = Record<string, Record<string, number>>;

export function monDefensiveMultipliers(
  types: string[],
  typeMap: TypeMap,
): Record<string, number> {
  const out: Record<string, number> = {};
  for (const att of TYPE_ORDER) {
    out[att] = types.reduce((acc, t) => acc * (typeMap[t]?.[att] ?? 1), 1);
  }
  return out;
}

export function teamDefense(members: TeamMember[], typeMap: TypeMap) {
  return TYPE_ORDER.map((type) => {
    const weak: TeamMember[] = [];
    const resist: TeamMember[] = [];
    const immune: TeamMember[] = [];
    for (const member of members) {
      const mult = monDefensiveMultipliers(
        [member.type1, member.type2].filter(Boolean) as string[],
        typeMap,
      )[type];
      if (mult >= 2) weak.push(member);
      else if (mult > 0 && mult <= 0.5) resist.push(member);
      else if (mult === 0) immune.push(member);
    }
    return { type, weak, resist, immune };
  });
}

export function memberOffense(member: TeamMember, typeMap: TypeMap) {
  const types = [member.type1, member.type2].filter(Boolean) as string[];
  const out: Record<string, number> = {};
  for (const def of TYPE_ORDER) {
    out[def] = types.reduce((acc, t) => acc * (typeMap[t]?.[def] ?? 1), 1);
  }
  return out;
}

export function teamOffensiveCoverage(members: TeamMember[], typeMap: TypeMap) {
  const coverage: Record<string, TeamMember[]> = {};
  for (const member of members) {
    const offense = memberOffense(member, typeMap);
    for (const def of TYPE_ORDER) {
      if (offense[def] >= 2) {
        (coverage[def] ??= []).push(member);
      }
    }
  }
  return coverage;
}
