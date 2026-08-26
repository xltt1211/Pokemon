export type DamageInput = {
  level: number;
  power: number;
  attack: number;
  defense: number;
  stab: number;
  effectiveness: number;
  random: number;
  critical: boolean;
  burn: boolean;
  weather: number;
  other: number;
};

export function statAfterStages(base: number, stage: number): number {
  if (stage >= 0) return Math.floor((base * (2 + stage)) / 2);
  return Math.floor((base * 2) / (2 - stage));
}

export function calcDamage(input: DamageInput): number {
  const {
    level,
    power,
    attack,
    defense,
    stab,
    effectiveness,
    random,
    critical,
    burn,
    weather,
    other,
  } = input;
  if (power <= 0 || attack <= 0 || defense <= 0) return 0;
  const atk = burn ? Math.floor(attack * 0.5) : attack;
  const base = Math.floor(Math.floor(Math.floor(((2 * level) / 5 + 2) * power * atk) / defense) / 50) + 2;
  const crit = critical ? 1.5 : 1;
  return Math.max(
    1,
    Math.floor(base * stab * effectiveness * random * crit * weather * other),
  );
}

export function damageRange(
  input: Omit<DamageInput, "random">,
): { min: number; max: number } {
  return {
    min: calcDamage({ ...input, random: 0.85 }),
    max: calcDamage({ ...input, random: 1 }),
  };
}

export function weatherMultiplier(
  weather: string,
  moveType: string,
): number {
  if (weather === "sun" && moveType === "火") return 1.5;
  if (weather === "sun" && moveType === "水") return 0.5;
  if (weather === "rain" && moveType === "水") return 1.5;
  if (weather === "rain" && moveType === "火") return 0.5;
  return 1;
}
