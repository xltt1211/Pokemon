type TypeRelation = Record<string, number>;

export function effectiveness(att: string, def: string, types: Map<string, TypeRelation>): number {
  return types.get(def)?.[att] ?? 1;
}

export function monDefenseMultiplier(
  att: string,
  monTypes: string[],
  types: Map<string, TypeRelation>,
): number {
  return monTypes.reduce((acc, t) => acc * effectiveness(att, t, types), 1);
}

export function statTotal(stats: {
  statsHp: number;
  statsAtk: number;
  statsDef: number;
  statsSpa: number;
  statsSpd: number;
  statsSpe: number;
}): number {
  return (
    stats.statsHp +
    stats.statsAtk +
    stats.statsDef +
    stats.statsSpa +
    stats.statsSpd +
    stats.statsSpe
  );
}
